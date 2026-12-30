import ts from 'typescript'
import { markdownNodes } from './markdown.mjs'

function sourceFile(code) {
  return ts.createSourceFile('example.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
}

function isReferenceMember(code) {
  const file = sourceFile(`declare class Reference {\n${code}\n}`)
  const declaration = file.statements[0]

  return (
    file.parseDiagnostics.length === 0 &&
    ts.isClassDeclaration(declaration) &&
    declaration.members.length > 0 &&
    declaration.members.every(
      (member) =>
        ts.isConstructorDeclaration(member) ||
        ts.isGetAccessorDeclaration(member) ||
        ts.isSetAccessorDeclaration(member) ||
        ((ts.isPropertyDeclaration(member) ||
          ts.isMethodDeclaration(member) ||
          ts.isIndexSignatureDeclaration(member)) &&
          member.type),
    )
  )
}

function declarations(statement) {
  const names = []
  function binding(node) {
    if (ts.isIdentifier(node)) names.push(node.text)
    else if (ts.isObjectBindingPattern(node) || ts.isArrayBindingPattern(node))
      for (const element of node.elements) if (ts.isBindingElement(element)) binding(element.name)
  }
  if (ts.isVariableStatement(statement))
    for (const declaration of statement.declarationList.declarations) binding(declaration.name)
  else if (ts.isImportDeclaration(statement)) {
    if (statement.importClause?.name) binding(statement.importClause.name)
    const imports = statement.importClause?.namedBindings
    if (imports && ts.isNamespaceImport(imports)) binding(imports.name)
    else if (imports) for (const element of imports.elements) binding(element.name)
  } else if ('name' in statement && statement.name) binding(statement.name)
  return names
}

// Use TypeScript's binder so parameters, nested locals and property names are not
// mistaken for missing imports. Each visible fragment remains its own module.
export function missingIdentifiers(code) {
  const file = sourceFile(code)
  const host = ts.createCompilerHost({ noLib: true, noResolve: true })
  host.getSourceFile = (name) => (name === file.fileName ? file : undefined)
  const program = ts.createProgram([file.fileName], { noLib: true, noResolve: true }, host)
  const checker = program.getTypeChecker()
  const names = new Set()
  function visit(node) {
    if (ts.isIdentifier(node) && !checker.getSymbolAtLocation(node)) names.add(node.text)
    ts.forEachChild(node, visit)
  }
  visit(file)
  return names
}

export function completeCodeBlocks(
  markdown,
  { imports = {}, prelude = '', reference = false, fragments = [] } = {},
) {
  markdown = markdown.replace(/\r\n/g, '\n')
  const fences = []
  for (const node of markdownNodes(markdown)) {
    if (
      node.type !== 'code' ||
      !['ts', 'tsx', 'typescript', 'js', 'jsx', 'javascript'].includes(node.lang)
    )
      continue
    const start = node.position.start.offset
    const end = node.position.end.offset
    const raw = markdown.slice(start, end)
    const newline = raw.indexOf('\n')
    if (newline < 0 || !/^(`{3,}|~{3,})/.test(raw)) continue
    const prefix = markdown
      .slice(markdown.lastIndexOf('\n', start - 1) + 1, start)
      .replace(/[^\s>]/g, ' ')
    const fence = [raw, '', node.lang, node.meta ?? '', node.value]
    fence.index = start
    fence.opening = raw.slice(0, newline + 1)
    fence.remainder = raw.slice(newline + 1)
    fence.prefix = prefix
    fences.push(fence)
  }
  // Authored prose query markers are comments, not executable Twoslash requests.
  for (const fence of fences) {
    if (!/\btwoslash\b/.test(fence[3]))
      fence[4] = fence[4].replace(/^(\s*\/\/\s*)\^\?/gm, '$1Type:')
  }
  const statements = fences.flatMap((fence, index) =>
    [...sourceFile(fence[4]).statements].map((statement) => ({
      code: statement.getFullText(),
      names: declarations(statement),
      index,
    })),
  )
  const setup = [...sourceFile(prelude).statements].map((statement) => ({
    code: statement.getFullText(),
    names: declarations(statement),
    index: -1,
  }))
  for (let index = fences.length - 1; index >= 0; index--) {
    const fence = fences[index]
    const code = fence[4]
    if (code.includes('// ---cut---') || code.includes('// @filename:')) continue
    const ownNames = new Set([...sourceFile(code).statements].flatMap(declarations))
    const selected = new Set()
    const candidates = [
      ...setup,
      ...statements.filter((statement) => statement.index < index).reverse(),
      ...statements.filter((statement) => statement.index > index),
      ...Object.entries(imports).map(([name, module]) => ({
        names: [name],
        code: `import { ${name} } from ${JSON.stringify(module)};`,
        index: -1,
      })),
    ]
    function resolve(fragment) {
      for (const name of missingIdentifiers(fragment)) {
        if (ownNames.has(name) || [...selected].some((statement) => statement.names.includes(name)))
          continue
        const statement = candidates.find(
          (statement) =>
            statement.names.includes(name) && !statement.names.some((name) => ownNames.has(name)),
        )
        if (!statement) continue
        selected.add(statement)
        resolve(statement.code)
      }
    }
    const fragment = fragments.find((entry) => code.trimStart().startsWith(entry.startsWith))
    resolve(`${fragment?.before ?? ''}\n${code}\n${fragment?.after ?? ''}`)
    const context = [...selected]
      .reverse()
      .map((statement) => statement.code)
      .join('\n')
    // Leave the authored fence and body byte-for-byte intact. Only insert the
    // hidden setup, using the container's continuation prefix on every line.
    const member = reference && isReferenceMember(code)
    const builtins = new Set([
      'Array',
      'ReadonlyArray',
      'Record',
      'ReturnType',
      'Parameters',
      'Partial',
      'Required',
      'Readonly',
      'Pick',
      'Omit',
      'Exclude',
      'Extract',
      'NonNullable',
      'Awaited',
      'ConstructorParameters',
      'InstanceType',
      'Promise',
      'Map',
      'Set',
      'Function',
      'Date',
      'Error',
      'RegExp',
      'String',
      'Number',
      'Boolean',
      'Object',
      'Symbol',
    ])
    const parameters = member
      ? [...missingIdentifiers(code)].filter(
          (name) =>
            /^[A-Z]/.test(name) &&
            !builtins.has(name) &&
            !imports[name] &&
            !setup.some((statement) => statement.names.includes(name)),
        )
      : []
    const owner =
      typeof reference === 'string' && /^[A-Za-z_$][\w$]*$/.test(reference)
        ? reference
        : 'Reference'
    const wrapper = member
      ? `declare class ${owner}${parameters.length ? `<${parameters.join(', ')}>` : ''} {`
      : ''
    const typeExpression =
      reference &&
      /^[A-Z][\w$]*</.test(code.trim()) &&
      sourceFile(`type Example = ${code}`).parseDiagnostics.length === 0
    const opening = fragment?.before ?? (typeExpression ? 'type Example = ' : wrapper)
    const ending = fragment?.after ?? (typeExpression ? ';' : member ? '}' : '')
    const hiddenSetup =
      selected.size || opening
        ? `${context}${opening ? `\n${opening}` : ''}\n// ---cut---\n`
            .split('\n')
            .slice(0, -1)
            .map((line) => `${fence.prefix + line}\n`)
            .join('')
        : ''
    const remainder = /\btwoslash\b/.test(fence[3])
      ? fence.remainder
      : fence.remainder.replace(/^([\s>]*\/\/\s*)\^\?/gm, '$1Type:')
    if (!hiddenSetup && remainder === fence.remainder) continue
    const closing = ending
      ? `${fence.prefix}// ---cut-start---\n${ending
          .split('\n')
          .map((line) => fence.prefix + line)
          .join('\n')}\n${fence.prefix}// ---cut-end---\n`
      : ''
    const closingOffset = remainder.lastIndexOf('\n')
    const body = ending
      ? remainder.slice(0, closingOffset + 1) + closing + remainder.slice(closingOffset + 1)
      : remainder
    const completed = fence.opening + hiddenSetup + body
    markdown =
      markdown.slice(0, fence.index) + completed + markdown.slice(fence.index + fence[0].length)
  }
  return markdown
}

export function publicImports(context) {
  if (!context.packageName) return {}
  const options = ts.convertCompilerOptionsFromJson(context.compilerOptions, context.cwd).options
  const filename = `${context.cwd.replaceAll('\\', '/')}/__docs_imports__.tsx`
  const modules = [
    ...new Set([
      context.packageName,
      ...Object.keys(context.compilerOptions.paths ?? {}).filter(
        (name) => name.startsWith('@jfdevelops/') && !name.includes('*'),
      ),
      'react',
    ]),
  ]
  const content = modules
    .map((name, index) => `import * as Library${index} from ${JSON.stringify(name)}`)
    .join('\n')
  const host = ts.createCompilerHost(options)
  const original = host.getSourceFile.bind(host)
  host.getSourceFile = (name, languageVersion, ...rest) =>
    name === filename
      ? ts.createSourceFile(filename, content, languageVersion, true)
      : original(name, languageVersion, ...rest)
  const program = ts.createProgram([filename], options, host)
  const checker = program.getTypeChecker()
  const file = program.getSourceFile(filename)
  const imports = {}

  for (const [index, statement] of file.statements.entries()) {
    const symbol = checker.getSymbolAtLocation(statement.moduleSpecifier)

    if (!symbol) {
      continue
    }

    for (const exported of checker.getExportsOfModule(symbol)) {
      if (exported.name !== 'default') {
        imports[exported.name] ??= modules[index]
      }
    }
  }

  return imports
}

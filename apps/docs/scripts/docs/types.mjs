import { access, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import ts from 'typescript'
import { docEntries } from '../../src/routes/(docs)/-utils/pages.ts'
import { completeCodeBlocks, publicImports } from './code-context.mjs'
import { markdownNodes } from './markdown.mjs'

export function annotateCodeBlocks(markdown, context) {
  let fence
  let previousManagerEnd = -1
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  let output = lines
    .map((line, index) => {
      if (fence) {
        if (new RegExp(`^ {0,3}${fence.character}{${fence.length},}\\s*$`).test(line))
          fence = undefined
        return line
      }
      const match = /^( {0,3})(`{3,}|~{3,})([^\s]*)(.*)$/.exec(line)
      if (!match) return line
      fence = { character: match[2][0], length: match[2].length }
      if (['npm', 'pnpm', 'yarn', 'bun'].includes(match[3])) {
        const end = lines.findIndex(
          (candidate, candidateIndex) =>
            candidateIndex > index &&
            new RegExp(`^ {0,3}${fence.character}{${fence.length},}\\s*$`).test(candidate),
        )
        const previousIsManager =
          previousManagerEnd >= 0 &&
          lines.slice(previousManagerEnd + 1, index).every((candidate) => !candidate.trim())
        const next = lines.slice(end + 1).find((candidate) => candidate.trim()) ?? ''
        previousManagerEnd = end
        const nextIsManager = /^ {0,3}(?:`{3,}|~{3,})(?:npm|pnpm|yarn|bun)\b/.test(next)
        // Preserve Fumadocs' automatic conversion for a standalone npm command.
        if (!previousIsManager && !nextIsManager)
          return match[3] === 'npm' ? line : `${match[1]}${match[2]}bash${match[4]}`
        return `${match[1]}${match[2]}bash${match[4]} tab="${match[3]}" tab-group="package-manager"`
      }
      return line
    })
    .join('\n')
  // Resolve migration versions from Markdown nodes so containers follow the same rules.
  const nodes = markdownNodes(output)
  const contexts = new Map()
  let activeContext = context

  for (const node of nodes) {
    if (node.type === 'heading') {
      activeContext = context
    } else if (node.type === 'paragraph') {
      const prose = output.slice(node.position.start.offset, node.position.end.offset)
      const version = /^\*\*(?:Before|After)\s*\(v?(\d+)/.exec(prose)

      if (version) {
        activeContext = context.replace(/\/v\d+(?=\s|$)/, `/v${version[1]}`)
      }
    } else if (node.type === 'code') {
      contexts.set(node.position.start.offset, activeContext)
    }
  }

  for (const node of nodes.reverse()) {
    if (
      node.type !== 'code' ||
      !['ts', 'tsx', 'typescript', 'js', 'jsx', 'javascript'].includes(node.lang) ||
      node.meta?.includes('docs-types=')
    )
      continue
    const start = node.position.start.offset
    const end = output.indexOf('\n', start)
    if (end < 0) continue
    const header = output.slice(start, end)
    if (!/^(`{3,}|~{3,})/.test(header)) continue
    output =
      output.slice(0, start) +
      header.replace(/\b(?:notwoslash|no-twoslash)\b/g, '').trimEnd() +
      ' docs-types=' +
      contexts.get(start) +
      output.slice(end)
  }
  return output
}

export async function addTypeContext(
  directory,
  context,
  root = directory,
  imports = publicImports(context),
) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name)
    if (entry.isDirectory() && entry.name !== 'assets')
      await addTypeContext(full, context, root, imports)
    else if (entry.name.endsWith('.md')) {
      let prelude = ''
      const relative = path.relative(root, full).replace(/\\/g, '/').replace(/\.md$/, '.tsx')
      try {
        prelude = await readFile(path.join('docs/type-contexts', context.key, relative), 'utf8')
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
      try {
        prelude = await readFile(full.replace(/\.md$/, '.context.tsx'), 'utf8')
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
      const modules = await addExampleModules(
        await readFile(full, 'utf8'),
        full,
        context,
        (error) => console.warn(error.message),
      )
      let fragments = []

      for (const file of [
        path.join('docs/type-contexts', context.key, relative.replace(/\.tsx$/, '.json')),
        full.replace(/\.md$/, '.context.json'),
      ]) {
        try {
          fragments = JSON.parse(await readFile(file, 'utf8'))
        } catch (error) {
          if (error.code !== 'ENOENT') {
            throw error
          }
        }
      }

      const markdown = completeCodeBlocks(modules, {
        fragments,
        imports,
        prelude,
        reference: relative.startsWith('reference/') ? path.basename(relative, '.tsx') : false,
      })
      await writeFile(
        full,
        annotateCodeBlocks(markdown, `${context.key} docs-page=${encodeURIComponent(relative)}`),
      )
    }
  }
}

// Relative imports in isolated fences need real source modules in the virtual project.
export async function addExampleModules(markdown, page, context, onError) {
  let output = markdown
  const examples = markdownNodes(markdown)
    .filter(
      (node) =>
        node.type === 'code' &&
        ['ts', 'tsx', 'typescript', 'js', 'jsx', 'javascript'].includes(node.lang),
    )
    .map((node) => {
      const file = ts.createSourceFile(
        'example.tsx',
        node.value,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX,
      )
      const exports = new Set()

      function binding(name) {
        if (ts.isIdentifier(name)) {
          exports.add(name.text)
        } else if (ts.isObjectBindingPattern(name) || ts.isArrayBindingPattern(name)) {
          for (const element of name.elements) {
            if (ts.isBindingElement(element)) {
              binding(element.name)
            }
          }
        }
      }

      for (const statement of file.statements) {
        if (
          !statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
        ) {
          continue
        }

        if (ts.isVariableStatement(statement)) {
          for (const declaration of statement.declarationList.declarations) {
            binding(declaration.name)
          }
        } else if (statement.name) {
          binding(statement.name)
        }
      }

      return { code: node.value, exports }
    })

  for (const node of markdownNodes(markdown).reverse()) {
    if (
      node.type !== 'code' ||
      !['ts', 'tsx', 'typescript', 'js', 'jsx', 'javascript'].includes(node.lang)
    ) {
      continue
    }

    const modules = new Map()

    async function resolveModules(code, directory = '.') {
      const file = ts.createSourceFile(
        'example.tsx',
        code,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX,
      )

      const dependencies = []

      function visit(node) {
        if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
          if (node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
            dependencies.push(node)
          }
        } else if (
          ts.isCallExpression(node) &&
          node.expression.kind === ts.SyntaxKind.ImportKeyword &&
          node.arguments.length > 0 &&
          ts.isStringLiteral(node.arguments[0])
        ) {
          dependencies.push({ moduleSpecifier: node.arguments[0] })
        }

        ts.forEachChild(node, visit)
      }

      visit(file)

      for (const statement of dependencies) {
        if (!statement.moduleSpecifier.text.startsWith('.')) {
          continue
        }

        const name = path.posix.normalize(
          path.posix.join(directory, statement.moduleSpecifier.text),
        )
        if (modules.has(name)) {
          continue
        }

        let content
        for (const extension of ['.ts', '.tsx']) {
          const relative = name.replace(/\.(?:tsx?|jsx?)$/, '') + extension
          const candidates = [
            path.resolve(path.dirname(page), relative),
            path.resolve('docs/type-contexts', context.key, relative),
          ]

          for (const candidate of candidates) {
            try {
              content = { name: relative, code: await readFile(candidate, 'utf8') }
              break
            } catch (error) {
              if (error.code !== 'ENOENT') {
                throw error
              }
            }
          }

          if (content) {
            break
          }
        }

        if (!content && ts.isImportDeclaration(statement)) {
          const bindings = statement.importClause?.namedBindings
          const names =
            bindings && ts.isNamedImports(bindings)
              ? bindings.elements.map((element) => (element.propertyName ?? element.name).text)
              : []
          const matches = examples.filter(
            (example) => names.length && names.every((name) => example.exports.has(name)),
          )

          if (matches.length === 1) {
            content = { name: `${name}.tsx`, code: matches[0].code }
          }
        }

        if (!content) {
          throw new Error(
            `${context.key}: ${page}: missing example module ${statement.moduleSpecifier.text}`,
          )
        }

        modules.set(name, content)
        await resolveModules(content.code, path.posix.dirname(content.name))
      }
    }

    // Explicit multi-file examples already supply their own virtual modules.
    if (node.value.includes('// @filename:')) {
      continue
    }

    const before = markdown.slice(0, node.position.start.offset)
    const previousFence = before.lastIndexOf('```')
    const filenames = [...before.slice(Math.max(previousFence, 0)).matchAll(/`([^`\n]+\.tsx?)`/g)]
    const filename = filenames.at(-1)?.[1] ?? 'index.tsx'
    try {
      await resolveModules(node.value, path.posix.dirname(filename))
    } catch (error) {
      if (!onError) {
        throw error
      }

      onError(error)
      continue
    }
    if (!modules.size) {
      continue
    }

    const start = node.position.start.offset
    const end = output.indexOf('\n', start) + 1
    const depth = Math.max(
      ...[filename, ...[...modules.values()].map((file) => file.name)].map(
        (name) => (/^(?:\.\.\/)+/.exec(name)?.[0] ?? '').split('../').length - 1,
      ),
    )
    const virtualRoot = 'docs/'.repeat(depth)
    const prefix = [...modules.values()]
      .map((file) => `// @filename: ${path.posix.normalize(virtualRoot + file.name)}\n${file.code}`)
      .join('\n')
    const continuation = markdown
      .slice(markdown.lastIndexOf('\n', start - 1) + 1, start)
      .replace(/[^\s>]/g, ' ')
    const setup =
      `${prefix}\n// @filename: ${path.posix.normalize(virtualRoot + filename)}\n// ---cut---\n`
        .split('\n')
        .slice(0, -1)
        .map((line) => `${continuation}${line}\n`)
        .join('')
    output = output.slice(0, end) + setup + output.slice(end)
  }

  return output
}

async function readJson(file) {
  return JSON.parse(await readFile(file, 'utf8'))
}

export async function prepareTypeContext(
  projectRoot,
  checkout,
  library,
  frameworkId,
  versionId,
  run,
) {
  const version = library.frameworks[frameworkId].versions[versionId]

  if (library.slug !== 'react-layout') {
    const paths = {}
    const rootPackage = await readJson(path.join(checkout, 'package.json'))
    let packages = []
    try {
      packages = (await readdir(path.join(checkout, 'packages'), { withFileTypes: true }))
        .filter((entry) => entry.isDirectory())
        .map((entry) => `packages/${entry.name}`)
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
    let builtPackages = false

    for (const directory of ['.', ...packages]) {
      const pkg =
        directory === '.'
          ? rootPackage
          : await readJson(path.join(checkout, directory, 'package.json'))
      let entry = path.join(checkout, directory, 'src/index.ts')
      const configFile = path.join(checkout, directory, 'tsconfig.json')
      let packageOptions = {}

      if (ts.sys.fileExists(configFile)) {
        const config = ts.readConfigFile(configFile, ts.sys.readFile)
        packageOptions = ts.parseJsonConfigFileContent(
          config.config,
          ts.sys,
          path.dirname(configFile),
        ).options
      }

      // Package-private aliases can have different meanings in each workspace.
      // Use the package's own declaration build rather than flattening those aliases.
      if (packages.length && Object.keys(packageOptions.paths ?? {}).length) {
        if (!builtPackages) {
          const marker = path.join(checkout, '.site-docs-declarations-v1')

          try {
            await access(marker)
          } catch {
            await run('pnpm', ['--filter', './packages/*', '-r', 'run', 'build'], checkout)
            await writeFile(marker, library.commit)
          }

          builtPackages = true
        }

        if (!pkg.types) {
          throw new Error(`Package ${pkg.name} needs a types entry for docs declaration analysis`)
        }

        entry = path.join(checkout, directory, pkg.types)
        await access(entry)
      }

      try {
        await access(entry)
        paths[pkg.name] = [entry]

        for (const [subpath, target] of Object.entries(pkg.exports ?? {})) {
          if (
            !subpath.startsWith('./') ||
            subpath === './package.json' ||
            typeof target !== 'object' ||
            !target?.types
          ) {
            continue
          }

          const declaration = path.join(checkout, directory, target.types)

          if (ts.sys.fileExists(declaration)) {
            paths[`${pkg.name}/${subpath.slice(2)}`] = [declaration]
          }
        }
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
    }
    const manifest = await readJson(path.join(checkout, 'docs/docs.json')).catch((error) => {
      if (error.code !== 'ENOENT') {
        throw error
      }

      return undefined
    })
    const frameworkPackage = manifest?.frameworks
      .find((entry) => entry.id === frameworkId)
      ?.versions.find((entry) => entry.id === versionId)?.package?.name

    return {
      packageName: frameworkPackage ?? library.packageName,
      key: `${library.slug}/${frameworkId}/${versionId}`,
      cacheKey: `${library.commit}/${library.slug}/${frameworkId}/${versionId}`,
      cwd: checkout,
      compilerOptions: {
        strict: true,
        target: 'ESNext',
        module: 'ESNext',
        moduleResolution: 'Bundler',
        jsx: 'react-jsx',
        paths,
      },
    }
  }
  const coreDirectory = path.join(checkout, 'packages/core')
  const core = await readJson(path.join(coreDirectory, 'package.json'))
  const base = await readJson(path.join(checkout, 'tsconfig.base.json'))
  const tools = await readJson(path.join(checkout, 'tools/docs/tsconfig.json'))
  const key = `${library.slug}/${frameworkId}/${versionId}`
  const cacheKey = `${library.commit}/${key}`
  if (version.status === 'current' || version.status === 'next') {
    return {
      key,
      packageName: library.packageName,
      cacheKey,
      cwd: path.join(checkout, 'tools/docs'),
      compilerOptions: { ...base.compilerOptions, ...tools.compilerOptions },
    }
  }

  const dependencies = {
    [library.packageName]: version.endpointVersion,
    react: core.devDependencies.react,
    'react-dom': core.devDependencies['react-dom'],
    '@types/react': core.devDependencies['@types/react'],
    '@types/react-dom': core.devDependencies['@types/react-dom'],
    '@types/node': core.devDependencies['@types/node'],
    zod: await readJson(path.join(coreDirectory, 'node_modules/zod/package.json')).then(
      (pkg) => pkg.version,
    ),
  }
  if (!version.endpointVersion)
    throw new Error(`No published package version for hover types: ${key}`)
  for (const [, page] of docEntries(version.pages)) {
    const content = await readFile(path.join(checkout, 'docs', version.path, page.file), 'utf8')
    for (const match of content.matchAll(/(@jfdevelops\/[\w-]+)@(\d+\.\d+\.\d+(?:-[\w.-]+)?)/g)) {
      dependencies[match[1]] ??= match[2]
    }
  }
  const directory = path.join(
    projectRoot,
    '.docs-cache/types',
    library.slug,
    library.commit,
    frameworkId,
    versionId,
  )
  await mkdir(directory, { recursive: true })
  const manifest = { private: true, type: 'module', dependencies }
  const content = `${JSON.stringify(manifest, null, 2)}\n`
  let installed = false
  try {
    installed = (await readFile(path.join(directory, 'package.json'), 'utf8')) === content
    await access(path.join(directory, 'node_modules', library.packageName, 'package.json'))
  } catch {
    installed = false
  }
  if (!installed) {
    await writeFile(path.join(directory, 'package.json'), content)
    await run('pnpm', ['install', '--ignore-scripts', '--no-frozen-lockfile'], directory)
  }
  return {
    key,
    packageName: library.packageName,
    cacheKey,
    cwd: directory,
    compilerOptions: { ...base.compilerOptions, types: ['react', 'node'] },
  }
}

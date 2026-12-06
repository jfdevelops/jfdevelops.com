import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { completeCodeBlocks, publicImports } from './code-context.mjs'
import { markdownNodes } from './markdown.mjs'
import { createTypeTransformer } from './type-transformer.ts'
import { addExampleModules, annotateCodeBlocks, prepareTypeContext } from './types.mjs'

describe('type-hover code block preparation', () => {
  it('groups authored package-manager commands without duplicating generated alternatives', () => {
    const input = ['npm', 'pnpm', 'yarn', 'bun']
      .map((manager) => `\`\`\`${manager}\n${manager} command\n\`\`\``)
      .join('\n\n')
    const output = annotateCodeBlocks(input, 'library/react/v1')
    for (const manager of ['npm', 'pnpm', 'yarn', 'bun']) {
      expect(output).toContain(`bash tab="${manager}" tab-group="package-manager"`)
      expect(output).toContain(`${manager} command`)
    }
    expect(annotateCodeBlocks('```npm\nnpm i library\n```', 'library/react/v1')).toBe(
      '```npm\nnpm i library\n```',
    )
    expect(annotateCodeBlocks('```pnpm\npnpm add library\n```', 'library/react/v1')).toBe(
      '```bash\npnpm add library\n```',
    )
  })
  it('marks TypeScript fences after normalizing Windows line endings', () => {
    const input = '```tsx\r\nconst value = 1\r\n```\r\n'
    expect(annotateCodeBlocks(input, 'library/react/v2')).toBe(
      '```tsx docs-types=library/react/v2\nconst value = 1\n```\n',
    )
  })
  it('types every script fence, including previously opted-out snippets', () => {
    const input = '```sh\npnpm add example\n```\n```ts no-twoslash\nconst value = 1\n```'
    expect(annotateCodeBlocks(input, 'library/react/v2')).toContain(
      '```ts docs-types=library/react/v2',
    )
  })
  it('does not interpret an inner fence in a text example as a new block', () => {
    const input = '````text\n```ts\nconst value = 1\n```\n````'
    expect(annotateCodeBlocks(input, 'library/react/v2')).toBe(input)
  })
  it('marks script snippets containing illustrative query comments', () => {
    const input = '```ts\nComponentTypes<typeof config>\n// ^? may resolve to a union\n```'
    expect(annotateCodeBlocks(input, 'library/react/v2')).toContain('docs-types=library/react/v2')
    expect(
      annotateCodeBlocks(input.replace('```ts', '```ts twoslash'), 'library/react/v2'),
    ).toContain('```ts twoslash docs-types=library/react/v2')
  })
})
it('annotates script fences inside CommonMark list and quote containers', () => {
  expect(annotateCodeBlocks('- ```tsx\n  const value = 1\n  ```', 'library/react/v1')).toContain(
    '- ```tsx docs-types=library/react/v1',
  )
  expect(annotateCodeBlocks('> ```ts\n> const value = 1\n> ```', 'library/react/v1')).toContain(
    '> ```ts docs-types=library/react/v1',
  )
})

it('supplies real relative modules recursively while preserving Markdown containers', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'docs-modules-'))

  try {
    await mkdir(path.join(directory, 'shared'))
    await writeFile(
      path.join(directory, 'registration.ts'),
      "export { registration } from './shared/form';",
    )
    await writeFile(
      path.join(directory, 'shared/form.ts'),
      'export const registration = { email: "" };',
    )

    for (const container of ['', '> ', '  ']) {
      const opening = container === '  ' ? '- ' : container
      const markdown =
        opening +
        '```tsx\n' +
        container +
        "import { registration } from './registration';\n" +
        container +
        'const email = registration.email;\n' +
        container +
        '```'
      const result = await addExampleModules(markdown, path.join(directory, 'guide.md'), {
        key: 'test/react/v1',
      })
      const { markdownNodes } = await import('./markdown.mjs')
      const block = markdownNodes(result).find((node) => node.type === 'code')
      expect(block.value).toContain('// @filename: registration.ts')
      expect(block.value).toContain('// @filename: shared/form.ts')
      expect(block.value).toContain('// @filename: index.tsx\n// ---cut---')
    }
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

it('rejects unresolved relative imports with the library and page in the error', async () => {
  await expect(
    addExampleModules("```tsx\nimport { missing } from './not-a-real-module';\n```", 'guide.md', {
      key: 'test/react/v1',
    }),
  ).rejects.toThrow('test/react/v1: guide.md: missing example module ./not-a-real-module')
})

it('keeps valid hovers in blocks with unrelated diagnostics and omits unresolved any', () => {
  const transformer = createTypeTransformer({
    key: 'test/react/v1',
    cacheKey: 'test-partial',
    cwd: process.cwd(),
    compilerOptions: { strict: true, moduleResolution: 'Bundler', module: 'ESNext' },
  })
  const scope = { options: { lang: 'tsx', meta: { __raw: 'docs-types=test/react/v1' } }, meta: {} }
  const visible = 'const count = 42;\nconst broken = missingFactory();'
  const result = transformer.preprocess.call(scope, `const hidden = 1;\n// ---cut---\n${visible}`)
  expect(result.trim()).toBe(visible)
  expect(
    scope.meta.twoslash.nodes.some(
      (node) => node.type === 'hover' && node.text === 'const count: 42',
    ),
  ).toBe(true)
  expect(
    scope.meta.twoslash.nodes.some((node) => node.type === 'hover' && /: any$/.test(node.text)),
  ).toBe(false)
  expect(scope.meta.twoslash.nodes.some((node) => node.type === 'error')).toBe(false)
}, 30000)

it('infers component types from supplied modules through the production transformer', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'docs-inference-'))

  try {
    await writeFile(
      path.join(directory, 'registration.ts'),
      'export const registration = { createComponent: () => function EmailInput() { return "email"; } };',
    )
    const markdown = await addExampleModules(
      "```tsx\nimport { registration } from './registration';\nexport const EmailInput = registration.createComponent();\n```",
      path.join(directory, 'guide.md'),
      { key: 'test/react/v1' },
    )
    const { markdownNodes } = await import('./markdown.mjs')
    const transformer = createTypeTransformer({
      key: 'test/react/v1',
      cacheKey: 'test-inference',
      cwd: directory,
      compilerOptions: { strict: true, moduleResolution: 'Bundler', module: 'ESNext' },
    })
    const scope = {
      options: { lang: 'tsx', meta: { __raw: 'docs-types=test/react/v1' } },
      meta: {},
    }
    const visible = transformer.preprocess.call(
      scope,
      markdownNodes(markdown).find((node) => node.type === 'code').value,
    )
    expect(visible).not.toContain('@filename')
    const hover = scope.meta.twoslash.nodes.find(
      (node) => node.type === 'hover' && node.text?.startsWith('const EmailInput:'),
    )
    expect(hover?.text).toContain('() => string')
    expect(hover?.text).not.toMatch(/:\s*any/)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}, 30000)

it('resolves tutorial modules from a unique exported example on the same page', async () => {
  const markdown =
    "```ts\nexport const registration = { email: '' };\n```\n\n```tsx\nimport { registration } from './registration';\nconst email = registration.email;\n```"
  const result = await addExampleModules(markdown, 'guide.md', { key: 'test/react/v1' })
  expect(result).toContain(
    "// @filename: registration.tsx\nexport const registration = { email: '' };",
  )
})

it('rejects ambiguous tutorial modules instead of guessing a setup', async () => {
  const markdown =
    "```ts\nexport const form = 1;\n```\n```ts\nexport const form = 2;\n```\n```ts\nimport { form } from './form';\n```"
  await expect(addExampleModules(markdown, 'guide.md', { key: 'test/react/v1' })).rejects.toThrow(
    'missing example module ./form',
  )
})

it('builds package declarations when workspace source uses private aliases', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'docs-declarations-'))
  const calls = []

  try {
    await writeFile(path.join(directory, 'package.json'), JSON.stringify({ name: 'workspace' }))
    await mkdir(path.join(directory, 'packages/core/src'), { recursive: true })
    await writeFile(path.join(directory, 'packages/core/src/index.ts'), 'export {}')
    await writeFile(
      path.join(directory, 'packages/core/package.json'),
      JSON.stringify({
        name: 'test-core',
        types: 'dist/index.d.ts',
        exports: { './headless': { types: './dist/headless.d.ts' } },
      }),
    )
    await writeFile(
      path.join(directory, 'packages/core/tsconfig.json'),
      JSON.stringify({ compilerOptions: { paths: { '@/*': ['./src/*'] } } }),
    )
    const run = async (...arguments_) => {
      calls.push(arguments_)
      await mkdir(path.join(directory, 'packages/core/dist'))
      await writeFile(
        path.join(directory, 'packages/core/dist/headless.d.ts'),
        'export declare const headless: string;',
      )
      await writeFile(
        path.join(directory, 'packages/core/dist/index.d.ts'),
        'export declare const value: string;',
      )
    }
    const context = await prepareTypeContext(
      directory,
      directory,
      {
        slug: 'test',
        packageName: 'test-core',
        commit: 'test',
        frameworks: { react: { versions: { v1: {} } } },
      },
      'react',
      'v1',
      run,
    )
    expect(calls).toHaveLength(1)
    expect(context.compilerOptions.paths['test-core']).toEqual([
      path.join(directory, 'packages/core/dist/index.d.ts'),
    ])
    expect(context.compilerOptions.paths['test-core/headless']).toEqual([
      path.join(directory, 'packages/core/dist/headless.d.ts'),
    ])
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

it('resolves imports relative to the tutorial filename, including lazy imports', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'docs-nested-'))

  try {
    await mkdir(path.join(directory, 'layout'))
    await writeFile(path.join(directory, 'layout/base.ts'), 'export const value = "typed";')
    const markdown =
      "Create `services/routing/config.tsx`:\n\n```tsx\nconst load = () => import('../../layout/base');\n```"
    const result = await addExampleModules(markdown, path.join(directory, 'guide.md'), {
      key: 'test/react/v1',
    })
    expect(result).toContain('// @filename: layout/base.ts')
    expect(result).toContain('// @filename: services/routing/config.tsx')
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

it('keeps parent-relative virtual modules inside the Twoslash directory', async () => {
  const markdown =
    "```tsx\nexport const layout = { title: 'Users' };\n```\n\nCreate `page.tsx`:\n\n```tsx\nimport { layout } from '../layout/base';\nconst title = layout.title;\n```"
  const result = await addExampleModules(markdown, 'guide.md', { key: 'test/react/v1' })
  const code = markdownNodes(result)
    .filter((node) => node.type === 'code')
    .at(-1).value
  const transformer = createTypeTransformer({
    key: 'test/react/v1',
    cacheKey: 'test-parent-modules',
    cwd: process.cwd(),
    compilerOptions: { strict: true },
  })
  const scope = { options: { lang: 'tsx', meta: { __raw: 'docs-types=test/react/v1' } }, meta: {} }

  expect(code).toContain('// @filename: layout/base.tsx')
  expect(code).toContain('// @filename: docs/page.tsx')
  transformer.preprocess.call(scope, code)
  expect(
    scope.meta.twoslash.nodes.some((node) => node.type === 'hover' && node.text.includes('title')),
  ).toBe(true)
})

it('provides hovers for JavaScript blocks and language aliases', () => {
  const transformer = createTypeTransformer({
    key: 'test/react/v1',
    cacheKey: 'test-javascript',
    cwd: process.cwd(),
    compilerOptions: { strict: true },
  })

  for (const lang of ['js', 'javascript', 'jsx', 'typescript']) {
    const scope = { options: { lang, meta: { __raw: 'docs-types=test/react/v1' } }, meta: {} }
    transformer.preprocess.call(scope, 'const count = 42;')
    expect(
      scope.meta.twoslash.nodes.some(
        (node) => node.type === 'hover' && node.text.includes('count'),
      ),
    ).toBe(true)
  }
}, 30000)

it('discovers companion package exports while preferring the framework package', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'docs-public-imports-'))

  try {
    const primary = path.join(directory, 'primary.ts')
    const companion = path.join(directory, 'companion.ts')
    await writeFile(primary, 'export const defineForm = () => "react";')
    await writeFile(
      companion,
      'export const defineForm = () => "core"; export const createAdapter = () => "adapter";',
    )
    const imports = publicImports({
      packageName: '@jfdevelops/react-form',
      cwd: directory,
      compilerOptions: {
        moduleResolution: 'Bundler',
        module: 'ESNext',
        paths: { '@jfdevelops/react-form': [primary], '@jfdevelops/form-adapter': [companion] },
      },
    })
    expect(imports.defineForm).toBe('@jfdevelops/react-form')
    expect(imports.createAdapter).toBe('@jfdevelops/form-adapter')
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

it('types generated reference member fragments in a hidden declaration context', async () => {
  const markdown = completeCodeBlocks('```ts\nreadonly status: "ready" | "loading";\n```', {
    reference: true,
  })
  const { markdownNodes } = await import('./markdown.mjs')
  const transformer = createTypeTransformer({
    key: 'test/react/v1',
    cacheKey: 'test-reference',
    cwd: process.cwd(),
    compilerOptions: { strict: true },
  })
  const scope = { options: { lang: 'ts', meta: { __raw: 'docs-types=test/react/v1' } }, meta: {} }
  const visible = transformer.preprocess.call(
    scope,
    markdownNodes(markdown).find((node) => node.type === 'code').value,
  )
  expect(visible.trim()).toBe('readonly status: "ready" | "loading";')
  expect(
    scope.meta.twoslash.nodes.some(
      (node) =>
        node.type === 'hover' &&
        node.text.includes('status:') &&
        node.text.includes('"ready"') &&
        node.text.includes('"loading"'),
    ),
  ).toBe(true)
})

it('preserves real contextual callback types in option fragments without displaying setup', async () => {
  const markdown = completeCodeBlocks('```ts\nupdate: (instance) => instance === "client"\n```', {
    fragments: [
      {
        startsWith: 'update:',
        before:
          'declare function configure(options: { update: (instance: "client" | "admin") => boolean }): void;\nconfigure({',
        after: '});',
      },
    ],
  })
  const { markdownNodes } = await import('./markdown.mjs')
  const transformer = createTypeTransformer({
    key: 'test/react/v1',
    cacheKey: 'test-fragment',
    cwd: process.cwd(),
    compilerOptions: { strict: true },
  })
  const scope = { options: { lang: 'ts', meta: { __raw: 'docs-types=test/react/v1' } }, meta: {} }
  const visible = transformer.preprocess.call(
    scope,
    markdownNodes(markdown).find((node) => node.type === 'code').value,
  )
  expect(visible.trim()).toBe('update: (instance) => instance === "client"')
  expect(
    scope.meta.twoslash.nodes.some(
      (node) =>
        node.type === 'hover' &&
        node.text.includes('instance:') &&
        node.text.includes('"client"') &&
        node.text.includes('"admin"'),
    ),
  ).toBe(true)
})

it('uses the documented API version for before and after migration examples', () => {
  const markdown =
    '**Before (v3)**\n\n```tsx\nconst before = factory();\n```\n\n**After (v4)**\n\n```tsx\nconst after = factory();\n```'
  const result = annotateCodeBlocks(markdown, 'library/react/v4')
  expect(result).toContain('```tsx docs-types=library/react/v3')
  expect(result).toContain('```tsx docs-types=library/react/v4')
})

it('uses migration versions for list and blockquote fences, including nested labels', async () => {
  const { markdownNodes } = await import('./markdown.mjs')

  for (const [opening, prefix] of [
    ['- ', '  '],
    ['> ', '> '],
  ]) {
    const markdown = `**Before (v3)**\n\n${opening}\`\`\`tsx\n${prefix}const before = factory();\n${prefix}\`\`\`\n\n**After (v4)**\n\n${opening}\`\`\`tsx\n${prefix}const after = factory();\n${prefix}\`\`\``
    const blocks = markdownNodes(annotateCodeBlocks(markdown, 'library/react/v4')).filter(
      (node) => node.type === 'code',
    )
    expect(blocks.map((node) => node.meta)).toEqual([
      'docs-types=library/react/v3',
      'docs-types=library/react/v4',
    ])
  }

  const quoted =
    '> **Before (v3)**\n>\n> ```tsx\n> const before = factory();\n> ```\n\n## Current API\n\n> ```tsx\n> const current = factory();\n> ```'
  expect(
    markdownNodes(annotateCodeBlocks(quoted, 'library/react/v4'))
      .filter((node) => node.type === 'code')
      .map((node) => node.meta),
  ).toEqual(['docs-types=library/react/v3', 'docs-types=library/react/v4'])
})

it('retains typed constructor and setter hovers in generated reference signatures', async () => {
  const { markdownNodes } = await import('./markdown.mjs')
  const transformer = createTypeTransformer({
    key: 'test/react/v1',
    cacheKey: 'test-accessors',
    cwd: process.cwd(),
    compilerOptions: { strict: true },
  })

  for (const code of ['constructor(value: number);', 'set value(next: number);']) {
    const markdown = completeCodeBlocks(`\`\`\`ts\n${code}\n\`\`\``, { reference: 'Example' })
    const scope = { options: { lang: 'ts', meta: { __raw: 'docs-types=test/react/v1' } }, meta: {} }
    const visible = transformer.preprocess.call(
      scope,
      markdownNodes(markdown).find((node) => node.type === 'code').value,
    )
    expect(visible.trim()).toBe(code)
    expect(
      scope.meta.twoslash.nodes.some(
        (node) => node.type === 'hover' && node.text.includes(': number'),
      ),
    ).toBe(true)
  }
})

it('keeps reference data declarations separate from createError option-fragment context', async () => {
  const fragments = JSON.parse(
    await readFile(
      'docs/type-contexts/create-error/agnostic/v0/reference/interfaces/CreateErrorConfig.json',
      'utf8',
    ),
  )
  const markdown = completeCodeBlocks('```ts\ndata: object;\n```', {
    reference: 'CreateErrorConfig',
    fragments,
  })
  const { markdownNodes } = await import('./markdown.mjs')
  const transformer = createTypeTransformer({
    key: 'test/react/v1',
    cacheKey: 'test-data-property',
    cwd: process.cwd(),
    compilerOptions: { strict: true },
  })
  const scope = { options: { lang: 'ts', meta: { __raw: 'docs-types=test/react/v1' } }, meta: {} }
  transformer.preprocess.call(
    scope,
    markdownNodes(markdown).find((node) => node.type === 'code').value,
  )
  expect(
    scope.meta.twoslash.nodes.some(
      (node) => node.type === 'hover' && node.text.includes('.data: object'),
    ),
  ).toBe(true)
})

import { transformerTwoslash } from 'fumadocs-twoslash'
import { createFileSystemTypesCache } from 'fumadocs-twoslash/cache-fs'

export function createTypeTransformer(context: {
  key: string
  cacheKey: string
  cwd: string
  compilerOptions: Record<string, unknown>
}) {
  function matches(meta: string, language: string) {
    return (
      ['ts', 'tsx', 'typescript', 'js', 'jsx', 'javascript'].includes(language) &&
      meta.split(/\s+/).includes(`docs-types=${context.key}`)
    )
  }
  const transformer = transformerTwoslash({
    langAlias: { typescript: 'ts', javascript: 'js' },
    filter: (language, _code, options) => matches(options.meta?.__raw ?? '', language),
    onTwoslashError(error, code, _language, options) {
      const message = error instanceof Error ? error.message : String(error)
      console.warn(`[docs types: ${context.key}] ${options.meta?.__raw ?? ''}\n${message}`)

      // Failed analysis must never expose hidden compiler setup or partial hover nodes.
      const visible = code.split('// ---cut---').at(-1) ?? ''

      return visible
        .replace(/^.*\/\/ @filename:.*\n/gm, '')
        .replace(/\/\/ ---cut-start---[\s\S]*?\/\/ ---cut-end---/g, '')
    },
    twoslashOptions: {
      cwd: context.cwd,
      compilerOptions: { ...context.compilerOptions, allowJs: true, checkJs: true },
      // Diagnostics in one expression must not remove valid hovers elsewhere in the block.
      handbookOptions: { noErrors: false, noErrorValidation: true },
      filterNode(node) {
        if (node.type === 'error') {
          return false
        }

        // Unresolved expressions get TypeScript's error-any fallback, not a useful inferred type.
        return node.type !== 'hover' || !/: any$/.test(node.text.trim())
      },
    },
    typesCache: createFileSystemTypesCache({ dir: `.docs-cache/twoslash/v7/${context.cacheKey}` }),
  })
  // Each version owns its analysis and rendering; other versions must not process its hover nodes.
  return {
    ...transformer,
    tokens(tokens) {
      if (matches(this.options.meta?.__raw ?? '', this.options.lang))
        return transformer.tokens?.call(this, tokens)
    },
    pre(node) {
      if (matches(this.options.meta?.__raw ?? '', this.options.lang)) {
        node.properties['data-docs-language'] = this.options.lang
        node.properties['data-docs-hover-count'] =
          this.meta.twoslash?.nodes.filter((entry) => entry.type === 'hover').length ?? 0

        return transformer.pre?.call(this, node)
      }
    },
    code(node) {
      if (matches(this.options.meta?.__raw ?? '', this.options.lang))
        return transformer.code?.call(this, node)
    },
  } satisfies ReturnType<typeof transformerTwoslash>
}

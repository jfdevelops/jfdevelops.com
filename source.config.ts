import { existsSync, readFileSync } from 'node:fs'
import { rehypeCodeDefaultOptions } from 'fumadocs-core/mdx-plugins'
import { defineConfig } from 'fumadocs-mdx/config'
import { createTypeTransformer } from './scripts/docs/type-transformer'

const typeContexts: Array<{
  key: string
  cacheKey: string
  cwd: string
  compilerOptions: Record<string, unknown>
}> = existsSync('.docs-cache/generated/type-contexts.json')
  ? JSON.parse(readFileSync('.docs-cache/generated/type-contexts.json', 'utf8'))
  : []

// Match the library checker's heading IDs, including duplicate suffixes.
const headingCounts = new WeakMap<object, Map<string, number>>()
export default defineConfig({
  mdxOptions: {
    remarkImageOptions: false,
    remarkNpmOptions: { persist: { id: 'package-manager' } },
    rehypeCodeOptions: {
      themes: { light: 'github-light', dark: 'github-dark' },
      transformers: [
        ...(rehypeCodeDefaultOptions.transformers ?? []),
        ...typeContexts.map(createTypeTransformer),
      ],
    },
    remarkHeadingOptions: {
      slug(root, _heading, text) {
        let seen = headingCounts.get(root)
        if (!seen) {
          seen = new Map()
          headingCounts.set(root, seen)
        }
        const base = text
          .toLowerCase()
          .replace(/[^\p{L}\p{N}\s_-]/gu, '')
          .trim()
          .replace(/\s/g, '-')
        const count = seen.get(base) ?? 0
        seen.set(base, count + 1)
        return count === 0 ? base : `${base}-${count}`
      },
    },
  },
})

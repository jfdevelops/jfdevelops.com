import { fileURLToPath } from 'node:url'
import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'

const config = defineConfig(() => {
  const isVitest = process.env.VITEST === 'true'

  const portlessUrl = process.env.PORTLESS_URL
  const docsUrl = new URL(portlessUrl ?? 'http://localhost:3001')

  if (portlessUrl) {
    docsUrl.hostname = docsUrl.hostname.replace(/(^|\.)jfdevelops\./, '$1docs.jfdevelops.')
  }

  return {
    define: {
      __DOCS_DEV_URL__: JSON.stringify(docsUrl.origin),
    },
    cacheDir: isVitest ? 'node_modules/.vite-test' : 'node_modules/.vite',
    envDir: fileURLToPath(new URL('../..', import.meta.url)),
    server: {
      host: process.env.HOST ?? '127.0.0.1',
      port: Number(process.env.PORT ?? 3000),
      strictPort: true,
    },
    resolve: { tsconfigPaths: true },
    test: {
      exclude: [...configDefaults.exclude, '.docs-cache/**', '.docs-content/**'],
    },
    plugins: [
      devtools(),
      ...(!isVitest ? [cloudflare({ viteEnvironment: { name: 'ssr' } })] : []),
      tailwindcss(),
      tanstackStart({ router: { generatedRouteTree: 'route-tree.gen.ts' } }),
      viteReact(),
    ],
  }
})

export default config

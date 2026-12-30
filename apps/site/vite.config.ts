import { fileURLToPath } from 'node:url'
import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'

const config = defineConfig(() => {
  const isVitest = process.env.VITEST === 'true'

  return {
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

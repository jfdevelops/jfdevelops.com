import { env } from 'cloudflare:workers'
import handler, { createServerEntry } from '@tanstack/react-start/server-entry'
import { serveDocsAsset } from './routes/(docs)/-utils/assets.server'
import { serveDocsRequest } from './routes/(docs)/-utils/edge'
import { docsSources } from './routes/(docs)/-utils/libraries'
import { docsPath } from './routes/(docs)/-utils/registry'
import { getRuntimeDocs } from './routes/(docs)/-utils/source.server'

export default createServerEntry({
  async fetch(request, options) {
    const url = new URL(request.url)

    if (/^\/docs(?:\/|$)/.test(url.pathname)) {
      url.pathname = docsPath(url.pathname)

      return Response.redirect(url, 308)
    }

    if (url.pathname.startsWith('/docs-assets/')) {
      return serveDocsAsset(request, {
        repositories: docsSources.libraries,
        cache: await caches.open('docs-assets-v1'),
        fetch: (input, init) => fetch(input, init),
      })
    }

    // The dev viewer id never changes, so cached HTML would outlive code edits.
    if (import.meta.env.DEV) {
      return handler.fetch(request, options)
    }

    return serveDocsRequest(request, {
      docs: await getRuntimeDocs(),
      cache: await caches.open('docs-html'),
      viewer: env.VERSION_METADATA.id,
      render: async (currentRequest) => handler.fetch(currentRequest, options),
    })
  },
})

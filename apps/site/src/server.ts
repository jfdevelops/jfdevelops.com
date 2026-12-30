import handler, { createServerEntry } from '@tanstack/react-start/server-entry'
import { docsUrl } from './lib/docs-url'

export default createServerEntry({
  async fetch(request, options) {
    const url = new URL(request.url)

    if (/^\/docs(?:\/|$)/.test(url.pathname) || url.pathname.startsWith('/docs-assets/')) {
      const destination = new URL(docsUrl)
      destination.pathname = url.pathname.replace(/^\/docs(?:\/|$)/, '/')
      destination.search = url.search

      return Response.redirect(destination, import.meta.env.DEV ? 307 : 308)
    }

    return handler.fetch(request, options)
  },
})

import handler, { createServerEntry } from '@tanstack/react-start/server-entry'

export default createServerEntry({
  async fetch(request, options) {
    const url = new URL(request.url)

    if (/^\/docs(?:\/|$)/.test(url.pathname) || url.pathname.startsWith('/docs-assets/')) {
      const destination = new URL('https://docs.jfdevelops.com')
      destination.pathname = url.pathname.replace(/^\/docs(?:\/|$)/, '/')
      destination.search = url.search

      return Response.redirect(destination, 308)
    }

    return handler.fetch(request, options)
  },
})

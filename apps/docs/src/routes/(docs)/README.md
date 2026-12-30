# Docs routes

The documentation catalog is served at the root of docs.jfdevelops.com. The shared package route resolves each library, framework, version, and page.

~~~text
(docs)/
  index.tsx            # Catalog at /
  $package/            # /<library>/<framework>/<version>/<page>
  -components/         # Docs layout and rendering
  -utils/              # Library registry and snapshot runtime
~~~

Snapshots retain their stored navigation format. The viewer maps those links to the public routes and preserves Twoslash hover types. See [the docs architecture](../../../../../docs/site-docs.md).

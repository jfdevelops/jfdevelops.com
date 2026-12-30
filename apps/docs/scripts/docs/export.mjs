import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fumadocsMdx } from 'fumadocs-mdx/vite'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { docEntries } from '../../src/routes/(docs)/-utils/pages.ts'
import { canReuseSnapshot } from './reuse.mjs'
import { headingText, serializeDocs } from './serialize.mjs'

const output = path.resolve('.docs-snapshots')
const libraries = JSON.parse(await readFile('.docs-cache/generated/library-manifests.json', 'utf8'))
const server = await createServer({
  configFile: false,
  cacheDir: '.docs-cache/vite-snapshots',
  plugins: [fumadocsMdx()],
  resolve: { tsconfigPaths: true },
  server: { middlewareMode: true, watch: null },
})
try {
  const { getDocSource } = await server.ssrLoadModule('/.docs-cache/generated/sources.ts')
  const { getMdxComponents } = await server.ssrLoadModule('/src/routes/(docs)/-components/mdx.tsx')
  const { manifestSchema, pageSchema } = await server.ssrLoadModule(
    '/src/routes/(docs)/-utils/snapshot.ts',
  )
  const { renderDocs } = await server.ssrLoadModule('/src/routes/(docs)/-utils/render.tsx')
  const components = Object.fromEntries(
    Object.keys(getMdxComponents()).map((name) => [name, `mdx:${name}`]),
  )
  for (const library of libraries) {
    const folder = path.join(output, library.slug)
    const renderer = process.env.GITHUB_SHA ?? 'local'
    try {
      const prior = JSON.parse(await readFile(path.join(folder, 'current-v2.json'), 'utf8'))
      if (await canReuseSnapshot(folder, prior, library, renderer)) {
        console.log(`Unchanged snapshot: ${library.slug}`)
        continue
      }
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
    const pages = []
    for (const [frameworkId, framework] of Object.entries(library.frameworks)) {
      for (const [versionId, version] of Object.entries(framework.versions)) {
        const source = getDocSource(library.slug, frameworkId, versionId)
        version.tree = JSON.parse(JSON.stringify(source.getPageTree()))
        for (const [pageId] of docEntries(version.pages)) {
          const file = source.getPage(pageId === 'index' ? [] : pageId.split('/'))
          if (!file) throw new Error(`Missing generated page: ${pageId}`)
          const content = await file.data.load()
          const data = pageSchema.parse({
            schemaVersion: 1,
            framework: frameworkId,
            version: versionId,
            id: pageId,
            title: file.data.title,
            description: file.data.description ?? library.description,
            toc: content.toc.map((heading) => ({ ...heading, title: headingText(heading.title) })),
            body: serializeDocs(content.body({ components })),
          })
          renderToStaticMarkup(renderDocs(data.body))
          pages.push({ name: `pages/${frameworkId}/${versionId}/${pageId}.json`, data })
        }
      }
    }
    const manifest = manifestSchema.parse({ schemaVersion: 2, sourceBranch: 'main', library })
    const revision = createHash('sha256').update(JSON.stringify({ manifest, pages })).digest('hex')
    const directory = path.join(folder, 'snapshots', revision)
    await mkdir(directory, { recursive: true })
    for (const page of pages) {
      const file = path.join(directory, page.name)
      await mkdir(path.dirname(file), { recursive: true })
      await writeFile(file, JSON.stringify(page.data))
    }
    await writeFile(path.join(directory, 'manifest.json'), JSON.stringify(manifest))
    // Publish the pointer only after the complete, validated immutable snapshot exists.
    await writeFile(
      path.join(folder, 'current-v2.json'),
      JSON.stringify({
        schemaVersion: 2,
        revision,
        sourceCommit: library.commit,
        renderer,
        typeValidation: 7,
      }),
    )
    console.log(`Snapshot ready: ${library.slug}, ${pages.length} pages, ${revision}`)
  }
} finally {
  await server.close()
}

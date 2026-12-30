import { notFound, redirect } from '@tanstack/react-router'
import { getDocContent, getDocLibrary, getDocsLibraryVersion } from '@/routes/(docs)/-utils/client'
import type { DocsPackageId } from '@/routes/(docs)/-utils/definition'
import { getDocsLibrary } from '@/routes/(docs)/-utils/libraries'
import { getDefaultFramework, resolveDocContext } from '@/routes/(docs)/-utils/registry'

export async function loadDocPage(libraryId: DocsPackageId, slugs: string[]) {
  const catalog = getDocsLibrary(libraryId)

  if (!catalog) {
    throw notFound()
  }

  const summary = await getDocLibrary({ data: libraryId })
  const pkg = summary?.library

  if (!pkg) {
    throw notFound()
  }

  if (slugs.length < 2) {
    const frameworkId = slugs[0] || getDefaultFramework(pkg)
    const framework = Object.hasOwn(pkg.frameworks, frameworkId)
      ? pkg.frameworks[frameworkId]
      : undefined

    if (!framework) {
      throw notFound()
    }

    throw redirect({
      to: '/$package/$',
      params: {
        package: catalog.id,
        _splat: `${frameworkId}/${framework.defaultVersion}`,
      },
      search: { docsNotice: undefined },
      statusCode: 302,
    })
  }

  const context = resolveDocContext(pkg, slugs)

  if (!context) {
    throw notFound()
  }

  const [content, libraryVersion] = await Promise.all([
    getDocContent({
      data: {
        library: catalog.id,
        framework: context.frameworkId,
        version: context.versionId,
        page: context.pageId,
      },
    }),
    getDocsLibraryVersion({
      data: { library: catalog.id, major: Number(context.versionId.slice(1)) },
    }),
  ])

  if (!content) {
    throw notFound()
  }

  return {
    ...content,
    libraryVersion,
    title: content.page.title,
    description: content.page.description,
  }
}

export function getDocSlugs(splat: string | undefined) {
  return splat?.split('/').filter(Boolean) ?? []
}

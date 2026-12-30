import { getRouteApi } from '@tanstack/react-router'
import FumadocsLink from 'fumadocs-core/link'
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/glass/page'
import { getMdxComponents } from '@/routes/(docs)/-components/mdx'
import { DocsShell } from '@/routes/(docs)/-components/shell'
import { getDocEntry } from '@/routes/(docs)/-utils/pages'
import { getDefaultVersion, getPageUrl, resolveDocHref } from '@/routes/(docs)/-utils/registry'
import { renderDocs } from '@/routes/(docs)/-utils/render'

const docsRouteApi = getRouteApi('/(docs)/$package/$')

export function DocPage() {
  const data = docsRouteApi.useLoaderData()
  const { docsNotice } = docsRouteApi.useSearch()
  const missingPage = docsNotice === 'missing-page'
  const { pkg, page, libraryVersion } = data
  const framework = pkg.frameworks[page.framework]

  if (!framework) {
    throw new Error('Missing docs framework')
  }

  const version = framework.versions[page.version]

  if (!version) {
    throw new Error('Missing docs version')
  }

  const pageId = page.id
  const toc = page.toc
  const currentVersion = getDefaultVersion(framework)
  const currentPage = getDocEntry(framework.versions[currentVersion].pages, pageId)

  return (
    <DocsShell
      pkg={pkg}
      frameworkId={page.framework}
      versionId={page.version}
      pageId={pageId}
      libraryVersion={libraryVersion}
    >
      <DocsPage toc={toc}>
        {missingPage ? (
          <div role="status" className="rounded-lg border border-fd-border bg-fd-muted p-4 text-sm">
            This page does not exist in this version. Showing the first page instead.
          </div>
        ) : null}
        {version.status !== 'current' ? (
          <div role="note" className="rounded-lg border border-fd-border bg-fd-muted p-4 text-sm">
            {version.status === 'legacy'
              ? 'This is an unstable 0.x line. Only the final release is documented.'
              : version.status === 'next'
                ? 'This version is not released.'
                : 'You are reading docs for an older major.'}{' '}
            <FumadocsLink
              href={getPageUrl(
                pkg,
                page.framework,
                currentVersion,
                currentPage ? pageId : undefined,
              )}
              className="font-medium text-fd-primary underline"
            >
              Read the current docs
            </FumadocsLink>
          </div>
        ) : null}
        <DocsTitle className="mb-0 text-[1.875rem] tracking-[-0.035em]">{page.title}</DocsTitle>
        <DocsDescription className="mb-2">{page.description}</DocsDescription>
        <DocsBody className="text-[0.9375rem]">
          {renderDocs(
            page.body,
            getMdxComponents({
              a: function DocLink({ href, ...props }) {
                const target = href ? resolveDocHref(pkg, version, pageId, href) : href

                return (
                  <FumadocsLink
                    {...props}
                    href={target}
                    rel={target?.startsWith('https:') ? 'noopener noreferrer' : undefined}
                  />
                )
              },
              img: function DocImage({ src, alt, ...props }) {
                return (
                  <img
                    {...props}
                    alt={alt ?? ''}
                    src={
                      typeof src === 'string'
                        ? resolveDocHref(pkg, version, pageId, src, true)
                        : src
                    }
                  />
                )
              },
            }),
          )}
        </DocsBody>
      </DocsPage>
    </DocsShell>
  )
}

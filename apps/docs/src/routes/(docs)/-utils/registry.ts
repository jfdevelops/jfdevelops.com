import type { Root } from 'fumadocs-core/page-tree'
import { type DocsPages, getDocEntry } from './pages'

type DocsStatus = 'current' | 'previous' | 'legacy' | 'next'

type DocsVersion = {
  label: string
  status: DocsStatus
  path: string
  endpointVersion: string | null
  defaultPage: string
  pages: DocsPages
  tree?: Root
}

type DocsFramework = {
  title: string
  defaultVersion: string
  versions: Record<string, DocsVersion>
}

type PackageDocs = {
  slug: string
  name: string
  packageName: string
  description: string
  repository: string
  commit: string
  pageCount: number
  frameworks: Record<string, DocsFramework>
}

export function getDefaultFramework(library: PackageDocs) {
  return Object.keys(library.frameworks).sort()[0]
}

export function getDefaultVersion(framework: DocsFramework) {
  return Object.hasOwn(framework.versions, framework.defaultVersion)
    ? framework.defaultVersion
    : getVersionIds(framework)[0]
}

export function getVersionIds(framework: DocsFramework) {
  return Object.keys(framework.versions).sort((left, right) => {
    const current =
      Number(framework.versions[right].status === 'current') -
      Number(framework.versions[left].status === 'current')

    return current || Number(right.slice(1)) - Number(left.slice(1))
  })
}

export function getStatusLabel(status: DocsStatus) {
  return { current: 'Current', previous: 'Previous', legacy: 'Legacy', next: 'Unreleased' }[status]
}

export function docsPath(path: string) {
  return path.replace(/^\/docs(?=\/|[?#]|$)\/*/, '/')
}

export function getPageUrl(
  library: PackageDocs,
  frameworkId: string,
  versionId: string,
  pageId = library.frameworks[frameworkId].versions[versionId].defaultPage,
) {
  const version = library.frameworks[frameworkId].versions[versionId]
  const base = `/${library.slug}/${frameworkId}/${versionId}`

  return pageId === version.defaultPage ? base : `${base}/${pageId}`
}

export function getSwitchTarget(
  library: PackageDocs,
  frameworkId: string,
  versionId: string,
  pageId: string,
  hash = '',
) {
  const version = library.frameworks[frameworkId].versions[versionId]
  const page = getDocEntry(version.pages, pageId)
  let heading = hash.replace(/^#/, '')

  try {
    heading = decodeURIComponent(heading)
  } catch {
    heading = ''
  }

  return {
    url: getPageUrl(library, frameworkId, versionId, page ? pageId : undefined),
    missing: !page,
    hash: page?.headings.includes(heading) ? hash.replace(/^#/, '') : '',
  }
}

export function resolveDocContext(library: PackageDocs, slugs: string[]) {
  const [frameworkId, versionId] = slugs
  const framework = Object.hasOwn(library.frameworks, frameworkId)
    ? library.frameworks[frameworkId]
    : undefined
  const version =
    framework && Object.hasOwn(framework.versions, versionId)
      ? framework.versions[versionId]
      : undefined

  if (!framework || !version) {
    return null
  }

  const pageId = slugs.slice(2).join('/') || version.defaultPage

  if (!getDocEntry(version.pages, pageId)) {
    return null
  }

  return { frameworkId, versionId, framework, version, pageId }
}

export function resolveDocHref(
  library: PackageDocs,
  version: DocsVersion,
  pageId: string,
  href: string,
  image = false,
) {
  if (href.startsWith('https://') || href.startsWith('#')) {
    return href
  }

  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) {
    return '#'
  }

  if (href.startsWith('/')) {
    return image ? href : docsPath(href)
  }

  const file = getDocEntry(version.pages, pageId)?.file ?? `${pageId}.md`
  const resolved = new URL(href, `https://docs.invalid/${version.path}/${file}`)
  const relative = decodeURI(resolved.pathname.slice(1))

  for (const [frameworkId, framework] of Object.entries(library.frameworks)) {
    for (const [versionId, candidate] of Object.entries(framework.versions)) {
      if (!relative.startsWith(`${candidate.path}/`)) {
        continue
      }

      const target = relative.slice(candidate.path.length + 1)

      if (image && target.startsWith('assets/')) {
        return `/docs-assets/${library.slug}/${library.commit}/${relative
          .split('/')
          .map(encodeURIComponent)
          .join('/')}${resolved.hash}`
      }

      const id = target.replace(/\.md$/, '').replace(/\/index$/, '')
      const page = getDocEntry(candidate.pages, id)

      if (page) {
        return getPageUrl(library, frameworkId, versionId, id) + resolved.search + resolved.hash
      }
    }
  }

  return '#'
}

export type { DocsFramework, DocsVersion, PackageDocs }

import { useLocation, useNavigate } from '@tanstack/react-router'
import { GlassLayout } from 'fumadocs-ui/layouts/glass'
import { LibraryBig } from 'lucide-react'
import { type ReactNode, useMemo } from 'react'
import { ThemeToggle } from '@/components/theme-toggle'
import { LibrarySelector } from '@/routes/docs/-components/library-selector'
import { NavTitle } from '@/routes/docs/-components/nav-title'
import { Selectors } from '@/routes/docs/-components/selectors'
import { sidebarSlots } from '@/routes/docs/-components/sidebar'
import { resources } from '@/routes/docs/-utils/definition'
import { getSwitchTarget, type PackageDocs } from '@/routes/docs/-utils/registry'
import { collapseFolders } from '@/routes/docs/-utils/tree'

type DocsShellProps = {
  children: ReactNode
  pkg: PackageDocs
  frameworkId: string
  versionId: string
  pageId: string
  libraryVersion: string | null
}

export function DocsShell({
  children,
  pkg,
  frameworkId,
  versionId,
  pageId,
  libraryVersion,
}: DocsShellProps) {
  const navigate = useNavigate()
  const framework = pkg.frameworks[frameworkId]
  const version = framework.versions[versionId]
  const hash = useLocation({ select: (location) => location.hash })
  const tree = useMemo(
    () => collapseFolders(version.tree ?? { name: pkg.name, children: [] }),
    [version.tree, pkg.name],
  )

  function switchDocs(nextFrameworkId: string, nextVersionId: string) {
    const packageId = resources.parse(pkg.slug)

    // A version switch opens that version's default page.
    if (nextFrameworkId === frameworkId) {
      void navigate({
        to: '/docs/$package/$',
        params: { package: packageId, _splat: `${frameworkId}/${nextVersionId}` },
        search: { docsNotice: undefined },
      })

      return
    }

    const target = getSwitchTarget(pkg, nextFrameworkId, nextVersionId, pageId, hash)
    const splat = target.url.split('/').slice(3).join('/')

    void navigate({
      to: '/docs/$package/$',
      params: { package: packageId, _splat: splat },
      search: {
        docsNotice: target.missing ? 'missing-page' : undefined,
      },
      hash: target.hash,
    })
  }

  return (
    <GlassLayout
      key={`${pkg.slug}/${frameworkId}/${versionId}`}
      tree={tree}
      tabs={false}
      searchToggle={{ enabled: false }}
      slots={{ navTitle: NavTitle, themeSwitch: ThemeToggle, sidebar: sidebarSlots }}
      links={[
        {
          type: 'icon',
          on: 'menu',
          url: '/docs',
          label: 'All libraries',
          text: 'All libraries',
          icon: <LibraryBig />,
        },
        {
          type: 'custom',
          on: 'menu',
          children: (
            <div className="mb-4 flex flex-col gap-2">
              <LibrarySelector selectedId={pkg.slug} />
              <Selectors
                frameworks={pkg.frameworks}
                frameworkId={frameworkId}
                versionId={versionId}
                onSwitch={switchDocs}
              />
              {libraryVersion ? (
                <p className="m-0 px-1 text-xs text-fd-muted-foreground">
                  Latest release {libraryVersion}
                </p>
              ) : null}
            </div>
          ),
        },
      ]}
    >
      {children}
    </GlassLayout>
  )
}

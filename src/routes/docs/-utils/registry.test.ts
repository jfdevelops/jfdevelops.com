import { expect, it } from 'vitest'
import {
  getDefaultVersion,
  getSwitchTarget,
  getVersionIds,
  type PackageDocs,
  resolveDocContext,
  resolveDocHref,
} from './registry'

const version = {
  label: 'v2',
  status: 'current' as const,
  path: 'framework/react/v2',
  endpointVersion: '2.0.0',
  defaultPage: 'overview',
  pages: {
    overview: { file: 'overview.md', title: 'Overview', headings: [] },
    guides: { setup: { file: 'guides/setup.md', title: 'Setup', headings: ['install'] } },
  },
}
const library: PackageDocs = {
  slug: 'sample',
  name: 'Sample',
  packageName: 'sample',
  description: '',
  repository: 'https://github.com/example/sample',
  commit: 'a'.repeat(40),
  pageCount: 4,
  frameworks: {
    react: {
      title: 'React',
      defaultVersion: 'v2',
      versions: {
        v1: { ...version, status: 'previous', path: 'framework/react/v1' },
        v3: { ...version, status: 'next', path: 'framework/react/v3' },
        v2: version,
      },
    },
  },
}

it('sorts versions explicitly and selects the configured default', () => {
  expect(getVersionIds(library.frameworks.react)).toEqual(['v2', 'v3', 'v1'])
  expect(getDefaultVersion(library.frameworks.react)).toBe('v2')
})

it('resolves nested URLs and preserves matching pages and hashes when switching', () => {
  expect(resolveDocContext(library, ['react', 'v2', 'guides', 'setup'])).toMatchObject({
    frameworkId: 'react',
    versionId: 'v2',
    pageId: 'guides/setup',
  })
  expect(resolveDocContext(library, ['react', 'v2', 'guides'])).toBeNull()
  expect(resolveDocContext(library, ['constructor', 'v2'])).toBeNull()
  expect(getSwitchTarget(library, 'react', 'v1', 'guides/setup', '#install')).toEqual({
    url: '/docs/sample/react/v1/guides/setup',
    missing: false,
    hash: 'install',
  })
  expect(getSwitchTarget(library, 'react', 'v1', 'missing', '#install')).toEqual({
    url: '/docs/sample/react/v1',
    missing: true,
    hash: '',
  })
})

it('resolves relative links and images using source files and existing slash paths', () => {
  expect(resolveDocHref(library, version, 'guides/setup', '../overview.md')).toBe(
    '/docs/sample/react/v2',
  )
  expect(resolveDocHref(library, version, 'overview', 'guides/setup.md#install')).toBe(
    '/docs/sample/react/v2/guides/setup#install',
  )
  expect(resolveDocHref(library, version, 'guides/setup', '../assets/demo.png', true)).toBe(
    `/docs-assets/sample/${library.commit}/framework/react/v2/assets/demo.png`,
  )
})

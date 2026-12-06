import { expect, it } from 'vitest'
import { docEntries, getDocEntry, indexDocEntries } from './pages'

function entry(file: string) {
  return {
    id: file.replace(/\.md$/, '').replace(/\/index$/, ''),
    file,
    title: file,
    headings: ['setup'],
  }
}

it('indexes root pages and nested folders without duplicating IDs', () => {
  const pages = indexDocEntries([
    entry('overview.md'),
    entry('guides/index.md'),
    entry('guides/resource-layouts.md'),
    entry('guides/advanced/setup.md'),
    entry('reference/api.v2.md'),
  ])

  expect(pages).toMatchObject({
    overview: { file: 'overview.md' },
    guides: {
      index: { file: 'guides/index.md' },
      'resource-layouts': { file: 'guides/resource-layouts.md' },
      advanced: { setup: { file: 'guides/advanced/setup.md' } },
    },
    reference: { 'api.v2': { file: 'reference/api.v2.md' } },
  })
  expect(pages.overview).not.toHaveProperty('id')
  expect(getDocEntry(pages, 'guides')?.file).toBe('guides/index.md')
  expect(getDocEntry(pages, 'guides/index')).toBeUndefined()
  expect(getDocEntry(pages, 'guides/advanced/setup')?.file).toBe('guides/advanced/setup.md')
  expect(getDocEntry(pages, 'reference/api.v2')?.file).toBe('reference/api.v2.md')
  expect(getDocEntry(pages, 'guides/advanced')).toBeUndefined()
  expect(getDocEntry(pages, 'missing')).toBeUndefined()
  expect(getDocEntry(pages, 'constructor')).toBeUndefined()
  expect(Array.from(docEntries(pages), ([id]) => id)).toEqual([
    'overview',
    'guides',
    'guides/resource-layouts',
    'guides/advanced/setup',
    'reference/api.v2',
  ])
})

it('preserves root index pages and canonical folders named index', () => {
  const pages = indexDocEntries([entry('index.md'), entry('guides/index/index.md')])

  expect(getDocEntry(pages, 'index')?.file).toBe('index.md')
  expect(getDocEntry(pages, 'guides/index')?.file).toBe('guides/index/index.md')
  expect(getDocEntry(pages, 'guides/index/index')).toBeUndefined()
  expect(Array.from(docEntries(pages), ([id]) => id)).toEqual(['index', 'guides/index'])
})

it('rejects duplicate pages and page/folder collisions in either order', () => {
  expect(() => indexDocEntries([entry('overview.md'), entry('overview.md')])).toThrow('Duplicate')

  for (const entries of [
    [entry('guides.md'), entry('guides/setup.md')],
    [entry('guides/setup.md'), entry('guides.md')],
  ]) {
    expect(() => indexDocEntries(entries)).toThrow(/key/)
  }
})

import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, it } from 'vitest'
import { markdownNodes } from './markdown.mjs'

const pointerFile = '.docs-snapshots/react-layout/current.json'
const snapshotTest = existsSync(pointerFile) ? it : it.skip

snapshotTest(
  'publishes compiler-derived component and literal resource hovers with readable headings',
  () => {
    const pointer = JSON.parse(readFileSync(pointerFile, 'utf8'))
    const page = JSON.parse(
      readFileSync(
        `.docs-snapshots/react-layout/snapshots/${pointer.revision}/pages/react/v4/guides/resource-layouts.json`,
        'utf8',
      ),
    )
    const popups = []
    function text(node) {
      if (node == null) return ''
      if (typeof node !== 'object') return String(node)
      if (Array.isArray(node)) return node.map(text).join('')
      return text(node.children)
    }
    function visit(node) {
      if (!node || typeof node !== 'object') return
      if (Array.isArray(node)) return node.forEach(visit)
      if (node.tag === 'mdx:Popup') {
        const trigger = node.children
          .flat(Infinity)
          .find((child) => child?.tag === 'mdx:PopupTrigger')
        popups.push({ label: text(trigger), content: text(node) })
      }
      visit(node.children)
    }
    visit(page.body)
    const component = popups.find((popup) => popup.label === 'UsersPage')
    const resource = popups.find((popup) => popup.label === 'resource')
    expect(component?.content).toContain('const UsersPage:')
    expect(component?.content).not.toMatch(/const UsersPage:\s*any/)
    expect(component?.content).toMatch(/Element|ResourceLayoutComponent/)
    expect(resource?.content).toContain('resource: "users"')
    expect(resource?.content).not.toContain('resource: string')
    expect(page.toc.some((heading) => heading.title === 'Create a page')).toBe(true)
    expect(page.toc.every((heading) => !heading.title.includes('[object Object]'))).toBe(true)
  },
)

const formPointerFile = '.docs-snapshots/multi-step-form/current.json'
const formSnapshotTest = existsSync(formPointerFile) ? it : it.skip

formSnapshotTest('publishes the real EmailInput component type instead of any', () => {
  const pointer = JSON.parse(readFileSync(formPointerFile, 'utf8'))
  const page = JSON.parse(
    readFileSync(
      `.docs-snapshots/multi-step-form/snapshots/${pointer.revision}/pages/react/v1/guides/fields-and-components.json`,
      'utf8',
    ),
  )
  const hovers = []

  function text(node) {
    if (node == null) {
      return ''
    }

    if (typeof node !== 'object') {
      return String(node)
    }

    if (Array.isArray(node)) {
      return node.map(text).join('')
    }

    return text(node.children)
  }

  function visit(node) {
    if (!node || typeof node !== 'object') {
      return
    }

    if (Array.isArray(node)) {
      node.forEach(visit)
      return
    }

    if (node.tag === 'mdx:Popup') {
      const content = text(node)

      if (content.includes('const EmailInput:')) {
        hovers.push(content)
      }
    }

    visit(node.children)
  }

  visit(page.body)
  expect(hovers.length).toBeGreaterThan(0)
  expect(hovers.every((hover) => !/const EmailInput:\s*any/.test(hover))).toBe(true)
  expect(hovers.some((hover) => /ReactNode|Element/.test(hover))).toBe(true)
})

const libraryManifestsFile = '.docs-cache/generated/library-manifests.json'
const coverageTest = existsSync(libraryManifestsFile) ? it : it.skip

coverageTest(
  'renders actual hover popups in every JavaScript and TypeScript code block across libraries',
  () => {
    const libraries = JSON.parse(readFileSync(libraryManifestsFile, 'utf8'))
    const languages = new Set(['ts', 'tsx', 'typescript', 'js', 'jsx', 'javascript'])

    function blocks(node, result = []) {
      if (!node || typeof node !== 'object') {
        return result
      }

      if (Array.isArray(node)) {
        for (const child of node) {
          blocks(child, result)
        }
      } else if (node.tag === 'mdx:pre' && node.props?.['data-docs-language']) {
        result.push(node)
      } else if (node.tag !== 'mdx:Popup') {
        blocks(node.children, result)
      }

      return result
    }

    function hasPopup(node) {
      if (!node || typeof node !== 'object') {
        return false
      }

      if (Array.isArray(node)) {
        return node.some(hasPopup)
      }

      return node.tag === 'mdx:Popup' || hasPopup(node.children)
    }

    for (const library of libraries) {
      const pointer = JSON.parse(
        readFileSync(`.docs-snapshots/${library.slug}/current.json`, 'utf8'),
      )

      for (const framework of library.frameworks) {
        for (const version of framework.versions) {
          for (const page of version.pages) {
            const markdown = readFileSync(
              path.join('.docs-content', library.slug, library.commit, version.path, page.file),
              'utf8',
            )
            const expected = markdownNodes(markdown).filter(
              (node) => node.type === 'code' && languages.has(node.lang),
            ).length
            const snapshot = JSON.parse(
              readFileSync(
                `.docs-snapshots/${library.slug}/snapshots/${pointer.revision}/pages/${framework.id}/${version.id}/${page.id}.json`,
                'utf8',
              ),
            )
            const actual = blocks(snapshot.body)
            const location = `${library.slug}/${framework.id}/${version.id}/${page.id}`
            expect(actual.length, location).toBe(expected)

            for (const [index, block] of actual.entries()) {
              expect.soft(hasPopup(block), `${location}, block ${index + 1}`).toBe(true)
            }
          }
        }
      }
    }
  },
)

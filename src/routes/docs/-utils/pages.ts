export type DocEntry = {
  file: string
  title: string
  headings: string[]
}

export type DocsPages = { [key: string]: DocEntry | DocsPages }

export function isDocEntry(value: DocEntry | DocsPages): value is DocEntry {
  return typeof value.file === 'string'
}

function getDocEntryId(entry: DocEntry) {
  return entry.file.replace(/\.md$/, '').replace(/\/index$/, '')
}

export function getDocEntry(pages: DocsPages, pageId: string): DocEntry | undefined {
  let value: DocEntry | DocsPages = pages

  for (const segment of pageId.split('/')) {
    if (isDocEntry(value) || !Object.hasOwn(value, segment)) {
      return undefined
    }

    value = value[segment]
  }

  if (isDocEntry(value)) {
    return getDocEntryId(value) === pageId ? value : undefined
  }

  return Object.hasOwn(value, 'index') &&
    isDocEntry(value.index) &&
    getDocEntryId(value.index) === pageId
    ? value.index
    : undefined
}

export function* docEntries(pages: DocsPages): Generator<[string, DocEntry]> {
  for (const value of Object.values(pages)) {
    if (isDocEntry(value)) {
      yield [getDocEntryId(value), value]
    } else {
      yield* docEntries(value)
    }
  }
}

export function indexDocEntries(entries: (DocEntry & { id: string })[]) {
  const pages: DocsPages = Object.create(null)

  for (const { id: _id, ...entry } of entries) {
    const segments = entry.file.replace(/\.md$/, '').split('/')
    const name = segments.pop()
    let folder = pages

    if (!name) {
      throw new Error(`Invalid page file: ${entry.file}`)
    }

    for (const segment of segments) {
      const child = folder[segment] ?? Object.create(null)

      if (isDocEntry(child)) {
        throw new Error(`Page and folder share a key: ${entry.file}`)
      }

      folder[segment] = child
      folder = child
    }

    if (Object.hasOwn(folder, name)) {
      throw new Error(`Duplicate page or folder key: ${entry.file}`)
    }

    folder[name] = entry
  }

  return pages
}

import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, expect, it } from 'vitest'
import { canReuseSnapshot } from './reuse.mjs'

const directories = []
const pointer = {
  revision: 'revision',
  sourceCommit: 'commit',
  renderer: 'renderer',
  typeValidation: 7,
}
const library = {
  commit: 'commit',
  frameworks: {
    react: {
      versions: {
        v1: {
          pages: { guides: { start: { file: 'guides/start.md', title: 'Start', headings: [] } } },
        },
      },
    },
  },
}

afterEach(async () => {
  await Promise.all(
    directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })),
  )
})

it('rebuilds pointer-only and incomplete snapshots, and reuses complete snapshots', async () => {
  const folder = await mkdtemp(path.join(os.tmpdir(), 'docs-reuse-'))
  const directory = path.join(folder, 'snapshots', pointer.revision)
  directories.push(folder)
  await writeFile(path.join(folder, 'current-v2.json'), JSON.stringify(pointer))
  expect(await canReuseSnapshot(folder, pointer, library, 'renderer')).toBe(false)

  await mkdir(directory, { recursive: true })
  await writeFile(path.join(directory, 'manifest.json'), '{}')
  expect(await canReuseSnapshot(folder, pointer, library, 'renderer')).toBe(false)

  await mkdir(path.join(directory, 'pages/react/v1/guides'), { recursive: true })
  await writeFile(path.join(directory, 'pages/react/v1/guides/start.json'), '{}')
  expect(await canReuseSnapshot(folder, pointer, library, 'renderer')).toBe(true)
  expect(await canReuseSnapshot(folder, pointer, { ...library, commit: 'new' }, 'renderer')).toBe(
    false,
  )
  expect(await canReuseSnapshot(folder, pointer, library, 'new-renderer')).toBe(false)
  expect(
    await canReuseSnapshot(folder, { ...pointer, typeValidation: 5 }, library, 'renderer'),
  ).toBe(false)
})

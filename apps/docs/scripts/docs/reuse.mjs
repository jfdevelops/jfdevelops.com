import { access } from 'node:fs/promises'
import path from 'node:path'
import { docEntries } from '../../src/routes/(docs)/-utils/pages.ts'

export async function canReuseSnapshot(folder, pointer, library, renderer) {
  if (
    pointer.sourceCommit !== library.commit ||
    pointer.renderer !== renderer ||
    pointer.typeValidation !== 7
  ) {
    return false
  }

  const directory = path.join(folder, 'snapshots', pointer.revision)
  const versions = Object.entries(library.frameworks).flatMap(([frameworkId, framework]) =>
    Object.entries(framework.versions).map(([versionId, version]) => ({
      frameworkId,
      versionId,
      version,
    })),
  )
  const files = [
    'manifest.json',
    ...versions.flatMap(({ frameworkId, versionId, version }) =>
      Array.from(
        docEntries(version.pages),
        ([pageId]) => `pages/${frameworkId}/${versionId}/${pageId}.json`,
      ),
    ),
  ]

  try {
    await Promise.all(files.map((file) => access(path.join(directory, file))))

    return true
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error
    }

    return false
  }
}

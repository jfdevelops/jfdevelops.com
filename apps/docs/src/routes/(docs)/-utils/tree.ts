import type { Node, Root } from 'fumadocs-core/page-tree'
import { docsPath } from './registry'

function collapseNode(node: Node): Node {
  if (node.type === 'page') {
    return { ...node, url: docsPath(node.url) }
  }

  if (node.type !== 'folder') {
    return node
  }

  return {
    ...node,
    defaultOpen: node.defaultOpen ?? false,
    index: node.index ? { ...node.index, url: docsPath(node.index.url) } : node.index,
    children: node.children.map(collapseNode),
  }
}

/**
 * Closes folders without an explicit `defaultOpen`. The glass sidebar opens them by default;
 * the folder holding the current page still opens.
 */
export function collapseFolders(tree: Root) {
  return { ...tree, children: tree.children.map(collapseNode) }
}

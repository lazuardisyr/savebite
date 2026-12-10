import { HierarchyNode } from "./tree";

export interface TimedResult<T> {
  result: T;
  durationMs: number;
}

function sumPortions(node: HierarchyNode): number {
  let total = node.portions;
  for (let i = 0; i < node.children.length; i++) {
    total += sumPortions(node.children[i]);
  }
  return total;
}

function collectByCategory(
  node: HierarchyNode,
  categoryNameLower: string,
  matches: HierarchyNode[]
): void {
  if (node.level === "CATEGORY" && node.name.trim().toLowerCase() === categoryNameLower) {
    matches.push(node);
  }
  for (let i = 0; i < node.children.length; i++) {
    collectByCategory(node.children[i], categoryNameLower, matches);
  }
}

/**
 * Recursively aggregates total available portions across all branches of a subtree.
 * Time Complexity: O(V) where V is the number of nodes in the subtree.
 * Space Complexity: O(h) where h is the height of the tree (call stack).
 */
export function countTotalPortionsRecursive(node: HierarchyNode): TimedResult<number> {
  const start = performance.now();
  const total = sumPortions(node);
  return { result: total, durationMs: performance.now() - start };
}

/**
 * Recursively searches all branches of a subtree for CATEGORY nodes matching `categoryName`.
 * Time Complexity: O(V)
 * Space Complexity: O(h + k) where k is the number of matched nodes.
 */
export function searchCategoryRecursive(
  node: HierarchyNode,
  categoryName: string
): TimedResult<HierarchyNode[]> {
  const start = performance.now();
  const matches: HierarchyNode[] = [];
  collectByCategory(node, categoryName.trim().toLowerCase(), matches);
  return { result: matches, durationMs: performance.now() - start };
}

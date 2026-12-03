export type HierarchyLevel = "ROOT" | "CITY" | "DISTRICT" | "SUBDISTRICT" | "CATEGORY";

export interface HierarchyNode {
  id: string;
  name: string;
  level: HierarchyLevel;
  portions: number; // populated at CATEGORY leaf nodes (or direct node count)
  children: HierarchyNode[];
}

export interface TimedResult<T> {
  result: T;
  durationMs: number;
}

/**
 * N-ary Tree representing distribution hierarchy:
 * Root -> City -> District -> Subdistrict -> Food Category.
 *
 * Space Complexity: O(V) where V is total nodes in the tree.
 */
export class DistributionTree {
  readonly root: HierarchyNode;

  constructor(rootName = "SaveBite Network") {
    this.root = {
      id: "root",
      name: rootName,
      level: "ROOT",
      portions: 0,
      children: [],
    };
  }

  private findRecursive(node: HierarchyNode, targetId: string): HierarchyNode | null {
    if (node.id === targetId) return node;
    for (let i = 0; i < node.children.length; i++) {
      const found = this.findRecursive(node.children[i], targetId);
      if (found) return found;
    }
    return null;
  }

  /**
   * Inserts a child node under `parentId`.
   * Time Complexity: O(V) to locate parent, O(1) to append child.
   * Space Complexity: O(h) recursion stack where h is tree height.
   */
  insertNode(parentId: string, newNode: Omit<HierarchyNode, "children">): TimedResult<boolean> {
    const start = performance.now();
    const parent = this.findRecursive(this.root, parentId);
    if (!parent) {
      return { result: false, durationMs: performance.now() - start };
    }
    parent.children.push({
      ...newNode,
      children: [],
    });
    return { result: true, durationMs: performance.now() - start };
  }

  /**
   * Finds a node by `id`.
   * Time Complexity: O(V)
   * Space Complexity: O(h)
   */
  findNode(id: string): TimedResult<HierarchyNode | null> {
    const start = performance.now();
    const found = this.findRecursive(this.root, id);
    return { result: found, durationMs: performance.now() - start };
  }

  /**
   * Returns the subtree rooted at `id` (same as findNode, explicit alias for subtree queries).
   * Time Complexity: O(V)
   * Space Complexity: O(h)
   */
  getSubtree(id: string): TimedResult<HierarchyNode | null> {
    const start = performance.now();
    const subtree = this.findRecursive(this.root, id);
    return { result: subtree, durationMs: performance.now() - start };
  }
}

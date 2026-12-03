export interface GraphEdge {
  to: string;
  weight: number; // distance in km or travel time in minutes
}

export interface ShortestPathResult {
  distance: number;
  path: string[];
  reachable: boolean;
}

export interface TimedResult<T> {
  result: T;
  durationMs: number;
}

interface DijkstraHeapItem {
  node: string;
  dist: number;
}

/**
 * Weighted Graph + Dijkstra's Shortest Path for Donor -> Hub -> Recipient routing.
 * Uses an explicit Min-Heap for Dijkstra priority extraction (no `.sort()`).
 *
 * Space Complexity: O(V + E)
 */
export class DistributionGraph {
  private adjacency: Map<string, GraphEdge[]> = new Map();

  /**
   * Time Complexity: O(1)
   * Space Complexity: O(1)
   */
  addVertex(id: string): TimedResult<boolean> {
    const start = performance.now();
    if (!this.adjacency.has(id)) {
      this.adjacency.set(id, []);
      return { result: true, durationMs: performance.now() - start };
    }
    return { result: false, durationMs: performance.now() - start };
  }

  /**
   * Adds a weighted edge (undirected by default for two-way road network).
   * Time Complexity: O(1)
   * Space Complexity: O(1)
   */
  addEdge(from: string, to: string, weight: number, bidirectional = true): TimedResult<void> {
    const start = performance.now();
    if (!this.adjacency.has(from)) this.adjacency.set(from, []);
    if (!this.adjacency.has(to)) this.adjacency.set(to, []);

    this.adjacency.get(from)!.push({ to, weight });
    if (bidirectional) {
      this.adjacency.get(to)!.push({ to: from, weight });
    }
    return { result: undefined, durationMs: performance.now() - start };
  }

  /**
   * Computes shortest path from `startId` to `endId` using Dijkstra's algorithm.
   * Time Complexity: O((V + E) log V)
   * Space Complexity: O(V)
   */
  dijkstra(startId: string, endId: string): TimedResult<ShortestPathResult> {
    const start = performance.now();

    if (!this.adjacency.has(startId) || !this.adjacency.has(endId)) {
      return {
        result: { distance: Infinity, path: [], reachable: false },
        durationMs: performance.now() - start,
      };
    }

    const distances = new Map<string, number>();
    const previous = new Map<string, string | null>();
    const visited = new Set<string>();

    for (const vertex of this.adjacency.keys()) {
      distances.set(vertex, Infinity);
      previous.set(vertex, null);
    }
    distances.set(startId, 0);

    // Explicit Min-Heap for Dijkstra
    const heap: DijkstraHeapItem[] = [{ node: startId, dist: 0 }];

    const heapPush = (item: DijkstraHeapItem) => {
      heap.push(item);
      let idx = heap.length - 1;
      while (idx > 0) {
        const parent = Math.floor((idx - 1) / 2);
        if (heap[idx].dist < heap[parent].dist) {
          const tmp = heap[idx];
          heap[idx] = heap[parent];
          heap[parent] = tmp;
          idx = parent;
        } else {
          break;
        }
      }
    };

    const heapPop = (): DijkstraHeapItem | undefined => {
      if (heap.length === 0) return undefined;
      const top = heap[0];
      const last = heap.pop()!;
      if (heap.length > 0) {
        heap[0] = last;
        let idx = 0;
        const len = heap.length;
        while (true) {
          const left = 2 * idx + 1;
          const right = 2 * idx + 2;
          let smallest = idx;
          if (left < len && heap[left].dist < heap[smallest].dist) smallest = left;
          if (right < len && heap[right].dist < heap[smallest].dist) smallest = right;
          if (smallest === idx) break;
          const tmp = heap[idx];
          heap[idx] = heap[smallest];
          heap[smallest] = tmp;
          idx = smallest;
        }
      }
      return top;
    };

    while (heap.length > 0) {
      const current = heapPop()!;
      if (visited.has(current.node)) continue;
      visited.add(current.node);

      if (current.node === endId) break;

      const neighbors = this.adjacency.get(current.node) || [];
      for (let i = 0; i < neighbors.length; i++) {
        const edge = neighbors[i];
        if (visited.has(edge.to)) continue;
        const candidateDist = current.dist + edge.weight;
        if (candidateDist < (distances.get(edge.to) ?? Infinity)) {
          distances.set(edge.to, candidateDist);
          previous.set(edge.to, current.node);
          heapPush({ node: edge.to, dist: candidateDist });
        }
      }
    }

    const finalDist = distances.get(endId) ?? Infinity;
    if (finalDist === Infinity) {
      return {
        result: { distance: Infinity, path: [], reachable: false },
        durationMs: performance.now() - start,
      };
    }

    // Reconstruct path without `.reverse()`
    const reversedPath: string[] = [];
    let step: string | null = endId;
    while (step !== null) {
      reversedPath.push(step);
      step = previous.get(step) ?? null;
    }

    const path: string[] = new Array(reversedPath.length);
    for (let i = 0; i < reversedPath.length; i++) {
      path[i] = reversedPath[reversedPath.length - 1 - i];
    }

    return {
      result: { distance: finalDist, path, reachable: true },
      durationMs: performance.now() - start,
    };
  }
}

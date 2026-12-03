export interface ClaimQueueItem {
  id: string;
  foodItemId: string;
  recipientId: string;
  expiresAt: number; // epoch ms (lower = more urgent)
  claimedAt: number; // epoch ms (tie-breaker: earlier claim wins)
  portions: number;
}

export interface TimedResult<T> {
  result: T;
  durationMs: number;
}

/**
 * Min-Heap Priority Queue for food claim requests.
 * Ordered by nearest expiry timestamp (`expiresAt` ascending),
 * then by earliest claim timestamp (`claimedAt` ascending).
 *
 * Space Complexity: O(n)
 */
export class ClaimPriorityQueue {
  private heap: ClaimQueueItem[] = [];

  get size(): number {
    return this.heap.length;
  }

  private hasHigherPriority(a: ClaimQueueItem, b: ClaimQueueItem): boolean {
    if (a.expiresAt !== b.expiresAt) {
      return a.expiresAt < b.expiresAt;
    }
    return a.claimedAt < b.claimedAt;
  }

  private swap(i: number, j: number): void {
    const tmp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = tmp;
  }

  private bubbleUp(index: number): void {
    let idx = index;
    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      if (this.hasHigherPriority(this.heap[idx], this.heap[parent])) {
        this.swap(idx, parent);
        idx = parent;
      } else {
        break;
      }
    }
  }

  private sinkDown(index: number): void {
    let idx = index;
    const len = this.heap.length;
    while (true) {
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;
      let smallest = idx;

      if (left < len && this.hasHigherPriority(this.heap[left], this.heap[smallest])) {
        smallest = left;
      }
      if (right < len && this.hasHigherPriority(this.heap[right], this.heap[smallest])) {
        smallest = right;
      }
      if (smallest === idx) break;

      this.swap(idx, smallest);
      idx = smallest;
    }
  }

  /**
   * Time Complexity: O(log n)
   * Space Complexity: O(1) auxiliary
   */
  enqueue(item: ClaimQueueItem): TimedResult<number> {
    const start = performance.now();
    this.heap.push(item);
    this.bubbleUp(this.heap.length - 1);
    return { result: this.heap.length, durationMs: performance.now() - start };
  }

  /**
   * Time Complexity: O(log n)
   * Space Complexity: O(1) auxiliary
   */
  dequeue(): TimedResult<ClaimQueueItem | null> {
    const start = performance.now();
    if (this.heap.length === 0) {
      return { result: null, durationMs: performance.now() - start };
    }
    const top = this.heap[0];
    const last = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.sinkDown(0);
    }
    return { result: top, durationMs: performance.now() - start };
  }

  /**
   * Time Complexity: O(1)
   * Space Complexity: O(1)
   */
  peek(): TimedResult<ClaimQueueItem | null> {
    const start = performance.now();
    const top = this.heap.length > 0 ? this.heap[0] : null;
    return { result: top, durationMs: performance.now() - start };
  }

  /**
   * Returns a shallow copy of heap elements in heap-array order.
   * Time Complexity: O(n)
   * Space Complexity: O(n)
   */
  toArray(): TimedResult<ClaimQueueItem[]> {
    const start = performance.now();
    const copy: ClaimQueueItem[] = new Array(this.heap.length);
    for (let i = 0; i < this.heap.length; i++) {
      copy[i] = this.heap[i];
    }
    return { result: copy, durationMs: performance.now() - start };
  }
}

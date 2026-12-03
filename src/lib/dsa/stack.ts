export interface ActivityRecord {
  id: string;
  actionType: "CREATE_FOOD" | "CLAIM_FOOD" | "ADJUST_STOCK" | "CANCEL_CLAIM";
  targetId: string;
  previousPortions?: number;
  timestamp: number;
}

export interface TimedResult<T> {
  result: T;
  durationMs: number;
}

/**
 * LIFO Stack for activity history and Undo operations (claim cancellation / stock correction).
 *
 * Space Complexity: O(n)
 */
export class ActivityStack {
  private items: ActivityRecord[] = [];

  get size(): number {
    return this.items.length;
  }

  /**
   * Pushes an activity record onto the top of the stack.
   * Time Complexity: O(1) amortized
   * Space Complexity: O(1)
   */
  push(record: ActivityRecord): TimedResult<number> {
    const start = performance.now();
    this.items.push(record);
    return { result: this.items.length, durationMs: performance.now() - start };
  }

  /**
   * Pops the most recent activity record for Undo.
   * Time Complexity: O(1)
   * Space Complexity: O(1)
   */
  pop(): TimedResult<ActivityRecord | null> {
    const start = performance.now();
    if (this.items.length === 0) {
      return { result: null, durationMs: performance.now() - start };
    }
    const popped = this.items.pop()!;
    return { result: popped, durationMs: performance.now() - start };
  }

  /**
   * Returns the top activity record without removing it.
   * Time Complexity: O(1)
   * Space Complexity: O(1)
   */
  peek(): TimedResult<ActivityRecord | null> {
    const start = performance.now();
    const top = this.items.length > 0 ? this.items[this.items.length - 1] : null;
    return { result: top, durationMs: performance.now() - start };
  }

  /**
   * Returns stack contents ordered from top (most recent) to bottom.
   * Time Complexity: O(n)
   * Space Complexity: O(n)
   */
  toArray(): TimedResult<ActivityRecord[]> {
    const start = performance.now();
    const out: ActivityRecord[] = new Array(this.items.length);
    for (let i = 0; i < this.items.length; i++) {
      out[i] = this.items[this.items.length - 1 - i];
    }
    return { result: out, durationMs: performance.now() - start };
  }
}

export interface FoodCartItem {
  id: string;
  title: string;
  category: string;
  portions: number;
  expiresAt: number;
}

export interface ListNode<T> {
  value: T;
  prev: ListNode<T> | null;
  next: ListNode<T> | null;
}

export interface TimedResult<T> {
  result: T;
  durationMs: number;
}

/**
 * Doubly Linked List for managing active food packages / distribution cart.
 * Supports O(1) tail insertion and O(n) search/deletion by item id.
 *
 * Space Complexity: O(n)
 */
export class FoodLinkedList {
  private head: ListNode<FoodCartItem> | null = null;
  private tail: ListNode<FoodCartItem> | null = null;
  private count = 0;

  get size(): number {
    return this.count;
  }

  /**
   * Appends a food item to the tail of the list.
   * Time Complexity: O(1)
   * Space Complexity: O(1)
   */
  insert(item: FoodCartItem): TimedResult<number> {
    const start = performance.now();
    const node: ListNode<FoodCartItem> = { value: item, prev: this.tail, next: null };
    if (!this.head) {
      this.head = node;
      this.tail = node;
    } else {
      this.tail!.next = node;
      this.tail = node;
    }
    this.count++;
    return { result: this.count, durationMs: performance.now() - start };
  }

  /**
   * Deletes the first node matching `id`.
   * Time Complexity: O(n)
   * Space Complexity: O(1)
   */
  delete(id: string): TimedResult<boolean> {
    const start = performance.now();
    let curr = this.head;
    while (curr) {
      if (curr.value.id === id) {
        if (curr.prev) {
          curr.prev.next = curr.next;
        } else {
          this.head = curr.next;
        }
        if (curr.next) {
          curr.next.prev = curr.prev;
        } else {
          this.tail = curr.prev;
        }
        this.count--;
        return { result: true, durationMs: performance.now() - start };
      }
      curr = curr.next;
    }
    return { result: false, durationMs: performance.now() - start };
  }

  /**
   * Finds a food item by `id`.
   * Time Complexity: O(n)
   * Space Complexity: O(1)
   */
  find(id: string): TimedResult<FoodCartItem | null> {
    const start = performance.now();
    let curr = this.head;
    while (curr) {
      if (curr.value.id === id) {
        return { result: curr.value, durationMs: performance.now() - start };
      }
      curr = curr.next;
    }
    return { result: null, durationMs: performance.now() - start };
  }

  /**
   * Traverses the list from head to tail.
   * Time Complexity: O(n)
   * Space Complexity: O(n)
   */
  traverse(): TimedResult<FoodCartItem[]> {
    const start = performance.now();
    const items: FoodCartItem[] = [];
    let curr = this.head;
    while (curr) {
      items.push(curr.value);
      curr = curr.next;
    }
    return { result: items, durationMs: performance.now() - start };
  }
}

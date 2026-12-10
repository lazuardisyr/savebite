'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ClaimPriorityQueue, ClaimQueueItem } from '@/lib/dsa/priority-queue';
import { BigOCard } from './BigOCard';

function initialItems(now: number): ClaimQueueItem[] {
  return [
    { id: 'c1', foodItemId: 'Artisan Bread Box (12)', recipientId: 'r1', expiresAt: now + 2 * 3600000, claimedAt: now - 5000, portions: 12 },
    { id: 'c2', foodItemId: 'Chicken Bento (25)', recipientId: 'r2', expiresAt: now + 1 * 3600000, claimedAt: now - 3000, portions: 25 },
    { id: 'c3', foodItemId: 'Fresh Salad (18)', recipientId: 'r1', expiresAt: now + 4 * 3600000, claimedAt: now - 1000, portions: 18 },
  ];
}

// Module scope keeps the value stable for SSR/prerender; render must not read Date.now().
const INITIAL_NOW = Date.now();
const INITIAL_ITEMS = initialItems(INITIAL_NOW);

export function PriorityQueueVisualizer() {
  const [items, setItems] = useState<ClaimQueueItem[]>(INITIAL_ITEMS);
  const [nowMs, setNowMs] = useState(INITIAL_NOW);
  const [title, setTitle] = useState('Bento Box (10)');
  const [hours, setHours] = useState(1.5);
  const [lastOp, setLastOp] = useState<string>('Initialized Min-Heap with 3 claims');

  const buildHeap = (list: ClaimQueueItem[]) => {
    const pq = new ClaimPriorityQueue();
    for (const item of list) pq.enqueue(item);
    return pq;
  };

  const pq = buildHeap(items);
  const heapNodes = pq.toArray().result;

  const handleEnqueue = () => {
    if (!title.trim()) return;
    const now = Date.now();
    setNowMs(now);
    const newItem: ClaimQueueItem = {
      id: `c_${now}`,
      foodItemId: title.trim(),
      recipientId: 'r_demo',
      expiresAt: now + Math.max(0.2, hours) * 3600000,
      claimedAt: now,
      portions: 10,
    };
    const nextPq = buildHeap(items);
    const res = nextPq.enqueue(newItem);
    setItems(nextPq.toArray().result);
    setLastOp(`Enqueued "${newItem.foodItemId}" (${hours}h) in ${res.durationMs.toFixed(4)} ms`);
  };

  const handleDequeue = () => {
    const nextPq = buildHeap(items);
    const res = nextPq.dequeue();
    setItems(nextPq.toArray().result);
    if (res.result) {
      setLastOp(`Dequeued "${res.result.foodItemId}" (nearest expiry) in ${res.durationMs.toFixed(4)} ms`);
    } else {
      setLastOp('Queue is empty.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs font-medium text-foreground/70 mb-1">Food Package</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-md border border-stone bg-background px-3 py-1.5 text-sm text-foreground"
          />
        </div>
        <div className="w-32">
          <label className="block text-xs font-medium text-foreground/70 mb-1">Expires In (hrs)</label>
          <input
            type="number"
            step="0.5"
            min="0.5"
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
            className="w-full rounded-md border border-stone bg-background px-3 py-1.5 text-sm text-foreground"
          />
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleEnqueue}
          className="rounded-md bg-terracotta px-3.5 py-1.5 text-sm font-medium text-white hover:opacity-90"
        >
          Enqueue
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleDequeue}
          className="rounded-md border border-stone bg-surface px-3.5 py-1.5 text-sm font-medium text-foreground hover:bg-background"
        >
          Dequeue Min
        </motion.button>
      </div>

      <div className="rounded-md border border-stone bg-background px-3 py-2 font-mono text-xs text-foreground/80">
        {lastOp}
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-foreground/60">
          Min-Heap Array Representation (Index 0 = Highest Priority / Nearest Expiry)
        </div>
        {heapNodes.length === 0 ? (
          <p className="text-sm text-foreground/60 italic">Heap is empty.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {heapNodes.map((node, idx) => {
                const hrsLeft = Math.max(0, (node.expiresAt - nowMs) / 3600000).toFixed(1);
                return (
                  <motion.div
                    layout
                    key={node.id}
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`rounded-md border p-3 ${
                      idx === 0 ? 'border-terracotta bg-terracotta/5' : 'border-stone bg-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="font-bold text-terracotta">[{idx}] {idx === 0 ? 'ROOT (MIN)' : ''}</span>
                      <span className="text-ochre font-semibold">{hrsLeft}h left</span>
                    </div>
                    <div className="mt-1 text-sm font-medium text-foreground">{node.foodItemId} ({node.portions}p)</div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      <BigOCard
        moduleName="Min-Heap Priority Queue"
        timeComplexity="O(log n) enqueue/dequeue, O(1) peek"
        spaceComplexity="O(n)"
        rationale="Surplus food spoils quickly. A binary Min-Heap guarantees the package with the nearest expiration timestamp is always at index 0 for O(1) inspection and O(log n) dispatch without re-sorting the entire array."
      />
    </div>
  );
}

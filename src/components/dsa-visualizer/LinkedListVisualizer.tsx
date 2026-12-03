'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FoodLinkedList, FoodCartItem } from '@/lib/dsa/linked-list';
import { BigOCard } from './BigOCard';

const INITIAL_NODES: FoodCartItem[] = [
  { id: 'n1', title: 'Artisan Bread', category: 'Bakery', portions: 12, expiresAt: Date.now() + 3600000 },
  { id: 'n2', title: 'Chicken Bento', category: 'Cooked Meals', portions: 20, expiresAt: Date.now() + 7200000 },
  { id: 'n3', title: 'Fresh Salad', category: 'Produce', portions: 8, expiresAt: Date.now() + 5400000 },
];

export function LinkedListVisualizer() {
  const [nodes, setNodes] = useState<FoodCartItem[]>(INITIAL_NODES);
  const [title, setTitle] = useState('Pastry Box');
  const [portions, setPortions] = useState(10);
  const [lastOp, setLastOp] = useState('Initialized Doubly Linked List with 3 nodes');

  const buildList = (items: FoodCartItem[]) => {
    const dll = new FoodLinkedList();
    for (const item of items) dll.insert(item);
    return dll;
  };

  const handleAppend = () => {
    if (!title.trim()) return;
    const item: FoodCartItem = {
      id: `n_${Date.now()}`,
      title: title.trim(),
      category: 'Bakery',
      portions,
      expiresAt: Date.now() + 3600000,
    };
    const dll = buildList(nodes);
    const res = dll.insert(item);
    setNodes(dll.traverse().result);
    setLastOp(`Inserted "${item.title}" at tail in ${res.durationMs.toFixed(4)} ms`);
  };

  const handlePrepend = () => {
    if (!title.trim()) return;
    const item: FoodCartItem = {
      id: `n_${Date.now()}`,
      title: title.trim(),
      category: 'Bakery',
      portions,
      expiresAt: Date.now() + 3600000,
    };
    const dll = buildList([item, ...nodes]);
    setNodes(dll.traverse().result);
    setLastOp(`Prepended "${item.title}" at head`);
  };

  const handleRemove = (id: string) => {
    const dll = buildList(nodes);
    const res = dll.delete(id);
    setNodes(dll.traverse().result);
    setLastOp(`Deleted node ${id} in ${res.durationMs.toFixed(4)} ms`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs font-medium text-foreground/70 mb-1">Node Label</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-md border border-stone bg-background px-3 py-1.5 text-sm text-foreground"
          />
        </div>
        <div className="w-28">
          <label className="block text-xs font-medium text-foreground/70 mb-1">Portions</label>
          <input
            type="number"
            min="1"
            value={portions}
            onChange={(e) => setPortions(Number(e.target.value))}
            className="w-full rounded-md border border-stone bg-background px-3 py-1.5 text-sm text-foreground"
          />
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={handlePrepend}
          className="rounded-md border border-stone bg-surface px-3.5 py-1.5 text-sm font-medium text-foreground hover:bg-background"
        >
          Prepend (Head)
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleAppend}
          className="rounded-md bg-terracotta px-3.5 py-1.5 text-sm font-medium text-white hover:opacity-90"
        >
          Append (Tail)
        </motion.button>
      </div>

      <div className="rounded-md border border-stone bg-background px-3 py-2 font-mono text-xs text-foreground/80">
        {lastOp}
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex items-center gap-2 min-w-max">
          <span className="rounded bg-foreground/10 px-2 py-1 font-mono text-xs text-foreground/70">HEAD</span>
          <AnimatePresence mode="popLayout">
            {nodes.map((node, i) => (
              <motion.div
                layout
                key={node.id}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="flex items-center gap-2"
              >
                <div className="rounded-md border border-stone bg-surface p-3 min-w-[160px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-terracotta font-semibold">Node #{i}</span>
                    <button
                      onClick={() => handleRemove(node.id)}
                      className="font-mono text-[11px] text-foreground/50 hover:text-terracotta"
                    >
                      [remove]
                    </button>
                  </div>
                  <div className="mt-1 text-sm font-medium text-foreground">{node.title}</div>
                  <div className="text-xs text-foreground/60">{node.portions} portions</div>
                </div>
                {i < nodes.length - 1 && (
                  <span className="font-mono text-xs font-bold text-ochre">&lt;-&gt;</span>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          <span className="rounded bg-foreground/10 px-2 py-1 font-mono text-xs text-foreground/70">TAIL</span>
        </div>
      </div>

      <BigOCard
        moduleName="Doubly Linked List"
        timeComplexity="O(1) head/tail insert, O(n) search/delete by ID"
        spaceComplexity="O(n)"
        rationale="Active food inventory and recipient distribution carts experience frequent insertions and removals. Bidirectional prev/next pointers allow O(1) head/tail updates without shifting contiguous memory."
      />
    </div>
  );
}

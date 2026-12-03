'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ActivityStack, ActivityRecord } from '@/lib/dsa/stack';
import { BigOCard } from './BigOCard';

const INITIAL_STACK: ActivityRecord[] = [
  { id: 's1', actionType: 'CREATE_FOOD', targetId: 'Sourdough (12 portions)', timestamp: Date.now() - 10000 },
  { id: 's2', actionType: 'CLAIM_FOOD', targetId: 'Nasi Kotak (5 portions)', timestamp: Date.now() - 5000 },
];

export function StackVisualizer() {
  const [actions, setActions] = useState<ActivityRecord[]>(INITIAL_STACK);
  const [desc, setDesc] = useState('Published Croissants (8 portions)');
  const [lastOp, setLastOp] = useState('Initialized LIFO Activity Stack with 2 actions');

  const buildStack = (list: ActivityRecord[]) => {
    const stack = new ActivityStack();
    for (const a of list) stack.push(a);
    return stack;
  };

  const handlePush = () => {
    if (!desc.trim()) return;
    const stack = buildStack(actions);
    const action: ActivityRecord = {
      id: `s_${Date.now()}`,
      actionType: 'CREATE_FOOD',
      targetId: desc.trim(),
      timestamp: Date.now(),
    };
    const res = stack.push(action);
    setActions(stack.toArray().result);
    setLastOp(`Pushed "${desc.trim()}" in ${res.durationMs.toFixed(4)} ms`);
  };

  const handlePop = () => {
    const stack = buildStack(actions);
    const res = stack.pop();
    setActions(stack.toArray().result);
    if (res.result) {
      setLastOp(`Popped (Undo): "${res.result.targetId}" in ${res.durationMs.toFixed(4)} ms`);
    } else {
      setLastOp('Stack is empty.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[220px]">
          <label className="block text-xs font-medium text-foreground/70 mb-1">Action Description</label>
          <input
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="w-full rounded-md border border-stone bg-background px-3 py-1.5 text-sm text-foreground"
          />
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={handlePush}
          className="rounded-md bg-terracotta px-3.5 py-1.5 text-sm font-medium text-white hover:opacity-90"
        >
          Push Action
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={handlePop}
          className="rounded-md border border-stone bg-surface px-3.5 py-1.5 text-sm font-medium text-foreground hover:bg-background"
        >
          Pop (Undo)
        </motion.button>
      </div>

      <div className="rounded-md border border-stone bg-background px-3 py-2 font-mono text-xs text-foreground/80">
        {lastOp}
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-foreground/60">
          LIFO Stack (Top = Most Recent Action)
        </div>
        {actions.length === 0 ? (
          <p className="text-sm text-foreground/60 italic">Stack is empty.</p>
        ) : (
          <div className="flex flex-col-reverse gap-2">
            <AnimatePresence mode="popLayout">
              {actions.map((act, idx) => {
                const isTop = idx === actions.length - 1;
                return (
                  <motion.div
                    layout
                    key={act.id}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`flex items-center justify-between rounded-md border p-3 ${
                      isTop ? 'border-terracotta bg-terracotta/5' : 'border-stone bg-surface'
                    }`}
                  >
                    <div>
                      <span className="font-mono text-xs font-semibold text-terracotta">
                        {isTop ? 'TOP -> ' : `[${idx}] `}
                      </span>
                      <span className="text-sm font-medium text-foreground">{act.targetId}</span>
                    </div>
                    <span className="font-mono text-xs text-foreground/50">{act.actionType}</span>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      <BigOCard
        moduleName="LIFO Stack"
        timeComplexity="O(1) push, O(1) pop, O(1) peek"
        spaceComplexity="O(n)"
        rationale="Donors and admins need instant Undo for accidental stock publications or claim cancellations. LIFO ordering ensures the most recent state mutation is always reverted first in constant time."
      />
    </div>
  );
}

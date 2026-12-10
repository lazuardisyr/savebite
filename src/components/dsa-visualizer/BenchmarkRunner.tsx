'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { ClaimPriorityQueue } from '@/lib/dsa/priority-queue';
import { FoodLinkedList, FoodCartItem } from '@/lib/dsa/linked-list';
import { ActivityStack } from '@/lib/dsa/stack';
import { DistributionTree } from '@/lib/dsa/tree';
import { countTotalPortionsRecursive, searchCategoryRecursive } from '@/lib/dsa/recursion';
import { DistributionGraph } from '@/lib/dsa/graph-dijkstra';

export interface BenchmarkRow {
  datasetSize: number;
  priorityQueueMs: number;
  linkedListMs: number;
  stackMs: number;
  treeMs: number;
  recursionMs: number;
  graphDijkstraMs: number;
  timestamp: string;
}

function runSingleBenchmark(n: number): BenchmarkRow {
  // 1. Priority Queue: N enqueues + N/2 dequeues
  const pq = new ClaimPriorityQueue();
  const t0 = performance.now();
  for (let i = 0; i < n; i++) {
    pq.enqueue({
      id: `c_${i}`,
      foodItemId: `f_${i}`,
      recipientId: `r_${i % 10}`,
      expiresAt: Date.now() + ((n - i) % 100) * 60000,
      claimedAt: Date.now() + i,
      portions: 5,
    });
  }
  for (let i = 0; i < Math.floor(n / 2); i++) {
    pq.dequeue();
  }
  const priorityQueueMs = Number((performance.now() - t0).toFixed(4));

  // 2. Doubly Linked List: N inserts + N/4 deletes
  const dll = new FoodLinkedList();
  const t1 = performance.now();
  for (let i = 0; i < n; i++) {
    dll.insert({
      id: `n_${i}`,
      title: `Item ${i}`,
      category: 'Bakery',
      portions: 5,
      expiresAt: Date.now() + 3600000,
    } as FoodCartItem);
  }
  for (let i = 0; i < Math.floor(n / 4); i++) {
    dll.delete(`n_${i}`);
  }
  const linkedListMs = Number((performance.now() - t1).toFixed(4));

  // 3. Stack: N pushes + N/2 pops
  const stack = new ActivityStack();
  const t2 = performance.now();
  for (let i = 0; i < n; i++) {
    stack.push({
      id: `s_${i}`,
      actionType: 'CREATE_FOOD',
      targetId: `f_${i}`,
      timestamp: Date.now(),
    });
  }
  for (let i = 0; i < Math.floor(n / 2); i++) {
    stack.pop();
  }
  const stackMs = Number((performance.now() - t2).toFixed(4));

  // 4. Tree: N node insertions
  const tree = new DistributionTree();
  tree.insertNode('root', { id: 'city-sby', name: 'Surabaya', level: 'CITY', portions: 0 });
  const t3 = performance.now();
  for (let i = 0; i < n; i++) {
    tree.insertNode('city-sby', {
      id: `cat_${i}`,
      name: i % 2 === 0 ? 'Bakery' : 'Cooked Meals',
      level: 'CATEGORY',
      portions: (i % 10) + 1,
    });
  }
  const treeMs = Number((performance.now() - t3).toFixed(4));

  // 5. Recursion: full tree portion aggregation + category search
  const t4 = performance.now();
  countTotalPortionsRecursive(tree.root);
  searchCategoryRecursive(tree.root, 'Bakery');
  const recursionMs = Number((performance.now() - t4).toFixed(4));

  // 6. Graph + Dijkstra: N nodes chain/mesh + shortest path
  const graph = new DistributionGraph();
  for (let i = 0; i < n; i++) {
    graph.addVertex(`g_${i}`);
  }
  for (let i = 0; i < n - 1; i++) {
    graph.addEdge(`g_${i}`, `g_${i + 1}`, (i % 5) + 1);
    if (i + 3 < n) {
      graph.addEdge(`g_${i}`, `g_${i + 3}`, (i % 7) + 2);
    }
  }
  const t5 = performance.now();
  graph.dijkstra('g_0', `g_${n - 1}`);
  const graphDijkstraMs = Number((performance.now() - t5).toFixed(4));

  return {
    datasetSize: n,
    priorityQueueMs,
    linkedListMs,
    stackMs,
    treeMs,
    recursionMs,
    graphDijkstraMs,
    timestamp: new Date().toISOString(),
  };
}

export function BenchmarkRunner() {
  const [results, setResults] = useState<BenchmarkRow[]>([]);

  const handleRunSize = (n: number) => {
    const row = runSingleBenchmark(n);
    setResults((prev) => [...prev.filter((r) => r.datasetSize !== n), row].sort((a, b) => a.datasetSize - b.datasetSize));
  };

  const handleRunAll = () => {
    const rows = [50, 200, 1000].map((n) => runSingleBenchmark(n));
    setResults(rows);
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    // keep the object URL alive until the browser has started the download
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleExportCSV = () => {
    if (results.length === 0) return;
    const header = 'datasetSize,priorityQueueMs,linkedListMs,stackMs,treeMs,recursionMs,graphDijkstraMs,timestamp';
    const lines = results.map(
      (r) =>
        `${r.datasetSize},${r.priorityQueueMs},${r.linkedListMs},${r.stackMs},${r.treeMs},${r.recursionMs},${r.graphDijkstraMs},${r.timestamp}`
    );
    downloadFile([header, ...lines].join('\n'), 'savebite-dsa-benchmark.csv', 'text/csv;charset=utf-8;');
  };

  const handleExportJSON = () => {
    if (results.length === 0) return;
    downloadFile(JSON.stringify(results, null, 2), 'savebite-dsa-benchmark.json', 'application/json');
  };

  const maxMs = Math.max(
    0.01,
    ...results.flatMap((r) => [
      r.priorityQueueMs,
      r.linkedListMs,
      r.stackMs,
      r.treeMs,
      r.recursionMs,
      r.graphDijkstraMs,
    ])
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleRunAll}
            className="rounded-md bg-terracotta px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Run All Benchmarks (N = 50, 200, 1000)
          </motion.button>
          {[50, 200, 1000].map((n) => (
            <button
              key={n}
              onClick={() => handleRunSize(n)}
              className="rounded-md border border-stone bg-surface px-3 py-2 text-xs font-mono font-medium text-foreground hover:bg-background"
            >
              Run N={n}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            disabled={results.length === 0}
            className="rounded-md border border-stone bg-surface px-3 py-2 text-xs font-semibold text-foreground hover:bg-background disabled:opacity-40"
          >
            Export CSV
          </button>
          <button
            onClick={handleExportJSON}
            disabled={results.length === 0}
            className="rounded-md border border-stone bg-surface px-3 py-2 text-xs font-semibold text-foreground hover:bg-background disabled:opacity-40"
          >
            Export JSON
          </button>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="rounded-lg border border-dashed border-stone bg-background p-8 text-center text-sm text-foreground/60">
          Click &quot;Run All Benchmarks&quot; to measure real <code className="font-mono">performance.now()</code> execution times across all 6 DSA modules.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-stone bg-surface">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-stone bg-background font-mono uppercase text-foreground/70">
                <tr>
                  <th className="px-4 py-3">Dataset (N)</th>
                  <th className="px-4 py-3">Priority Queue (ms)</th>
                  <th className="px-4 py-3">Linked List (ms)</th>
                  <th className="px-4 py-3">Stack (ms)</th>
                  <th className="px-4 py-3">Tree (ms)</th>
                  <th className="px-4 py-3">Recursion (ms)</th>
                  <th className="px-4 py-3">Graph Dijkstra (ms)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone font-mono">
                {results.map((r) => (
                  <tr key={r.datasetSize} className="hover:bg-background/60">
                    <td className="px-4 py-3 font-bold text-terracotta">N = {r.datasetSize}</td>
                    <td className="px-4 py-3">{r.priorityQueueMs.toFixed(4)}</td>
                    <td className="px-4 py-3">{r.linkedListMs.toFixed(4)}</td>
                    <td className="px-4 py-3">{r.stackMs.toFixed(4)}</td>
                    <td className="px-4 py-3">{r.treeMs.toFixed(4)}</td>
                    <td className="px-4 py-3">{r.recursionMs.toFixed(4)}</td>
                    <td className="px-4 py-3">{r.graphDijkstraMs.toFixed(4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-4 rounded-lg border border-stone bg-surface p-5">
            <h3 className="font-serif text-base font-bold text-foreground">
              Empirical Execution Time Comparison (ms)
            </h3>
            <motion.div
              className="space-y-4"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.07 } },
              }}
            >
              {results.map((r) => {
                const bars = [
                  { label: 'Priority Queue', val: r.priorityQueueMs, color: 'bg-terracotta' },
                  { label: 'Linked List', val: r.linkedListMs, color: 'bg-ochre' },
                  { label: 'Stack', val: r.stackMs, color: 'bg-foreground/70' },
                  { label: 'Tree', val: r.treeMs, color: 'bg-terracotta/70' },
                  { label: 'Recursion', val: r.recursionMs, color: 'bg-ochre/70' },
                  { label: 'Graph Dijkstra', val: r.graphDijkstraMs, color: 'bg-foreground' },
                ];
                return (
                  <motion.div
                    key={r.datasetSize}
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                      },
                    }}
                    className="space-y-1.5"
                  >
                    <div className="font-mono text-xs font-bold text-foreground">Dataset N = {r.datasetSize}</div>
                    <div className="space-y-1">
                      {bars.map((b) => (
                        <div key={b.label} className="flex items-center gap-3 text-xs">
                          <span className="w-28 shrink-0 text-foreground/75">{b.label}</span>
                          <div className="flex-1 h-3 rounded bg-background overflow-hidden border border-stone/60">
                            <div
                              className={`h-full ${b.color}`}
                              style={{ width: `${Math.max(2, (b.val / maxMs) * 100)}%` }}
                            />
                          </div>
                          <span className="w-20 text-right font-mono text-[11px] text-foreground/80">
                            {b.val.toFixed(4)} ms
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}

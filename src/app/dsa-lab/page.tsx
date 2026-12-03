'use client';

import { useState } from 'react';
import { useI18n } from '@/lib/i18n/context';
import { StatCard } from '@/components/ui/StatCard';
import { PriorityQueueVisualizer } from '@/components/dsa-visualizer/PriorityQueueVisualizer';
import { LinkedListVisualizer } from '@/components/dsa-visualizer/LinkedListVisualizer';
import { StackVisualizer } from '@/components/dsa-visualizer/StackVisualizer';
import { TreeAndRecursionVisualizer } from '@/components/dsa-visualizer/TreeAndRecursionVisualizer';
import { GraphDijkstraVisualizer } from '@/components/dsa-visualizer/GraphDijkstraVisualizer';
import { BenchmarkRunner } from '@/components/dsa-visualizer/BenchmarkRunner';

type TabId = 'pq' | 'dll' | 'stack' | 'tree' | 'graph' | 'benchmark';

const TABS: { id: TabId; label: string }[] = [
  { id: 'pq', label: '1. Priority Queue' },
  { id: 'dll', label: '2. Doubly Linked List' },
  { id: 'stack', label: '3. LIFO Stack' },
  { id: 'tree', label: '4 & 5. Tree + Recursion' },
  { id: 'graph', label: '6. Graph + Dijkstra' },
  { id: 'benchmark', label: 'Benchmark & Export' },
];

export default function DsaLabPage() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<TabId>('pq');

  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-6 px-5 py-8 sm:px-8">
      <header className="border-b border-stone pb-5">
        <p className="font-mono text-xs font-semibold tracking-wider text-terracotta">
          SaveBite Academic &amp; Engineering Lab
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-foreground">
          DSA Lab Visualizer &amp; Benchmark
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-foreground/75">
          Interactive visualization of all 6 explicit TypeScript Data Structures & Algorithms in{' '}
          <code className="rounded border border-stone bg-surface px-1.5 py-0.5 font-mono text-xs">src/lib/dsa/</code>,
          complete with Big-O complexity analysis and empirical load-test benchmarking for Sinta journal publication.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={t.stats.modules} value="6" detail={t.stats.pure} accent />
        <StatCard label={t.stats.fastestBound} value="O((V+E) log V)" detail="Graph Dijkstra" />
        <StatCard label={t.stats.loadTiers} value="3" detail={t.stats.simulatorTiers} />
        <StatCard label={t.stats.exportFormats} value="2" detail={t.stats.exports} />
      </div>

      <nav className="flex flex-wrap gap-2 border-b border-stone pb-3">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-terracotta text-white'
                  : 'border border-stone bg-surface text-foreground/80 hover:bg-background'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      <section className="rounded-xl border border-stone bg-surface p-5 shadow-[0_4px_20px_-4px_rgba(35,31,32,0.07)] transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-6px_rgba(35,31,32,0.12)] sm:p-6">
        {activeTab === 'pq' && <PriorityQueueVisualizer />}
        {activeTab === 'dll' && <LinkedListVisualizer />}
        {activeTab === 'stack' && <StackVisualizer />}
        {activeTab === 'tree' && <TreeAndRecursionVisualizer />}
        {activeTab === 'graph' && <GraphDijkstraVisualizer />}
        {activeTab === 'benchmark' && <BenchmarkRunner />}
      </section>
    </main>
  );
}

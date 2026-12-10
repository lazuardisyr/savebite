'use client';

import { useState } from 'react';
import { DistributionTree, HierarchyNode } from '@/lib/dsa/tree';
import { countTotalPortionsRecursive, searchCategoryRecursive } from '@/lib/dsa/recursion';
import { BigOCard } from './BigOCard';

function buildSampleTree() {
  const tree = new DistributionTree();
  tree.insertNode('root', { id: 'city-sby', name: 'Surabaya', level: 'CITY', portions: 0 });
  tree.insertNode('city-sby', { id: 'dist-gub', name: 'Gubeng', level: 'DISTRICT', portions: 0 });
  tree.insertNode('dist-gub', { id: 'sub-air', name: 'Airlangga', level: 'SUBDISTRICT', portions: 0 });
  tree.insertNode('sub-air', { id: 'cat-bak', name: 'Bakery', level: 'CATEGORY', portions: 24 });
  tree.insertNode('dist-gub', { id: 'sub-ker', name: 'Kertajaya', level: 'SUBDISTRICT', portions: 0 });
  tree.insertNode('sub-ker', { id: 'cat-cok', name: 'Cooked Meals', level: 'CATEGORY', portions: 40 });
  tree.insertNode('city-sby', { id: 'dist-won', name: 'Wonokromo', level: 'DISTRICT', portions: 0 });
  tree.insertNode('dist-won', { id: 'sub-dar', name: 'Darmo', level: 'SUBDISTRICT', portions: 0 });
  tree.insertNode('sub-dar', { id: 'cat-bak2', name: 'Bakery', level: 'CATEGORY', portions: 15 });
  return tree;
}

export function TreeAndRecursionVisualizer() {
  const [tree] = useState<DistributionTree>(() => buildSampleTree());
  const [searchCat, setSearchCat] = useState('Bakery');
  const [tick, setTick] = useState(0);

  const totalRes = countTotalPortionsRecursive(tree.root);
  const searchRes = searchCategoryRecursive(tree.root, searchCat);

  const handleAddSample = () => {
    const id = `cat-new-${tick}`;
    tree.insertNode('sub-air', { id, name: 'Bakery', level: 'CATEGORY', portions: 12 });
    setTick((t) => t + 1);
  };

  const renderNode = (node: HierarchyNode, depth: number) => (
    <div key={`${node.id}-${tick}`} style={{ marginLeft: depth * 18 }} className="mt-1.5">
      <div className="flex items-center justify-between rounded border border-stone bg-surface px-3 py-1.5 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase text-terracotta font-semibold">{node.level}</span>
          <span className="font-medium text-foreground">{node.name}</span>
        </div>
        <span className="font-mono text-foreground/70">{node.portions} portions</span>
      </div>
      {node.children.map((child) => renderNode(child, depth + 1))}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-end gap-2">
          <div>
            <label className="block text-xs font-medium text-foreground/70 mb-1">Recursive Category Search</label>
            <input
              value={searchCat}
              onChange={(e) => setSearchCat(e.target.value)}
              className="rounded-md border border-stone bg-background px-3 py-1.5 text-sm text-foreground"
            />
          </div>
          <button
            onClick={handleAddSample}
            className="rounded-md border border-stone bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-background"
          >
            + Insert Airlangga / Bakery (12)
          </button>
        </div>

        <div className="flex flex-wrap gap-3 font-mono text-xs">
          <div className="rounded-md border border-stone bg-background px-3 py-1.5">
            Recursive Total: <strong className="text-terracotta">{totalRes.result}</strong> portions ({totalRes.durationMs.toFixed(4)} ms)
          </div>
          <div className="rounded-md border border-stone bg-background px-3 py-1.5">
            Matched &quot;{searchCat}&quot;: <strong className="text-ochre">{searchRes.result.length}</strong> nodes ({searchRes.durationMs.toFixed(4)} ms)
          </div>
        </div>
      </div>

      <div className="rounded-md border border-stone bg-background p-3 max-h-72 overflow-y-auto">
        {renderNode(tree.root, 0)}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <BigOCard
          moduleName="N-ary Distribution Tree"
          timeComplexity="O(V) traversal, O(h) path insert"
          spaceComplexity="O(V)"
          rationale="Food distribution follows a strict 4-level geographic & category hierarchy (City -> District -> Subdistrict -> Category). An N-ary tree models arbitrary branches cleanly."
        />
        <BigOCard
          moduleName="Recursive Traversal"
          timeComplexity="O(V) visit every node"
          spaceComplexity="O(h) call stack depth"
          rationale="Aggregating total available portions across districts and searching multi-level categories is naturally expressed via depth-first recursion without flattening."
        />
      </div>
    </div>
  );
}

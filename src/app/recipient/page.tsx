'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useI18n } from '@/lib/i18n/context';
import { StatCard } from '@/components/ui/StatCard';
import { foodImageFor, onFoodImageError } from '@/lib/food-images';

interface TreeNodeDTO {
  id: string;
  name: string;
  level: string;
  portions: number;
  foodItemIds: string[];
  children: TreeNodeDTO[];
}

interface FoodItemDTO {
  id: string;
  title: string;
  category: string;
  imageUrl?: string | null;
  portions: number;
  expiresAt: string;
  status: string;
  locationNode?: { name: string; city: string; district: string; subdistrict: string };
}

function sumBranchPortions(node: TreeNodeDTO): number {
  let total = node.portions;
  for (const child of node.children) {
    total += sumBranchPortions(child);
  }
  return total;
}

function TreeBranch({
  node,
  depth = 0,
  selectedId,
  onSelect,
}: {
  node: TreeNodeDTO;
  depth?: number;
  selectedId: string | null;
  onSelect: (node: TreeNodeDTO) => void;
}) {
  const total = sumBranchPortions(node);
  const selected = selectedId === node.id;
  return (
    <div className={depth > 0 ? 'ml-4 border-l border-stone pl-3' : ''}>
      <button
        type="button"
        onClick={() => onSelect(node)}
        aria-pressed={selected}
        className={`flex w-full items-center justify-between gap-2 rounded px-1.5 py-1 text-left text-xs transition-colors ${
          selected ? 'bg-terracotta/10 text-terracotta' : 'hover:bg-background'
        }`}
      >
        <span className="font-medium text-foreground">
          <span className="mr-1.5 font-mono text-[10px] uppercase text-foreground/50">
            {node.level}
          </span>
          {node.name}
        </span>
        <span className="rounded bg-background px-1.5 py-0.5 font-mono text-[11px] font-semibold text-terracotta">
          {total}
        </span>
      </button>
      {node.children.map((child) => (
        <TreeBranch
          key={child.id}
          node={child}
          depth={depth + 1}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

export default function RecipientPage() {
  const { t, locale } = useI18n();
  const dateLocale = locale === 'id' ? 'id-ID' : 'en-US';
  const [tree, setTree] = useState<TreeNodeDTO | null>(null);
  const [totalPortions, setTotalPortions] = useState(0);
  const [recursionMs, setRecursionMs] = useState<number | null>(null);
  const [items, setItems] = useState<FoodItemDTO[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [nodeFilter, setNodeFilter] = useState<TreeNodeDTO | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[] | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async (category: string, nodeId: string) => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (nodeId) params.set('node', nodeId);
    const url = params.size > 0 ? `/api/food?${params.toString()}` : '/api/food';
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      setTree(data.tree ?? null);
      setTotalPortions(data.treeMetrics?.totalAvailablePortions ?? 0);
      setRecursionMs(data.treeMetrics?.recursionExecMs ?? null);
      setItems(data.items ?? []);
      setMatchedIds(data.treeMetrics?.matchedIds ?? null);
    }
  }, []);

  const activeNodeId = nodeFilter?.id ?? '';

  useEffect(() => {
    loadData(categoryFilter, activeNodeId);
  }, [categoryFilter, activeNodeId, loadData]);

  const handleCategoryChange = (value: string) => {
    setCategoryFilter(value);
    setNodeFilter(null);
    setMessage('');
  };

  const handleNodeSelect = (node: TreeNodeDTO) => {
    setNodeFilter((current) => (current?.id === node.id ? null : node));
    setCategoryFilter('');
    setMessage('');
  };

  const handleClaim = async (item: FoodItemDTO) => {
    setMessage('');
    setLoading(true);
    try {
      const res = await fetch('/api/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodItemId: item.id }),
      });
      const data = await res.json();
      if (res.status === 401) throw new Error(t.recipient.loginRequired);
      if (!res.ok) throw new Error(data.error || t.common.error);
      setMessage(
        `${t.recipient.claimed}: "${item.title}" · ${data.dsaMetrics.enqueueMs} ${t.common.ms} (priority queue)`
      );
      await loadData(categoryFilter, activeNodeId);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : t.common.error);
    } finally {
      setLoading(false);
    }
  };

  const visibleItems = items.filter((item) => {
    if (item.status !== 'AVAILABLE') return false;
    if (matchedIds && !matchedIds.includes(item.id)) return false;
    return true;
  });

  const categories = ['Bakery', 'Cooked Meals', 'Beverages', 'Produce', 'Pastry', 'Dairy'];

  let visiblePortions = 0;
  const categorySet = new Set<string>();
  for (const item of visibleItems) {
    visiblePortions += item.portions;
    categorySet.add(item.category);
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-8 px-5 py-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone pb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">{t.recipient.title}</h1>
          <p className="mt-1 text-sm text-foreground/75">{t.recipient.subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-md border border-stone bg-surface px-3 py-1.5 font-mono text-xs font-semibold text-terracotta">
            {t.recipient.totalPortions}: {totalPortions}
          </span>
          {recursionMs !== null && (
            <span className="rounded-md border border-stone bg-surface px-3 py-1.5 font-mono text-xs text-foreground/75">
              {recursionMs} {t.common.ms}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label={t.stats.availablePackages}
          value={visibleItems.length}
          detail={t.stats.listed}
        />
        <StatCard
          label={t.stats.totalPortions}
          value={visiblePortions}
          detail={t.stats.aggregation}
          accent
        />
        <StatCard
          label={t.stats.categories}
          value={categorySet.size}
          detail={t.stats.categoriesDetail}
        />
        <StatCard
          label={t.stats.recursionRun}
          value={recursionMs !== null ? `${recursionMs} ms` : '—'}
          detail={t.stats.measured}
        />
      </div>

      {message && (
        <div className="rounded-md border border-stone bg-surface px-4 py-2.5 font-mono text-xs text-foreground">
          {message}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="space-y-4 rounded-lg border border-stone bg-surface p-5 lg:col-span-4">
          <h2 className="font-serif text-lg font-bold text-foreground">
            {t.recipient.treeTitle}
          </h2>
          {tree ? (
            <TreeBranch
              node={tree}
              selectedId={nodeFilter?.id ?? null}
              onSelect={handleNodeSelect}
            />
          ) : (
            <p className="text-xs text-foreground/60">{t.common.loading}</p>
          )}
        </aside>

        <section className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-lg font-bold text-foreground">
              {t.recipient.availableItems}
            </h2>
            <select
              value={categoryFilter}
              onChange={(e) => handleCategoryChange(e.target.value)}
              aria-label={t.recipient.filterCategory}
              className="rounded-md border border-stone bg-surface px-3 py-1.5 text-xs font-medium text-foreground focus:border-terracotta focus:outline-none"
            >
              <option value="">{t.recipient.allCategories}</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {(categoryFilter || nodeFilter) && (
            <div className="flex flex-wrap items-center gap-2 rounded-md border border-stone bg-background px-3 py-2 text-xs text-foreground/75">
              <span className="font-mono text-[10px] uppercase text-foreground/45">
                {t.recipient.activeFilter}
              </span>
              <span className="font-medium text-terracotta">
                {nodeFilter ? `${nodeFilter.level} · ${nodeFilter.name}` : categoryFilter}
              </span>
              <span className="font-mono text-[10px] text-foreground/50">
                {visibleItems.length} {t.recipient.availableItems.toLowerCase()}
              </span>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('');
                  setNodeFilter(null);
                }}
                className="ml-auto rounded border border-stone bg-surface px-2 py-0.5 font-mono text-[10px] text-foreground/60 transition-colors hover:border-terracotta hover:text-terracotta"
              >
                {t.recipient.clearFilter}
              </button>
            </div>
          )}

          {visibleItems.length === 0 ? (
            <p className="rounded-lg border border-stone bg-surface p-6 text-sm text-foreground/60">
              {t.recipient.noItems}
            </p>
          ) : (
            <motion.div
              className="grid gap-4 sm:grid-cols-2"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.05 } },
              }}
            >
              {visibleItems.map((item) => (
                <motion.div
                  key={item.id}
                  variants={{
                    hidden: { opacity: 0, y: 12 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                    },
                  }}
                  className="flex flex-col overflow-hidden rounded-lg border border-stone bg-surface shadow-[0_4px_20px_-4px_rgba(35,31,32,0.07)] transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-6px_rgba(35,31,32,0.12)]"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-stone/40">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={foodImageFor(item.category, item.imageUrl)}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      onError={(event) => onFoodImageError(event, item.category)}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-3 top-3 rounded bg-ochre/95 px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                      {item.portions} {t.common.portionsUnit}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <span className="font-mono text-[10px] font-semibold text-terracotta">
                      {item.category}
                    </span>
                    <h3 className="mt-1 font-serif text-lg leading-snug tracking-tight text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-foreground/70">
                      {item.locationNode?.name} ({item.locationNode?.district})
                    </p>
                    <p className="mt-2 font-mono text-[10px] text-foreground/55">
                      {new Date(item.expiresAt).toLocaleString(dateLocale, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>

                    <motion.button
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      disabled={loading}
                      onClick={() => handleClaim(item)}
                      className="mt-4 w-full rounded-md bg-terracotta px-3 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                      {t.recipient.claimBtn}
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>
      </div>
    </div>
  );
}

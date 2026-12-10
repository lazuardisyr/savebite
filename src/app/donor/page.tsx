'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useI18n } from '@/lib/i18n/context';
import { StatCard } from '@/components/ui/StatCard';
import { foodImageFor, onFoodImageError } from '@/lib/food-images';

interface FoodItemDTO {
  id: string;
  title: string;
  category: string;
  imageUrl?: string | null;
  portions: number;
  expiresAt: string;
  status: string;
  locationNode?: { name: string; district: string };
}

const CATEGORIES = ['Bakery', 'Cooked Meals', 'Beverages', 'Produce', 'Pastry', 'Dairy'];

export default function DonorPage() {
  const { t, locale } = useI18n();
  const dateLocale = locale === 'id' ? 'id-ID' : 'en-US';
  const [items, setItems] = useState<FoodItemDTO[]>([]);
  const [execMs, setExecMs] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Bakery');
  const [imageUrl, setImageUrl] = useState('');
  const [portions, setPortions] = useState(10);
  const [expiresInHours, setExpiresInHours] = useState(4);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
    const timer = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const loadFood = useCallback(async () => {
    const res = await fetch('/api/food');
    if (res.ok) {
      const data = await res.json();
      setItems(data.items ?? []);
      setExecMs(data.linkedListMetrics?.execTimeMs ?? null);
    }
  }, []);

  useEffect(() => {
    loadFood();
  }, [loadFood]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);
    try {
      const res = await fetch('/api/food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, category, imageUrl, portions, expiresInHours }),
      });
      const data = await res.json();
      if (res.status === 401) throw new Error(t.donor.loginRequired);
      if (!res.ok) throw new Error(data.error || t.common.error);
      setTitle('');
      setImageUrl('');
      setMessage(`Published "${data.item.title}" (Stack push: ${data.dsaMetrics.stackPushMs} ms)`);
      await loadFood();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : t.common.error);
    } finally {
      setLoading(false);
    }
  };

  const handleUndo = async () => {
    setMessage('');
    setLoading(true);
    try {
      const res = await fetch('/api/food/undo', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.common.error);
      setMessage(
        `Undo: ${data.undone.actionType} (Stack pop: ${data.dsaMetrics.stackPopMs} ms)`
      );
      await loadFood();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : t.common.error);
    } finally {
      setLoading(false);
    }
  };

  let activeCount = 0;
  let activePortions = 0;
  let expiringSoon = 0;
  for (const item of items) {
    if (item.status !== 'AVAILABLE') continue;
    activeCount++;
    activePortions += item.portions;
    if (nowMs !== null) {
      const remaining = new Date(item.expiresAt).getTime() - nowMs;
      if (remaining > 0 && remaining < 4 * 60 * 60 * 1000) expiringSoon++;
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-8 px-5 py-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone pb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">{t.donor.title}</h1>
          <p className="mt-1 text-sm text-foreground/75">{t.donor.subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          {execMs !== null && (
            <span className="rounded-md border border-stone bg-surface px-3 py-1.5 font-mono text-xs text-foreground/80">
              {t.donor.dsaMetric}: {execMs} {t.common.ms}
            </span>
          )}
          <button
            type="button"
            disabled={loading}
            onClick={handleUndo}
            className="rounded-md border border-terracotta bg-surface px-4 py-2 text-xs font-semibold text-terracotta transition-colors hover:bg-terracotta hover:text-white disabled:opacity-50"
          >
            {t.donor.undoBtn}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label={t.stats.activePackages}
          value={activeCount}
          detail={t.stats.active}
        />
        <StatCard
          label={t.stats.availablePortions}
          value={activePortions}
          detail={t.stats.acrossActive}
          accent
        />
        <StatCard
          label={t.stats.expiringSoon}
          value={expiringSoon}
          detail={t.stats.nextHours}
        />
        <StatCard
          label={t.stats.lastListRun}
          value={execMs !== null ? `${execMs} ms` : '—'}
          detail={t.stats.traversal}
        />
      </div>

      {message && (
        <div className="rounded-md border border-stone bg-surface px-4 py-2.5 font-mono text-xs text-foreground">
          {message}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handlePublish}
          className="space-y-4 rounded-lg border border-stone bg-surface p-6 lg:col-span-4"
        >
          <h2 className="font-serif text-lg font-bold text-foreground">{t.donor.addTitle}</h2>

          <div>
            <label className="block text-xs font-semibold text-foreground/80">
              {t.donor.foodTitle}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Croissant & Sourdough Box"
              className="mt-1 w-full rounded-md border border-stone bg-background px-3 py-2 text-sm focus:border-terracotta focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground/80">
              {t.donor.category}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-md border border-stone bg-background px-3 py-2 text-sm focus:border-terracotta focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="food-image-url" className="block text-xs font-semibold text-foreground/80">
              {t.donor.imageUrl}
            </label>
            <input
              id="food-image-url"
              type="url"
              inputMode="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://…"
              className="mt-1 w-full rounded-md border border-stone bg-background px-3 py-2 text-sm focus:border-terracotta focus:outline-none"
            />
            <p className="mt-1 text-[10px] leading-snug text-foreground/50">
              {t.donor.imageUrlHint}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground/80">
                {t.donor.portions}
              </label>
              <input
                type="number"
                min={1}
                required
                value={portions}
                onChange={(e) => setPortions(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-stone bg-background px-3 py-2 text-sm focus:border-terracotta focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground/80">
                {t.donor.expiresInHours}
              </label>
              <input
                type="number"
                min={1}
                required
                value={expiresInHours}
                onChange={(e) => setExpiresInHours(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-stone bg-background px-3 py-2 text-sm focus:border-terracotta focus:outline-none"
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-terracotta px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {t.donor.publishBtn}
          </motion.button>
        </form>

        <section className="space-y-4 lg:col-span-8">
          <h2 className="font-serif text-lg font-bold text-foreground">{t.donor.activeStock}</h2>
          {items.length === 0 ? (
            <p className="rounded-lg border border-stone bg-surface p-6 text-sm text-foreground/60">
              {t.donor.noStock}
            </p>
          ) : (
            <motion.div
              className="grid gap-3 sm:grid-cols-2"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.05 } },
              }}
            >
              {items.map((item) => (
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
                    <span
                      className={`absolute right-3 top-3 rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        item.status === 'AVAILABLE'
                          ? 'bg-surface/95 text-ochre'
                          : 'bg-surface/95 text-foreground/70'
                      }`}
                    >
                      {item.status}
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
                      {item.portions} {t.common.portionsUnit} •{' '}
                      {item.locationNode?.name ?? 'Surabaya'}
                    </p>
                    <p className="mt-auto border-t border-stone/70 pt-3 font-mono text-[10px] text-foreground/55">
                      {t.donor.expiresAt}:{' '}
                      {new Date(item.expiresAt).toLocaleString(dateLocale, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>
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

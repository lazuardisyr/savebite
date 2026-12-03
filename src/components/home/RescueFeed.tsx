'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ClaimPriorityQueue } from '@/lib/dsa/priority-queue';
import { useI18n } from '@/lib/i18n/context';
import { foodImageFor, onFoodImageError } from '@/lib/food-images';
import {
  formatCountdown,
  formatDistance,
  haversineKm,
} from '@/lib/geo';
import { Icon } from '@/components/ui/Icon';

interface FeedItem {
  id: string;
  title: string;
  category: string;
  imageUrl?: string | null;
  portions: number;
  expiresAt: string;
  status: string;
  locationNode?: {
    name: string;
    district: string;
    lat: number;
    lng: number;
  };
}

const CENTRAL_HUB = { lat: -7.2996, lng: 112.7371 };

function ExpiryClock({ expiresAt }: { expiresAt: string }) {
  const { t } = useI18n();
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setRemaining(new Date(expiresAt).getTime() - Date.now());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  if (remaining === null) {
    return <span className="font-mono text-sm tabular-nums text-foreground/45">--:--:--</span>;
  }
  if (remaining <= 0) {
    return <span className="font-mono text-xs font-semibold text-foreground/45">{t.home.feed.expired}</span>;
  }

  const urgent = remaining < 60 * 60 * 1000;
  return (
    <span
      className={`font-mono text-sm font-semibold tabular-nums ${
        urgent ? 'text-terracotta' : 'text-foreground'
      }`}
    >
      {formatCountdown(remaining)}
    </span>
  );
}

export function RescueFeed() {
  const { t } = useI18n();
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const loadItems = () => {
    setLoading(true);
    fetch('/api/food')
      .then((response) => {
        if (!response.ok) throw new Error('food unavailable');
        return response.json();
      })
      .then((data) => {
        setItems(data.items ?? []);
        setNotice('');
      })
      .catch(() => setNotice(t.home.feed.error))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * The live feed is ordered by the real ClaimPriorityQueue min-heap:
   * nearest expiry first, earliest claim time as the tie-breaker.
   */
  const ordered = useMemo(() => {
    const queue = new ClaimPriorityQueue();
    for (let index = 0; index < items.length; index++) {
      const item = items[index];
      if (item.status !== 'AVAILABLE') continue;
      queue.enqueue({
        id: item.id,
        foodItemId: item.id,
        recipientId: '',
        portions: item.portions,
        expiresAt: new Date(item.expiresAt).getTime(),
        claimedAt: index,
      });
    }
    const result: FeedItem[] = [];
    while (queue.size > 0) {
      const next = queue.dequeue().result;
      if (!next) break;
      const item = items.find((candidate) => candidate.id === next.id);
      if (item) result.push(item);
    }
    return result.slice(0, 6);
  }, [items]);

  const handleClaim = async (item: FeedItem) => {
    setNotice('');
    setClaimingId(item.id);
    try {
      const response = await fetch('/api/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodItemId: item.id }),
      });
      const data = await response.json();
      if (response.status === 401) {
        setNotice(t.home.feed.signIn);
        document.getElementById('signin')?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      if (!response.ok) throw new Error(data.error || t.common.error);
      await loadItems();
      setNotice(`${item.title} · ${t.home.feed.claimed}`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : t.common.error);
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-stone pb-5">
        <div>
          <p className="font-mono text-[10px] tracking-[0.08em] text-terracotta">
            {t.home.feed.eyebrow}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h2 className="font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              {t.home.feed.title}
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-stone bg-surface px-2.5 py-1 font-mono text-[10px] text-foreground/60">
              <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
              {t.home.feed.live}
            </span>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground/65">
            {t.home.feed.description}
          </p>
        </div>
        <Link
          href="/recipient"
          className="inline-flex items-center gap-1.5 rounded-md border border-stone bg-surface px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-terracotta hover:text-terracotta"
        >
          {t.home.feed.viewBoard}
          <Icon name="arrow" size={14} />
        </Link>
      </div>

      {notice && (
        <div className="mt-4 flex items-start justify-between gap-4 rounded-lg border border-stone bg-surface px-4 py-3 text-xs text-foreground/80">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="shrink-0 font-mono text-[10px] text-foreground/40 hover:text-foreground"
            aria-label="Dismiss"
          >
            close
          </button>
        </div>
      )}

      {loading && ordered.length === 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className={`h-72 rounded-xl border border-stone bg-surface/60 ${
                item === 0
                  ? 'sm:col-span-2 lg:col-span-6'
                  : item < 3
                    ? 'lg:col-span-3'
                    : 'lg:col-span-4'
              }`}
            />
          ))}
        </div>
      ) : ordered.length === 0 ? (
        <p className="mt-6 rounded-xl border border-stone bg-surface p-8 text-sm text-foreground/60">
          {t.home.feed.empty}
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {ordered.map((item, index) => {
            const spans =
              index === 0
                ? 'sm:col-span-2 lg:col-span-6'
                : index < 3
                  ? 'lg:col-span-3'
                  : 'lg:col-span-4';
            const distance = item.locationNode
              ? haversineKm(CENTRAL_HUB, {
                  lat: item.locationNode.lat,
                  lng: item.locationNode.lng,
                })
              : null;

            return (
              <article
                key={item.id}
                className={`group flex flex-col overflow-hidden rounded-xl border border-stone bg-surface shadow-[0_4px_20px_-4px_rgba(35,31,32,0.07)] transition-[box-shadow,transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-[0_12px_28px_-6px_rgba(35,31,32,0.12)] ${spans}`}
              >
                <div
                  className={`relative overflow-hidden bg-stone/40 ${
                    index === 0 ? 'aspect-[16/7]' : 'aspect-[16/9]'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={foodImageFor(item.category, item.imageUrl)}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    onError={(event) => onFoodImageError(event, item.category)}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                  />
                  <span className="absolute left-3 top-3 rounded bg-foreground/90 px-2 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
                    {item.portions} {t.home.feed.portionsLeft}
                  </span>
                  {distance !== null && (
                    <span className="absolute right-3 top-3 rounded bg-surface/95 px-2 py-1 font-mono text-[10px] font-semibold text-foreground backdrop-blur-sm">
                      {formatDistance(distance)}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[10px] font-semibold text-terracotta">
                      {item.category}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[9px] text-foreground/45">
                      <span className="h-1 w-1 rounded-full bg-ochre" />
                      {item.status}
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-serif text-lg leading-snug tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-foreground/55">
                    <Icon name="pin" size={12} />
                    {item.locationNode?.name ?? 'Surabaya'} ·{' '}
                    {item.locationNode?.district ?? 'Surabaya'}
                    {distance !== null && (
                      <span className="text-foreground/35">
                        {' '}
                        · {t.home.feed.distance} {formatDistance(distance)}
                      </span>
                    )}
                  </p>

                  <div className="mt-auto flex items-end justify-between gap-3 border-t border-stone/80 pt-3">
                    <div>
                      <p className="flex items-center gap-1 font-mono text-[9px] text-foreground/45">
                        <Icon name="clock" size={11} />
                        {t.home.feed.expiresIn}
                      </p>
                      <div className="mt-0.5">
                        <ExpiryClock expiresAt={item.expiresAt} />
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={claimingId === item.id}
                      onClick={() => handleClaim(item)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-terracotta disabled:opacity-50"
                    >
                      {claimingId === item.id
                        ? t.home.feed.claiming
                        : t.home.feed.claim}
                      <Icon name="arrow" size={13} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n/context';
import { StatCard } from '@/components/ui/StatCard';
import { SurabayaMap } from '@/components/map/SurabayaMap';

interface ClaimItemDTO {
  id: string;
  foodTitle: string;
  category: string;
  portions: number;
  expiresAt: string;
  recipientName: string;
  locationName: string;
}

interface LocationNodeDTO {
  id: string;
  name: string;
  type: string;
  city: string;
  district: string;
  subdistrict: string;
  lat: number;
  lng: number;
}

interface DijkstraResultDTO {
  reachable: boolean;
  pathNodes: LocationNodeDTO[];
  totalDistanceKm: number;
  totalTravelMinutes: number;
  execTimeMs: number;
}

export default function CourierPage() {
  const { t, locale } = useI18n();
  const dateLocale = locale === 'id' ? 'id-ID' : 'en-US';
  const [claims, setClaims] = useState<ClaimItemDTO[]>([]);
  const [queueMs, setQueueMs] = useState<number | null>(null);
  const [nodes, setNodes] = useState<LocationNodeDTO[]>([]);
  const [fromNodeId, setFromNodeId] = useState('');
  const [toNodeId, setToNodeId] = useState('');
  const [routeResult, setRouteResult] = useState<DijkstraResultDTO | null>(null);
  const [message, setMessage] = useState('');
  const [routeLoading, setRouteLoading] = useState(false);
  const [dequeueLoading, setDequeueLoading] = useState(false);

  const loadClaims = useCallback(async () => {
    const res = await fetch('/api/claims');
    if (res.ok) {
      const data = await res.json();
      setClaims(data.claims ?? []);
      setQueueMs(data.dsaMetrics?.execTimeMs ?? null);
    }
  }, []);

  const loadNodes = useCallback(async () => {
    const res = await fetch('/api/routes');
    if (res.ok) {
      const data = await res.json();
      const list: LocationNodeDTO[] = data.nodes ?? [];
      setNodes(list);
      if (list.length >= 2) {
        const firstDonor = list.find((node) => node.type === 'DONOR');
        const recipients = list.filter((node) => node.type === 'RECIPIENT');
        setFromNodeId(firstDonor?.id ?? list[0].id);
        setToNodeId(recipients[recipients.length - 1]?.id ?? list[list.length - 1].id);
      }
    }
  }, []);

  useEffect(() => {
    loadClaims();
    loadNodes();
  }, [loadClaims, loadNodes]);

  const calculateRoute = useCallback(
    async (fromNode: string, toNode: string) => {
      if (!fromNode || !toNode) return;
      setRouteLoading(true);
      try {
        const res = await fetch('/api/routes/dijkstra', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fromNodeId: fromNode, toNodeId: toNode }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || t.common.error);
        setRouteResult(data);
      } catch (err) {
        setMessage(err instanceof Error ? err.message : t.common.error);
      } finally {
        setRouteLoading(false);
      }
    },
    [t]
  );

  useEffect(() => {
    if (fromNodeId && toNodeId) {
      calculateRoute(fromNodeId, toNodeId);
    }
  }, [fromNodeId, toNodeId, calculateRoute]);

  const handleDequeue = async () => {
    setMessage('');
    setDequeueLoading(true);
    try {
      const res = await fetch('/api/claims/dequeue', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.common.error);
      setMessage(
        `Processed "${data.processed.foodTitle}" for ${data.processed.recipientName} (dequeue: ${data.dsaMetrics.dequeueMs} ms)`
      );
      await loadClaims();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : t.common.error);
    } finally {
      setDequeueLoading(false);
    }
  };

  const handleCalculateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    await calculateRoute(fromNodeId, toNodeId);
  };

  const nextExpiry = claims.length > 0 ? new Date(claims[0].expiresAt) : null;
  const routePath = routeResult?.pathNodes.map((node) => node.id) ?? [];

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-8 px-5 py-8 sm:px-8">
      <div className="border-b border-stone pb-6">
        <h1 className="font-serif text-3xl font-bold text-foreground">{t.courier.title}</h1>
        <p className="mt-1 text-sm text-foreground/75">{t.courier.subtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label={t.stats.queueSize}
          value={claims.length}
          detail={t.stats.ordered}
          accent
        />
        <StatCard
          label={t.stats.nextExpiry}
          value={
            nextExpiry
              ? nextExpiry.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : '—'
          }
          detail={t.stats.priority}
        />
        <StatCard
          label={t.stats.networkNodes}
          value={nodes.length}
          detail={t.stats.connected}
        />
        <StatCard
          label={t.stats.dijkstraRun}
          value={routeResult ? `${routeResult.execTimeMs} ms` : '—'}
          detail={queueMs !== null ? `${queueMs} ms queue` : t.stats.measured}
        />
      </div>

      {message && (
        <div className="rounded-md border border-stone bg-surface px-4 py-2.5 font-mono text-xs text-foreground">
          {message}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-bold text-foreground">
              {t.courier.queueTitle}
            </h2>
            {queueMs !== null && (
              <span className="font-mono text-xs text-foreground/60">
                {queueMs} {t.common.ms}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={dequeueLoading || claims.length === 0}
            onClick={handleDequeue}
            className="w-full rounded-md bg-terracotta px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {t.courier.dequeueBtn}
          </button>

          {claims.length === 0 ? (
            <p className="rounded-lg border border-stone bg-surface p-6 text-sm text-foreground/60">
              {t.courier.emptyQueue}
            </p>
          ) : (
            <div className="space-y-3">
              {claims.map((claim, index) => (
                <div
                  key={claim.id}
                  className="flex items-center justify-between rounded-lg border border-stone bg-surface p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-ochre/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ochre">
                        #{index + 1}
                      </span>
                      <span className="font-semibold text-foreground">{claim.foodTitle}</span>
                    </div>
                    <p className="mt-1 text-xs text-foreground/70">
                      {claim.recipientName} • {claim.locationName} ({claim.portions}{' '}
                      {t.common.portionsUnit})
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-foreground/60">
                    {new Date(claim.expiresAt).toLocaleTimeString(dateLocale, {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4 rounded-lg border border-stone bg-surface p-6 lg:col-span-8">
          <h2 className="font-serif text-lg font-bold text-foreground">{t.courier.routeTitle}</h2>

          <form onSubmit={handleCalculateRoute} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-foreground/80">
                  {t.courier.origin}
                </label>
                <select
                  value={fromNodeId}
                  onChange={(e) => setFromNodeId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-stone bg-background px-3 py-2 text-sm focus:border-terracotta focus:outline-none"
                >
                  {nodes.map((node) => (
                    <option key={node.id} value={node.id}>
                      [{node.type}] {node.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground/80">
                  {t.courier.destination}
                </label>
                <select
                  value={toNodeId}
                  onChange={(e) => setToNodeId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-stone bg-background px-3 py-2 text-sm focus:border-terracotta focus:outline-none"
                >
                  {nodes.map((node) => (
                    <option key={node.id} value={node.id}>
                      [{node.type}] {node.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={routeLoading || nodes.length === 0}
              className="w-full rounded-md bg-foreground px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {routeLoading ? t.common.loading : t.courier.calculateBtn}
            </button>
          </form>

          {routeResult && (
            <div className="space-y-4 border-t border-stone pt-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-md border border-stone bg-background p-3">
                  <p className="text-[11px] text-foreground/60">{t.courier.distance}</p>
                  <p className="mt-1 font-mono text-base font-bold tabular-nums text-foreground">
                    {routeResult.totalDistanceKm} {t.common.km}
                  </p>
                </div>
                <div className="rounded-md border border-stone bg-background p-3">
                  <p className="text-[11px] text-foreground/60">{t.courier.travelTime}</p>
                  <p className="mt-1 font-mono text-base font-bold tabular-nums text-terracotta">
                    {routeResult.totalTravelMinutes} {t.common.min}
                  </p>
                </div>
                <div className="rounded-md border border-stone bg-background p-3">
                  <p className="text-[11px] text-foreground/60">Dijkstra</p>
                  <p className="mt-1 font-mono text-base font-bold tabular-nums text-foreground">
                    {routeResult.execTimeMs} {t.common.ms}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-foreground/80">{t.courier.pathLabel}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {routeResult.pathNodes.map((node, index) => (
                    <div key={node.id} className="flex items-center gap-2">
                      <span className="rounded-md border border-stone bg-background px-2.5 py-1 text-xs font-medium text-foreground">
                        {node.name}
                      </span>
                      {index < routeResult.pathNodes.length - 1 && (
                        <span className="font-mono text-xs text-terracotta">→</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="border-t border-stone pt-4">
            <SurabayaMap
              nodes={nodes}
              pathNodeIds={routePath}
              autoPlay
              showControls
              title={t.map.title}
              heightClass="h-[430px]"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

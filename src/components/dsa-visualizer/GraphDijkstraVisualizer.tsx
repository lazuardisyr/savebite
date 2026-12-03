'use client';

import { useEffect, useMemo, useState } from 'react';
import { DistributionGraph } from '@/lib/dsa/graph-dijkstra';
import { useI18n } from '@/lib/i18n/context';
import { SurabayaMap } from '@/components/map/SurabayaMap';
import type { MapNode } from '@/lib/geo';
import { BigOCard } from './BigOCard';

interface RouteEdge {
  fromNodeId: string;
  toNodeId: string;
  distanceKm: number;
  travelMinutes: number;
}

interface RoutesResponse {
  nodes: MapNode[];
  edges: RouteEdge[];
}

export function GraphDijkstraVisualizer() {
  const { t } = useI18n();
  const [nodes, setNodes] = useState<MapNode[]>([]);
  const [edges, setEdges] = useState<RouteEdge[]>([]);
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/routes')
      .then((response) => {
        if (!response.ok) throw new Error('routes unavailable');
        return response.json() as Promise<RoutesResponse>;
      })
      .then((data) => {
        setNodes(data.nodes);
        setEdges(data.edges);
        const firstDonor = data.nodes.find((node) => node.type === 'DONOR');
        const recipients = data.nodes.filter((node) => node.type === 'RECIPIENT');
        setOrigin(firstDonor?.id ?? data.nodes[0]?.id ?? '');
        setDestination(recipients[recipients.length - 1]?.id ?? data.nodes[0]?.id ?? '');
      })
      .catch(() => setError(t.map.unavailable));
  }, [t.map.unavailable]);

  const result = useMemo(() => {
    if (!origin || !destination) return null;
    const graph = new DistributionGraph();
    for (const node of nodes) graph.addVertex(node.id);
    for (const edge of edges) {
      graph.addEdge(edge.fromNodeId, edge.toNodeId, edge.distanceKm);
    }
    return graph.dijkstra(origin, destination);
  }, [nodes, edges, origin, destination]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/70">
            Origin node
          </label>
          <select
            value={origin}
            onChange={(event) => setOrigin(event.target.value)}
            className="rounded-md border border-stone bg-background px-3 py-1.5 text-sm text-foreground"
          >
            {nodes.map((node) => (
              <option key={node.id} value={node.id}>
                {node.name} ({node.type})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/70">
            Destination node
          </label>
          <select
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            className="rounded-md border border-stone bg-background px-3 py-1.5 text-sm text-foreground"
          >
            {nodes.map((node) => (
              <option key={node.id} value={node.id}>
                {node.name} ({node.type})
              </option>
            ))}
          </select>
        </div>

        {result && (
          <div className="rounded-md border border-stone bg-background px-3 py-1.5 font-mono text-xs tabular-nums">
            Shortest:{' '}
            <strong className="text-terracotta">
              {result.result.reachable
                ? `${result.result.distance.toFixed(1)} km`
                : 'Unreachable'}
            </strong>{' '}
            in {result.durationMs.toFixed(4)} ms
          </div>
        )}
        <div className="rounded-md border border-stone bg-background px-3 py-1.5 font-mono text-[11px] text-foreground/60">
          {edges.length} directed edges · {nodes.length} vertices
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-stone bg-background p-4 text-sm text-foreground/65">
          {error}
        </p>
      )}

      {!error && nodes.length > 0 && (
        <SurabayaMap
          nodes={nodes}
          pathNodeIds={result?.result.path ?? []}
          autoPlay
          showControls
          title={t.home.network.mapTitle}
          heightClass="h-[440px]"
        />
      )}

      <BigOCard
        moduleName="Weighted Graph + Dijkstra's Algorithm"
        timeComplexity="O((V + E) log V)"
        spaceComplexity="O(V + E)"
        rationale="Couriers must pick up surplus food from donors and deliver to hubs/orphanages before spoilage. A weighted adjacency-list graph with Dijkstra's algorithm computes the minimum-distance/time path."
      />
    </div>
  );
}

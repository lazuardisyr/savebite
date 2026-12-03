'use client';

import { useEffect, useState } from 'react';
import { DistributionGraph } from '@/lib/dsa/graph-dijkstra';
import { useI18n } from '@/lib/i18n/context';
import { SurabayaMap } from './SurabayaMap';
import type { MapNode } from '@/lib/geo';

interface RouteEdge {
  fromNodeId: string;
  toNodeId: string;
  distanceKm: number;
}

interface RoutesResponse {
  nodes: MapNode[];
  edges: RouteEdge[];
}

export function SurabayaNetworkPreview() {
  const { t } = useI18n();
  const [nodes, setNodes] = useState<MapNode[]>([]);
  const [path, setPath] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    fetch('/api/routes')
      .then((response) => {
        if (!response.ok) throw new Error('routes unavailable');
        return response.json() as Promise<RoutesResponse>;
      })
      .then((data) => {
        if (!active) return;
        setNodes(data.nodes);

        const graph = new DistributionGraph();
        for (const node of data.nodes) graph.addVertex(node.id);
        for (const edge of data.edges) {
          graph.addEdge(edge.fromNodeId, edge.toNodeId, edge.distanceKm);
        }

        const donor =
          data.nodes.find((node) => node.name.includes('UNESA')) ??
          data.nodes.find((node) => node.type === 'DONOR');
        const recipient =
          data.nodes.find(
            (node) => node.type === 'RECIPIENT' && node.district === 'Rungkut'
          ) ?? data.nodes.find((node) => node.type === 'RECIPIENT');

        if (donor && recipient) {
          const result = graph.dijkstra(donor.id, recipient.id).result;
          setPath(result.path);
        }
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
    };
  }, []);

  if (failed) {
    return (
      <div className="rounded-xl border border-stone bg-surface p-8 text-sm text-foreground/65">
        {t.map.unavailable}
      </div>
    );
  }

  if (nodes.length === 0) {
    return (
      <div className="grid gap-4 rounded-xl border border-stone bg-surface p-5 sm:grid-cols-2">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-28 rounded-lg bg-background" />
        ))}
      </div>
    );
  }

  return (
    <SurabayaMap
      nodes={nodes}
      pathNodeIds={path}
      autoPlay
      showControls
      heightClass="h-[520px]"
      title={t.home.network.mapTitle}
    />
  );
}

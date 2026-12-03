'use client';

import dynamic from 'next/dynamic';
import type { MapNode } from '@/lib/geo';

const MapCanvas = dynamic(() => import('./SurabayaMapCanvas'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[460px] w-full items-center justify-center rounded-xl border border-stone bg-surface">
      <div className="text-center">
        <span className="mx-auto block h-2 w-16 rounded-full bg-stone" />
        <p className="mt-3 font-mono text-[11px] text-foreground/50">
          Memuat peta Surabaya
        </p>
      </div>
    </div>
  ),
});

export interface SurabayaMapProps {
  nodes: MapNode[];
  pathNodeIds?: string[];
  autoPlay?: boolean;
  showControls?: boolean;
  title?: string;
  heightClass?: string;
}

export function SurabayaMap(props: SurabayaMapProps) {
  return <MapCanvas {...props} />;
}

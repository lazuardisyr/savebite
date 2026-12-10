'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useMemo, useState } from 'react';
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet';
import { useI18n } from '@/lib/i18n/context';
import {
  formatDistance,
  formatMinutes,
  haversineKm,
  pointAlongRoute,
  type LatLng,
  type MapNode,
} from '@/lib/geo';
import { Icon } from '@/components/ui/Icon';

export interface SurabayaMapProps {
  nodes: MapNode[];
  pathNodeIds?: string[];
  autoPlay?: boolean;
  showControls?: boolean;
  title?: string;
  heightClass?: string;
}

interface RouteInfo {
  distanceKm: number;
  durationMin: number;
}

interface OsrmResponse {
  code: string;
  routes?: Array<{
    distance: number;
    duration: number;
    geometry: { coordinates: Array<[number, number]> };
  }>;
}

const NODE_COLORS: Record<string, string> = {
  DONOR: '#D98A2B',
  HUB: '#231F20',
  RECIPIENT: '#C85A32',
};

const NODE_GLYPHS: Record<string, string> = {
  DONOR:
    '<path d="M10 4v8a3 3 0 0 0 3 3h0a3 3 0 0 0 3-3V4M11.5 4v16M20 4c-1.4 1.7-2 3.8-2 6.2 0 1.7.7 2.5 2 2.5s2-.8 2-2.5C22 7.8 21.4 5.7 20 4ZM20 12.7V20" transform="translate(-3 -1) scale(1.05)" />',
  HUB: '<rect x="7" y="7" width="10" height="10" rx="1" fill="none" stroke="currentColor" stroke-width="2" /><path d="M12 3v4M12 17v4M3 12h4M17 12h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />',
  RECIPIENT:
    '<path d="M4 11 12 4l8 7M6 10v10h12V10M10 20v-6h4v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />',
};

function createNodeIcon(node: MapNode) {
  const key = NODE_COLORS[node.type] ? node.type : 'RECIPIENT';
  const color = NODE_COLORS[key];
  const glyph = NODE_GLYPHS[key];

  return L.divIcon({
    className: 'savebite-map-icon',
    html: `<div style="width:34px;height:34px;border-radius:10px;background:#FFFFFF;border:2px solid ${color};box-shadow:0 3px 10px rgba(35,31,32,.18);display:flex;align-items:center;justify-content:center;color:${color}">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${glyph}</svg>
    </div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    tooltipAnchor: [0, 14],
  });
}

function createCourierIcon(bearing: number) {
  return L.divIcon({
    className: 'savebite-courier-icon',
    html: `<div style="width:42px;height:42px;border-radius:999px;background:#C85A32;border:3px solid #FFFFFF;box-shadow:0 6px 16px rgba(35,31,32,.32);display:flex;align-items:center;justify-content:center;color:#FFFFFF">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(${bearing}deg)">
        <path d="M5 17h14l-1.5-6H6.5L5 17Z" fill="currentColor" fill-opacity=".2" />
        <path d="M8 17v-2h8v2" />
        <circle cx="8" cy="18.5" r="1.5" />
        <circle cx="16" cy="18.5" r="1.5" />
        <path d="M12 5v6M12 5l3 2" />
      </svg>
    </div>`,
    iconSize: [42, 42],
    iconAnchor: [21, 21],
  });
}

function FitView({ points, fitKey }: { points: LatLng[]; fitKey: string }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], 14);
      return;
    }
    const bounds = L.latLngBounds(
      points.map((point) => [point.lat, point.lng] as [number, number])
    );
    map.fitBounds(bounds, { padding: [44, 44], maxZoom: 14 });
    // fitKey carries every coordinate change without re-running on animation frames
  }, [map, fitKey, points]);

  return null;
}

export default function SurabayaMapCanvas({
  nodes,
  pathNodeIds = [],
  autoPlay = false,
  showControls = true,
  title,
  heightClass = 'h-[460px]',
}: SurabayaMapProps) {
  const { t } = useI18n();
  const nodesKey = nodes
    .map((node) => `${node.id}:${node.lat}:${node.lng}`)
    .join('|');
  const pathKey = pathNodeIds.join('|');

  const pathNodes = useMemo(() => {
    const byId = new Map(nodes.map((node) => [node.id, node]));
    const ordered: MapNode[] = [];
    for (const id of pathNodeIds) {
      const node = byId.get(id);
      if (node) ordered.push(node);
    }
    return ordered;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodesKey, pathKey]);

  const fallbackCoordinates = useMemo<LatLng[]>(
    () => pathNodes.map((node) => ({ lat: node.lat, lng: node.lng })),
    [pathNodes]
  );

  const nodeIcons = useMemo(() => {
    const icons = new Map<string, L.DivIcon>();
    for (const node of nodes) icons.set(node.id, createNodeIcon(node));
    return icons;
  }, [nodes]);

  const fallbackInfo = useMemo<RouteInfo>(() => {
    let distanceKm = 0;
    for (let i = 1; i < fallbackCoordinates.length; i++) {
      distanceKm += haversineKm(fallbackCoordinates[i - 1], fallbackCoordinates[i]);
    }
    distanceKm *= 1.25;
    return { distanceKm, durationMin: (distanceKm / 24) * 60 };
  }, [fallbackCoordinates]);

  const [routeCoordinates, setRouteCoordinates] = useState<LatLng[]>(fallbackCoordinates);
  const [routeInfo, setRouteInfo] = useState<RouteInfo>(fallbackInfo);
  const [routeSource, setRouteSource] = useState<'osrm' | 'fallback' | 'loading'>('fallback');
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const pathSet = useMemo(() => new Set(pathNodeIds), [pathKey]);

  useEffect(() => {
    setProgress(0);
    setPlaying(false);
    setRouteCoordinates(fallbackCoordinates);
    setRouteInfo(fallbackInfo);
    setRouteSource(fallbackCoordinates.length > 1 ? 'loading' : 'fallback');

    if (fallbackCoordinates.length < 2) return;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const coordinates = fallbackCoordinates
      .map((point) => `${point.lng.toFixed(6)},${point.lat.toFixed(6)}`)
      .join(';');
    const url = `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson&steps=false`;

    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('OSRM request failed');
        return response.json() as Promise<OsrmResponse>;
      })
      .then((data) => {
        const route = data.routes?.[0];
        if (data.code !== 'Ok' || !route || route.geometry.coordinates.length < 2) {
          throw new Error('OSRM returned no route');
        }
        const nextCoordinates: LatLng[] = route.geometry.coordinates.map(
          ([lng, lat]) => ({ lat, lng })
        );
        setRouteCoordinates(nextCoordinates);
        setRouteInfo({
          distanceKm: route.distance / 1000,
          durationMin: route.duration / 60,
        });
        setRouteSource('osrm');
        if (autoPlay) setPlaying(true);
      })
      .catch(() => {
        setRouteSource('fallback');
        if (autoPlay) setPlaying(true);
      })
      .finally(() => clearTimeout(timeout));

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathKey, nodesKey, autoPlay]);

  useEffect(() => {
    if (!playing || routeCoordinates.length < 2) return;

    let frame = 0;
    let lastTime = performance.now();
    const simulationSeconds = 24;

    const tick = (now: number) => {
      const delta = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      setProgress((current) => Math.min(1, current + (delta / simulationSeconds) * speed));
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, speed, routeCoordinates.length]);

  useEffect(() => {
    if (playing && progress >= 1) setPlaying(false);
  }, [playing, progress]);

  const courier = useMemo(
    () => pointAlongRoute(routeCoordinates, progress),
    [routeCoordinates, progress]
  );

  const fitPoints = routeCoordinates.length > 1 ? routeCoordinates : fallbackCoordinates;
  const legend = [
    { type: 'DONOR', label: t.map.donor, color: NODE_COLORS.DONOR },
    { type: 'HUB', label: t.map.hub, color: NODE_COLORS.HUB },
    { type: 'RECIPIENT', label: t.map.recipient, color: NODE_COLORS.RECIPIENT },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-stone bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone px-4 py-3">
        <div>
          <h3 className="font-serif text-base font-semibold text-foreground">
            {title ?? t.map.title}
          </h3>
          <p className="mt-0.5 text-[11px] text-foreground/55">
            {nodes.length} {t.map.nodes} · {pathNodes.length} {t.map.onRoute}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-stone bg-background px-2.5 py-1 font-mono text-[10px] text-foreground/70">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor:
                routeSource === 'osrm'
                  ? '#C85A32'
                  : routeSource === 'loading'
                    ? '#D98A2B'
                    : '#8A8178',
            }}
          />
          {routeSource === 'osrm'
            ? 'OSRM · road geometry'
            : routeSource === 'loading'
              ? t.map.routing
              : t.map.fallback}
        </span>
      </div>

      <div className={`relative z-0 ${heightClass}`}>
        <MapContainer
          center={[-7.275, 112.76]}
          zoom={12}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {routeCoordinates.length > 1 && (
            <>
              <Polyline
                positions={routeCoordinates.map((point) => [point.lat, point.lng])}
                pathOptions={{ color: '#231F20', weight: 9, opacity: 0.12 }}
              />
              <Polyline
                positions={routeCoordinates.map((point) => [point.lat, point.lng])}
                pathOptions={{ color: '#C85A32', weight: 4, opacity: 0.95 }}
              />
            </>
          )}

          {nodes.map((node) => (
            <Marker
              key={node.id}
              position={[node.lat, node.lng]}
              icon={nodeIcons.get(node.id) ?? createNodeIcon(node)}
              opacity={pathNodeIds.length === 0 || pathSet.has(node.id) ? 1 : 0.62}
            >
              <Tooltip
                direction="bottom"
                offset={[0, 14]}
                permanent={pathSet.has(node.id)}
                className="savebite-tooltip"
              >
                <span className="font-semibold">{node.name}</span>
                <br />
                <span className="opacity-60">
                  {node.type} · {node.district}
                </span>
              </Tooltip>
            </Marker>
          ))}

          {routeCoordinates.length > 1 && (
            <Marker
              position={[courier.position.lat, courier.position.lng]}
              icon={createCourierIcon(courier.bearing)}
              zIndexOffset={1200}
            >
              <Tooltip direction="top" offset={[0, -18]} permanent>
                {t.map.courier}
              </Tooltip>
            </Marker>
          )}

          <FitView
            points={fitPoints}
            fitKey={`${pathKey}:${routeSource}:${nodesKey}`}
          />
        </MapContainer>

        <div className="pointer-events-none absolute left-3 top-3 z-[500] rounded-lg border border-stone bg-surface/95 px-3 py-2 shadow-sm backdrop-blur-sm">
          <div className="flex flex-col gap-1.5">
            {legend.map((item) => (
              <span
                key={item.type}
                className="flex items-center gap-2 text-[10px] font-medium text-foreground/75"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.label}
              </span>
            ))}
          </div>
        </div>

        <div className="pointer-events-none absolute right-3 top-3 z-[500] flex items-center gap-1.5 rounded-full border border-stone bg-surface/95 px-2.5 py-1 font-mono text-[10px] text-foreground/70 shadow-sm backdrop-blur-sm">
          <Icon name="pin" size={12} />
          Surabaya
        </div>
      </div>

      {showControls && pathNodes.length > 1 && (
        <div className="border-t border-stone">
          <div className="h-1 w-full bg-stone/60">
            <div
              className="h-full origin-left bg-terracotta"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (progress >= 1) setProgress(0);
                  setPlaying((current) => !current);
                }}
                aria-label={playing ? t.map.pause : t.map.play}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-terracotta text-white transition-colors hover:bg-terracotta/90"
              >
                <Icon name={playing ? 'pause' : 'play'} size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setProgress(0);
                }}
                aria-label={t.map.reset}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-stone bg-background text-foreground/75 transition-colors hover:border-terracotta hover:text-terracotta"
              >
                <Icon name="reset" size={15} />
              </button>
            </div>

            <div className="flex items-center gap-1 rounded-md border border-stone bg-background p-0.5">
              {[0.5, 1, 2].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setSpeed(value)}
                  className={`rounded px-2 py-1 font-mono text-[10px] font-semibold transition-colors ${
                    speed === value
                      ? 'bg-foreground text-white'
                      : 'text-foreground/60 hover:text-foreground'
                  }`}
                >
                  {value}×
                </button>
              ))}
            </div>

            <div className="ml-auto flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11px] tabular-nums text-foreground/70">
              <span>
                <span className="text-foreground/40">{t.map.distance}</span>{' '}
                <strong className="font-semibold text-foreground">
                  {formatDistance(routeInfo.distanceKm)}
                </strong>
              </span>
              <span>
                <span className="text-foreground/40">{t.map.eta}</span>{' '}
                <strong className="font-semibold text-terracotta">
                  {formatMinutes(routeInfo.durationMin)}
                </strong>
              </span>
              <span className="text-foreground/40">
                {Math.round(progress * 100)}%
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-stone/70 px-4 py-2 font-mono text-[10px] text-foreground/50">
            <span>
              {pathNodes[0]?.name} → {pathNodes[pathNodes.length - 1]?.name}
            </span>
            <span>
              {routeSource === 'osrm' ? 'OSRM / driving' : 'node polyline / estimate'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

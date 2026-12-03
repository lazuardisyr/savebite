export interface MapNode {
  id: string;
  name: string;
  type: string;
  city?: string;
  district?: string;
  subdistrict?: string;
  lat: number;
  lng: number;
}

export interface LatLng {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_KM = 6371;

function toRadians(value: number): number {
  return (value * Math.PI) / 180;
}

export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${Math.max(1, Math.round(minutes))} min`;
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  return rest === 0 ? `${hours} j` : `${hours} j ${rest} min`;
}

export function formatCountdown(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Returns the point at `progress` (0..1) along a polyline, using real segment
 * distances so the courier moves at a constant speed instead of jumping
 * between unevenly spaced coordinates.
 */
export function pointAlongRoute(
  coordinates: LatLng[],
  progress: number
): { position: LatLng; bearing: number } {
  if (coordinates.length === 0) {
    return { position: { lat: 0, lng: 0 }, bearing: 0 };
  }
  if (coordinates.length === 1) {
    return { position: coordinates[0], bearing: 0 };
  }

  const segments: number[] = [];
  let total = 0;
  for (let i = 1; i < coordinates.length; i++) {
    const km = haversineKm(coordinates[i - 1], coordinates[i]);
    segments.push(km);
    total += km;
  }
  if (total === 0) return { position: coordinates[0], bearing: 0 };

  let target = Math.max(0, Math.min(1, progress)) * total;
  for (let i = 0; i < segments.length; i++) {
    if (target <= segments[i] || i === segments.length - 1) {
      const ratio = segments[i] === 0 ? 0 : Math.min(1, target / segments[i]);
      const from = coordinates[i];
      const to = coordinates[i + 1];
      return {
        position: {
          lat: from.lat + (to.lat - from.lat) * ratio,
          lng: from.lng + (to.lng - from.lng) * ratio,
        },
        bearing: bearingBetween(from, to),
      };
    }
    target -= segments[i];
  }
  return { position: coordinates[coordinates.length - 1], bearing: 0 };
}

export function bearingBetween(from: LatLng, to: LatLng): number {
  const phi1 = toRadians(from.lat);
  const phi2 = toRadians(to.lat);
  const deltaLng = toRadians(to.lng - from.lng);

  const y = Math.sin(deltaLng) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLng);

  return (Math.atan2(y, x) * 180) / Math.PI;
}

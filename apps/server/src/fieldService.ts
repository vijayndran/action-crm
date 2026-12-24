/** Pure work-order route sequencing: nearest-neighbour over stop coordinates
 * when available, scheduled order otherwise. No maps provider required. */

export interface RouteStop {
  id: string;
  lat?: number | null;
  lng?: number | null;
  scheduledAt?: string | null;
}

function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const la1 = (aLat * Math.PI) / 180;
  const la2 = (bLat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function hasCoords(s: RouteStop): s is RouteStop & { lat: number; lng: number } {
  return typeof s.lat === "number" && typeof s.lng === "number" && Number.isFinite(s.lat) && Number.isFinite(s.lng);
}

/**
 * Order stops for one technician-day. Stops with coordinates are sequenced
 * nearest-neighbour starting from the earliest scheduled stop with
 * coordinates; stops without coordinates keep their scheduled position
 * relative to the sequence start and append in scheduled order.
 */
export function optimizeRoute(stops: RouteStop[]): string[] {
  if (stops.length <= 1) return stops.map((s) => s.id);
  const bySchedule = [...stops].sort((a, b) =>
    String(a.scheduledAt ?? "").localeCompare(String(b.scheduledAt ?? "")),
  );
  const withCoords = bySchedule.filter(hasCoords);
  if (withCoords.length === 0) return bySchedule.map((s) => s.id);

  const remaining = [...withCoords];
  const ordered: RouteStop[] = [];
  let current = remaining.shift()!;
  ordered.push(current);
  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = Number.POSITIVE_INFINITY;
    remaining.forEach((candidate, idx) => {
      const d = haversineKm(current.lat, current.lng, candidate.lat, candidate.lng);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    current = remaining.splice(bestIdx, 1)[0]!;
    ordered.push(current);
  }
  const withoutCoords = bySchedule.filter((s) => !hasCoords(s));
  return [...ordered, ...withoutCoords].map((s) => s.id);
}

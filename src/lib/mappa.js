import { MS_PER_DAY } from './exhibits';

// What the map shows when no periodo filter is set: shows that are open today
// plus permanent places. Upcoming shows join only on request.
export function isOnMap(exhibit, filters, conInArrivo) {
  const end = new Date(exhibit.dataFine);
  if (!exhibit.isPermanent && Date.now() >= end.getTime() + MS_PER_DAY) return false;
  return filters.periodo !== 'tutti' || conInArrivo || !exhibit.isInArrivo;
}

// One pin per position: every exhibit at the same coordinates is listed together,
// so venues that share a building never hide each other.
export function groupByPlace(exhibits) {
  const places = new Map();
  for (const e of exhibits) {
    if (!e.posizione) continue;
    const { lat, lng } = e.posizione;
    const key = `${lat},${lng}`;
    if (!places.has(key)) places.set(key, { key, lat, lng, sedi: [], indirizzo: e.indirizzo, items: [] });
    const place = places.get(key);
    if (!place.sedi.includes(e.sede)) place.sedi.push(e.sede);
    place.items.push(e);
  }
  return [...places.values()].map((p) => ({ ...p, nome: p.sedi.join(' · ') }));
}

// Gathers places whose pins would overlap on screen. `project` turns a place
// into pixels at the current zoom; `radius` is the pin size in pixels.
export function clusterPlaces(places, project, radius) {
  const clusters = [];
  for (const place of places) {
    const { x, y } = project(place);
    const near = clusters.find((c) => Math.hypot(c.x - x, c.y - y) < radius);
    if (near) near.places.push(place);
    else clusters.push({ x, y, places: [place] });
  }
  return clusters.map((c) => c.places);
}

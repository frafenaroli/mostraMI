// Fills public/sedi.json ({ "<sede>": { lat, lng, indirizzo } }) with the
// coordinates of every venue in public/mostre.json, via OpenStreetMap's Nominatim.
// Only venues that are missing, or whose address changed, are looked up, so a
// hand-corrected position is kept. Saves after each venue: safe to re-run.
//
// Run with: npm run geocode
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const SEDI_PATH = join(PUBLIC, 'sedi.json');
const PAUSE_MS = 1200; // Nominatim allows at most one request per second.
const ATTEMPTS = 3;
const VIEWBOX = '9.03,45.56,9.30,45.35'; // Milan: west, north, east, south

const { exhibits } = JSON.parse(readFileSync(join(PUBLIC, 'mostre.json'), 'utf8'));
const sedi = existsSync(SEDI_PATH) ? JSON.parse(readFileSync(SEDI_PATH, 'utf8')) : {};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function search(query) {
  const params = new URLSearchParams({
    format: 'jsonv2', limit: '10', addressdetails: '1', bounded: '1', viewbox: VIEWBOX, 'accept-language': 'it', q: `${query}, Milano`,
  });
  for (let attempt = 1; ; attempt++) {
    await sleep(PAUSE_MS * attempt ** 2);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
        headers: { 'User-Agent': 'exhibition-map-geocoder/1.0' },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      // The search box also covers nearby towns, which share many street names.
      const hits = (await res.json()).filter((hit) => hit.address?.city === 'Milano');
      return hits.find(isPrecise) ?? hits[0] ?? null;
    } catch (error) {
      if (attempt === ATTEMPTS) throw error;
    }
  }
}

// A whole street or square is only a rough position for a numbered address.
const isPrecise = (hit) => Boolean(hit) && hit.category !== 'highway' && hit.category !== 'boundary'
  && !['square', 'suburb', 'quarter', 'neighbourhood', 'postcode'].includes(hit.type);

// Venues at a shared address (Brera, Palazzo Reale) are told apart by name.
const isShared = (sede, indirizzo) => exhibits.some((e) => e.indirizzo === indirizzo && e.sede !== sede);

const MAX_GAP_M = 1000;
function distance(a, b) {
  const north = (a.lat - b.lat) * 111200;
  const east = (a.lon - b.lon) * 78000; // metres per degree at Milan's latitude
  return Math.hypot(north, east);
}

async function locate(sede, indirizzo) {
  const street = indirizzo.split(',')[0];
  const byAddress = await search(street);
  if (isPrecise(byAddress) && /\d/.test(street) && !isShared(sede, indirizzo)) return { hit: byAddress, rough: false };
  // A name alone can match the wrong place, so it must agree with the address.
  const byName = await search(sede);
  if (isPrecise(byName) && (!byAddress || distance(byName, byAddress) < MAX_GAP_M)) return { hit: byName, rough: false };
  const hit = byAddress ?? byName;
  return hit && { hit, rough: !isPrecise(byAddress) };
}

const todo = new Map();
for (const { sede, indirizzo } of exhibits) {
  if (sedi[sede]?.indirizzo !== indirizzo) todo.set(sede, indirizzo);
}

const failed = [];
for (const [sede, indirizzo] of todo) {
  try {
    const found = await locate(sede, indirizzo);
    if (!found) throw new Error('not found');
    const { hit, rough } = found;
    sedi[sede] = { lat: Number(Number(hit.lat).toFixed(6)), lng: Number(Number(hit.lon).toFixed(6)), indirizzo };
    const sorted = Object.fromEntries(Object.entries(sedi).sort(([a], [b]) => a.localeCompare(b, 'it')));
    writeFileSync(SEDI_PATH, `${JSON.stringify(sorted, null, 2)}\n`);
    console.log(`${rough ? '⚠ approximate' : '✓'} ${sede} (${indirizzo}) → ${hit.display_name}`);
  } catch (error) {
    failed.push(sede);
    console.error(`✗ ${sede} (${indirizzo}): ${error.message}`);
  }
}

console.log(`\n${todo.size - failed.length} of ${todo.size} venues located, ${failed.length} missing.`);
if (failed.length) process.exitCode = 1;

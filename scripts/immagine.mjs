#!/usr/bin/env node
/* Adds one featured image to public/immagini.json.
 *
 *   npm run immagine -- <exhibit id> <image url or file> --pagina <source page>
 *   npm run immagine -- "sede:<exact sede>" <image url or file> --pagina <source page> --autore "…" --licenza "CC BY-SA 4.0"
 *   npm run immagine -- categoria:<tema> <image url or file> --pagina <source page> --autore "…" --licenza "CC BY-SA 4.0"
 *
 * Optional: --fuoco "50% 20%" sets the crop's focus (CSS object-position).
 * Saves a reduced copy in public/immagini/ and the photo's main colour as
 * OKLCH [hue, chroma], or null when the photo has no clear colour.
 * It also saves a thumbnail in public/immagini/mini/, used by cards and lists;
 * `npm run immagine -- --mini` rebuilds the missing ones.
 * Look at the image before adding it: many pages return a logo, a default
 * picture or another show's photo.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import sharp from 'sharp';

const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const JSON_PATH = join(PUBLIC, 'immagini.json');

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: { pagina: { type: 'string' }, autore: { type: 'string' }, licenza: { type: 'string' }, fuoco: { type: 'string' }, mini: { type: 'boolean' } },
});

// Enough for a 100px square at 2.6x; the crop is left to CSS, which knows the focus.
async function miniatura(file) {
  const out = join(PUBLIC, file.replace('immagini/', 'immagini/mini/'));
  mkdirSync(dirname(out), { recursive: true });
  await sharp(join(PUBLIC, file)).resize({ width: 264, height: 264, fit: 'outside', withoutEnlargement: true }).webp({ quality: 74 }).toFile(out);
}

if (opt.mini) {
  const files = Object.values(JSON.parse(readFileSync(JSON_PATH, 'utf8'))).flatMap((g) => Object.values(g)).map((i) => i.file);
  const missing = [...new Set(files)].filter((f) => !existsSync(join(PUBLIC, f.replace('immagini/', 'immagini/mini/'))));
  await Promise.all(missing.map(miniatura));
  console.log(`✓ ${missing.length} thumbnails`);
  process.exit(0);
}

const [key, origin] = positionals;
if (!key || !origin || !opt.pagina) {
  console.error('Usage: npm run immagine -- <id | sede:name | categoria:tema> <url | file> --pagina <source page>');
  process.exit(1);
}

async function load(from) {
  if (!/^https?:/.test(from)) return readFileSync(from);
  const res = await fetch(from, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; exhibition-image-fetcher/1.0)' } });
  if (!res.ok) throw new Error(`${from}: HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

function toOklch(r, g, b) {
  const [R, G, B] = [r, g, b].map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, bb), ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360];
}

// The hue that covers most of the photo, weighted by how vivid it is.
export async function mainColour(buffer) {
  const { data } = await sharp(buffer).resize(120, 120, { fit: 'inside' }).flatten({ background: '#fff' })
    .toColourspace('srgb').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = [];
  for (let i = 0; i < data.length; i += 3) px.push(toOklch(data[i], data[i + 1], data[i + 2]));
  const coloured = px.filter(([L, C]) => C > 0.035 && L > 0.15 && L < 0.95);
  if (coloured.length < px.length * 0.08) return null;
  const bins = new Array(36).fill(0);
  for (const [, C, H] of coloured) bins[Math.floor(H / 10) % 36] += C;
  const score = bins.map((v, i) => v + 0.6 * (bins[(i + 35) % 36] + bins[(i + 1) % 36]));
  const centre = score.indexOf(Math.max(...score)) * 10 + 5;
  let x = 0, y = 0, c2 = 0, w = 0;
  for (const [, C, H] of coloured) {
    if (Math.abs(((H - centre + 540) % 360) - 180) >= 20) continue;
    x += C * Math.cos((H * Math.PI) / 180);
    y += C * Math.sin((H * Math.PI) / 180);
    c2 += C * C;
    w += C;
  }
  return [Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360), Number(Math.min(c2 / w, 0.13).toFixed(3))];
}

const input = await load(origin);
const slug = key.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
const file = `immagini/${slug}.webp`;
mkdirSync(join(PUBLIC, 'immagini'), { recursive: true });
await sharp(input).rotate().flatten({ background: '#fff' }).resize({ width: 1100, height: 1100, fit: 'inside', withoutEnlargement: true })
  .webp({ quality: 78 }).toFile(join(PUBLIC, file));
await miniatura(file);

const db = existsSync(JSON_PATH) ? JSON.parse(readFileSync(JSON_PATH, 'utf8')) : { mostre: {}, sedi: {}, categorie: {} };
const entry = { file, pagina: opt.pagina, colore: await mainColour(input) };
for (const k of ['autore', 'licenza', 'fuoco']) if (opt[k]) entry[k] = opt[k];
const [, tipo, nome] = key.match(/^(sede|categoria):(.+)$/) ?? [null, 'mostra', key];
db[{ mostra: 'mostre', sede: 'sedi', categoria: 'categorie' }[tipo]][nome] = entry;
writeFileSync(JSON_PATH, `${JSON.stringify(db, null, 2)}\n`);
console.log(`✓ ${key} → ${file}, colore ${JSON.stringify(entry.colore)}`);

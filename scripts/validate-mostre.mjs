// Validates public/mostre.json against the data contract used by the app.
// Exit code 1 on any structural error (so CI blocks a broken publish);
// stale-content issues (ended shows, low count) are printed as warnings only.
//
// Run with: npm run validate
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { LUOGO_LABELS, TEMA_LABELS } from '../src/lib/exhibits.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_PATH = join(ROOT, 'public', 'mostre.json');

const ORARI_PATH = join(ROOT, 'public', 'orari.json');
const IMMAGINI_PATH = join(ROOT, 'public', 'immagini.json');
const SEDI_PATH = join(ROOT, 'public', 'sedi.json');

const LUOGO = Object.keys(LUOGO_LABELS);
const TEMA = Object.keys(TEMA_LABELS);
const REQUIRED = [
  'id', 'name', 'luogo', 'sede', 'tema', 'abbonamentoLombardia', 'beneFai',
  'descrizioneBreve', 'descrizioneLunga', 'dataInizio', 'dataFine',
  'indirizzo', 'sitoWeb', 'fonteUrl',
];
const MIN_ENTRIES = 70;

const errors = [];
const warnings = [];

let data;
let sedi;
let orari;
try {
  data = JSON.parse(readFileSync(DATA_PATH, 'utf8'));
} catch (e) {
  console.error(`✗ public/mostre.json is not valid JSON: ${e.message}`);
  process.exit(1);
}
try {
  sedi = JSON.parse(readFileSync(SEDI_PATH, 'utf8'));
} catch (e) {
  console.error(`✗ public/sedi.json is not valid JSON: ${e.message}`);
  process.exit(1);
}
try {
  orari = JSON.parse(readFileSync(ORARI_PATH, 'utf8'));
} catch (e) {
  console.error(`✗ public/orari.json is not valid JSON: ${e.message}`);
  process.exit(1);
}

if (!Array.isArray(data.exhibits)) {
  console.error('✗ "exhibits" must be an array.');
  process.exit(1);
}
if (typeof data.generatedAt !== 'string' || Number.isNaN(Date.parse(data.generatedAt))) {
  errors.push('"generatedAt" must be an ISO date string.');
}

const today = new Date();
const ids = new Set();
const isPermanent = (e) => ['museo', 'mostra-permanente', 'monumento'].includes(e.luogo)
  || new Date(e.dataFine).getUTCFullYear() >= 2099;

for (const [i, e] of data.exhibits.entries()) {
  const at = `exhibits[${i}]${e && e.id ? ` (${e.id})` : ''}`;
  for (const f of REQUIRED) {
    if (e[f] === undefined || e[f] === null || e[f] === '') errors.push(`${at}: missing "${f}".`);
  }
  if (e.id) {
    if (ids.has(e.id)) errors.push(`${at}: duplicate id.`);
    ids.add(e.id);
  }
  if (e.luogo && !LUOGO.includes(e.luogo)) errors.push(`${at}: invalid luogo "${e.luogo}".`);
  if (e.tema && !TEMA.includes(e.tema)) errors.push(`${at}: invalid tema "${e.tema}".`);
  if (typeof e.abbonamentoLombardia !== 'boolean') errors.push(`${at}: abbonamentoLombardia must be true/false.`);
  if (typeof e.beneFai !== 'boolean') errors.push(`${at}: beneFai must be true/false.`);
  const start = new Date(e.dataInizio);
  const end = new Date(e.dataFine);
  if (Number.isNaN(start.getTime())) errors.push(`${at}: dataInizio is not a valid date.`);
  if (Number.isNaN(end.getTime())) errors.push(`${at}: dataFine is not a valid date.`);
  if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && start >= end) {
    errors.push(`${at}: dataInizio must be before dataFine.`);
  }
  // Stale content -> warning, not a hard failure.
  if (!Number.isNaN(end.getTime()) && !isPermanent(e) && end < today) {
    warnings.push(`${at}: exhibition ended on ${e.dataFine} — consider pruning.`);
  }
}

// A venue without coordinates is only missing from the map -> warning.
for (const sede of new Set(data.exhibits.map((e) => e.sede))) {
  if (sede && !sedi[sede]) warnings.push(`"${sede}" has no coordinates in sedi.json — run npm run geocode.`);
}
for (const [sede, { lat, lng }] of Object.entries(sedi)) {
  if (!(lat > 45.35 && lat < 45.56 && lng > 9.03 && lng < 9.3)) errors.push(`sedi.json: "${sede}" is not in Milan (${lat}, ${lng}).`);
}

// Opening hours: wrong ones would mislead the "Aperti ora" filter -> error.
const FASCIA = /^([01]\d|2[0-3]):[0-5]\d-(([01]\d|2[0-3]):[0-5]\d|24:00)$/;
const HOURS_MAX_AGE_DAYS = 180;
const oldHours = [];
for (const [sede, o] of Object.entries(orari)) {
  const at = `orari.json: "${sede}"`;
  if (!Array.isArray(o.settimana) || o.settimana.length !== 7) {
    errors.push(`${at}: "settimana" must have 7 entries, Monday to Sunday.`);
    continue;
  }
  for (const text of o.settimana) {
    const ok = typeof text === 'string' && (text === '' || text.split(',').every((f) => FASCIA.test(f.trim()) && f.trim().slice(0, 5) < f.trim().slice(6)));
    if (!ok) errors.push(`${at}: invalid hours "${text}".`);
  }
  for (const day of o.chiusure ?? []) {
    if (!/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(day)) errors.push(`${at}: invalid closing day "${day}" (use MM-DD).`);
  }
  if (o.finoAl && new Date(o.finoAl) < today) warnings.push(`${at}: seasonal hours ended on ${o.finoAl}.`);
  for (const period of o.chiusureTemporanee ?? []) {
    const [from, to] = period.split('/');
    if (!/^\d{4}-\d\d-\d\d\/\d{4}-\d\d-\d\d$/.test(period) || from > to) errors.push(`${at}: invalid period "${period}" (use YYYY-MM-DD/YYYY-MM-DD).`);
  }
  if (!o.fonte) errors.push(`${at}: missing "fonte".`);
  if (o.verificato !== null && Number.isNaN(Date.parse(o.verificato))) errors.push(`${at}: "verificato" must be a date, or null.`);
  if (!o.verificato || today - new Date(o.verificato) > HOURS_MAX_AGE_DAYS * 86400000) oldHours.push(sede);
}
const noHours = [...new Set(data.exhibits.map((e) => e.sede))].filter((sede) => !orari[sede]);
if (noHours.length) warnings.push(`${noHours.length} venues have no opening hours in orari.json: ${noHours.join(', ')}.`);
if (oldHours.length) warnings.push(`${oldHours.length} venues have hours never checked on the official site, or over ${HOURS_MAX_AGE_DAYS} days ago: ${oldHours.join(', ')}.`);

// Featured images: every entry needs its file and source page -> error.
const immagini = JSON.parse(readFileSync(IMMAGINI_PATH, 'utf8'));
const knownIds = new Set(data.exhibits.map((e) => e.id));
for (const [key, img] of [...Object.entries(immagini.mostre), ...Object.entries(immagini.sedi), ...Object.entries(immagini.categorie)]) {
  if (!img.file || !existsSync(join(ROOT, 'public', img.file))) errors.push(`immagini.json: "${key}" has no file ${img.file}.`);
  else if (!existsSync(join(ROOT, 'public', img.file.replace('immagini/', 'immagini/mini/')))) errors.push(`immagini.json: "${key}" has no thumbnail — run npm run immagine -- --mini.`);
  if (!URL.canParse(img.pagina)) errors.push(`immagini.json: "${key}" needs the source page in "pagina".`);
}
for (const id of Object.keys(immagini.mostre)) if (!knownIds.has(id)) warnings.push(`immagini.json: "${id}" is no longer in mostre.json — delete it and its file.`);
const sediNote = new Set(data.exhibits.map((e) => e.sede));
for (const sede of Object.keys(immagini.sedi)) if (!sediNote.has(sede)) warnings.push(`immagini.json: venue "${sede}" is no longer in mostre.json.`);
const noImage = data.exhibits.filter((e) => !isPermanent(e) && !immagini.mostre[e.id]).map((e) => e.id);
if (noImage.length) warnings.push(`${noImage.length} shows have no image of their own (they show their venue, or the stock photo of their tema): ${noImage.join(', ')}.`);

if (data.exhibits.length < MIN_ENTRIES) {
  warnings.push(`only ${data.exhibits.length} entries (target is at least ${MIN_ENTRIES}).`);
}

for (const w of warnings) console.warn(`⚠ ${w}`);

if (errors.length) {
  for (const err of errors) console.error(`✗ ${err}`);
  console.error(`\n✗ mostre.json validation failed: ${errors.length} error(s).`);
  process.exit(1);
}

console.log(`✓ mostre.json is valid — ${data.exhibits.length} entries${warnings.length ? `, ${warnings.length} warning(s)` : ''}.`);

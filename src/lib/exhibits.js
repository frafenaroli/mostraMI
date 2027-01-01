import { statoOrario } from './orari.js';

// Data contract: public/mostre.json, published on GitHub Pages and refreshed on
// demand via the /update-mostre skill. Shape: { generatedAt, exhibits: [...] }.
// Valid `luogo`/`tema` values are the keys of LUOGO_LABELS / TEMA_LABELS below
// (also enforced by scripts/validate-mostre.mjs).

export const LUOGO_LABELS = {
  mostra: 'Mostra',
  museo: 'Museo',
  'mostra-permanente': 'Mostra permanente',
  galleria: 'Galleria',
  installazione: 'Installazione',
  monumento: 'Monumento',
  altro: 'Altro',
};

export const TEMA_LABELS = {
  arte: 'Arte',
  scienza: 'Scienza',
  fotografia: 'Fotografia',
  design: 'Design',
  storia: 'Storia',
  architettura: 'Architettura',
  altro: 'Altro',
};

// One dot colour per luogo type. Shows take the brand red, the others stay quieter.
export const LUOGO_DOTS = {
  mostra: '#C4262E',
  museo: '#8C6A55',
  galleria: '#5C7F47',
  'mostra-permanente': '#3F8A86',
  installazione: '#9C7A2A',
  monumento: '#4E6FAD',
  altro: '#7A7380',
};

// Per-luogo tints: accent (map pins) keeps at least 5:1 against white; ink is
// the scheda's colour when there is no photo.
export const LUOGO_TINTS = {
  mostra: { accent: '#C4262E', ink: '#552529' },
  museo: { accent: '#896853', ink: '#4C3A2E' },
  galleria: { accent: '#4F7A3E', ink: '#2C4522' },
  'mostra-permanente': { accent: '#377875', ink: '#265452' },
  installazione: { accent: '#886A25', ink: '#604B1A' },
  monumento: { accent: '#4C6DA9', ink: '#263654' },
  altro: { accent: '#726C78', ink: '#3D3A40' },
};

// Threshold for the "ultimi giorni" badge, in days-until-dataFine.
const ULTIMI_GIORNI_SOGLIA = 14;

// Luoghi that are permanent institutions/collections rather than time-boxed
// shows: their date range is not meaningful, so we label them "Permanente".
const PERMANENT_LUOGHI = new Set(['museo', 'mostra-permanente', 'monumento']);

// An entry is "permanent" when its luogo is an institution type, or when its
// dataFine uses the far-future placeholder (e.g. a permanent installation that
// still carries a real opening date, like Kiefer's Sette Palazzi Celesti).
export function isPermanent(exhibit) {
  if (PERMANENT_LUOGHI.has(exhibit.luogo)) return true;
  const end = new Date(exhibit.dataFine);
  return !Number.isNaN(end.getTime()) && end.getUTCFullYear() >= 2099;
}

export function getPeriodo(exhibit, today = new Date()) {
  const start = new Date(exhibit.dataInizio);
  const end = new Date(exhibit.dataFine);
  const msPerDay = 1000 * 60 * 60 * 24;
  if (today < start) return 'in-arrivo';
  const daysUntilEnd = Math.ceil((end - today) / msPerDay);
  if (daysUntilEnd <= ULTIMI_GIORNI_SOGLIA) return 'ultimi-giorni';
  return 'in-corso';
}

// Search Google Maps by venue name + address (not the bare street address),
// so it resolves to the actual place/POI instead of a point on the street.
export function buildMapsUrl(sede, indirizzo) {
  const query = [sede, indirizzo].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export const MS_PER_DAY = 1000 * 60 * 60 * 24;

// "17 feb", plus the year when the date is far enough away to be ambiguous.
function shortDate(d, today) {
  const opts = { day: 'numeric', month: 'short' };
  if (Math.abs(d - today) > 300 * MS_PER_DAY) opts.year = 'numeric';
  return d.toLocaleDateString('it-IT', opts).replace('.', '');
}

function plural(n, one, many) {
  return n === 1 ? one : `${n} ${many}`;
}

// Everything the timeline needs: how far the show has run, the short dates
// either side, and a countdown line ("Chiude tra 61 giorni").
function timelineFor(exhibit, permanent, today) {
  if (permanent) return { state: 'perm', pct: 0, when: 'Permanente', countdown: null };
  const start = new Date(exhibit.dataInizio);
  const end = new Date(exhibit.dataFine);
  const startShort = shortDate(start, today);
  const endShort = shortDate(end, today);
  if (today < start) {
    const days = Math.ceil((start - today) / MS_PER_DAY);
    return {
      state: 'soon', pct: 0, startShort, endShort, when: `Dal ${startShort}`,
      countdown: days <= 1 ? 'Apre domani' : `Apre tra ${days} giorni`,
    };
  }
  const total = Math.max(end - start, MS_PER_DAY);
  const pct = Math.min(1, Math.max(0, (today - start) / total));
  const daysLeft = Math.ceil((end - today) / MS_PER_DAY);
  let countdown;
  if (daysLeft <= 0) countdown = 'Ultimo giorno';
  else if (daysLeft === 1) countdown = 'Chiude domani';
  else countdown = `Chiude tra ${plural(daysLeft, 'un giorno', 'giorni')}`;
  return { state: 'run', pct, startShort, endShort, when: `Fino al ${endShort}`, countdown };
}

// Decorates a raw exhibit with derived display data: periodo, labels, timeline.
export function decorateExhibit(exhibit, today = new Date()) {
  const periodo = getPeriodo(exhibit, today);
  const permanent = isPermanent(exhibit);
  const luogoLabel = LUOGO_LABELS[exhibit.luogo] || exhibit.luogo;
  const temaLabel = TEMA_LABELS[exhibit.tema] || exhibit.tema;
  return {
    ...exhibit,
    // For display: a word joiner keeps ranges like 1926-2026 on one line.
    titolo: exhibit.name.replace(/(\d)-(?=\d)/g, '$1-\u2060'),
    periodo,
    isPermanent: permanent,
    isUltimiGiorni: !permanent && periodo === 'ultimi-giorni',
    isInArrivo: !permanent && periodo === 'in-arrivo',
    meta: `${luogoLabel} · ${temaLabel}`,
    dot: LUOGO_DOTS[exhibit.luogo] || LUOGO_DOTS.altro,
    timeline: timelineFor(exhibit, permanent, today),
    mapsUrl: buildMapsUrl(exhibit.sede, exhibit.indirizzo),
  };
}

export const SORT_OPTIONS = [
  { key: 'scadenza', label: 'Scadenza', summary: 'per scadenza' },
  { key: 'alfabetico', label: 'Alfabetico', summary: 'in ordine alfabetico' },
];
export const DEFAULT_SORT = 'scadenza';

// "159 risultati, per scadenza". Permanent places alone have no closing date to sort by.
export function resultsLabel(list, sortKey) {
  const count = list.length === 1 ? '1 risultato' : `${list.length} risultati`;
  if (list.length < 2 || (sortKey === 'scadenza' && list.every((e) => e.isPermanent))) return count;
  return `${count}, ${SORT_OPTIONS.find((o) => o.key === sortKey).summary}`;
}

const PERIODO_RANK = { 'ultimi-giorni': 0, 'in-corso': 1, 'in-arrivo': 2 };

export function sortExhibits(list, sortKey) {
  if (sortKey === 'alfabetico') return [...list].sort((a, b) => a.name.localeCompare(b.name, 'it'));
  // What closes first, then what opens first, then the permanent places.
  const key = (e) => (e.isPermanent ? [3, e.name] : [PERIODO_RANK[e.periodo], e.isInArrivo ? e.dataInizio : e.dataFine]);
  return [...list].sort((a, b) => {
    const [ra, ka] = key(a);
    const [rb, kb] = key(b);
    return ra - rb || ka.localeCompare(kb, 'it');
  });
}

// Running today (or permanent) and at a venue whose known hours include `now`.
export function isOpenNow(exhibit, now = new Date()) {
  if (!exhibit.isPermanent) {
    if (exhibit.isInArrivo || now >= new Date(exhibit.dataFine).getTime() + MS_PER_DAY) return false;
  }
  return statoOrario(exhibit.orari, now).aperto === true;
}

export function matchesFilters(exhibit, filters, now) {
  const { luogo, temi, abbonamento, fai, periodo, aperti } = filters;
  if (luogo !== 'tutti' && exhibit.luogo !== luogo) return false;
  if (temi.length && !temi.includes(exhibit.tema)) return false;
  if (abbonamento && !exhibit.abbonamentoLombardia) return false;
  if (fai && !exhibit.beneFai) return false;
  if (periodo !== 'tutti' && exhibit.periodo !== periodo) return false;
  if (aperti && !isOpenNow(exhibit, now)) return false;
  return true;
}

export const EMPTY_FILTERS = { luogo: 'tutti', temi: [], abbonamento: false, fai: false, periodo: 'tutti', aperti: false };

export function filtersFromParams(params) {
  const filters = { ...EMPTY_FILTERS };
  if (params.get('luogo')) filters.luogo = params.get('luogo');
  if (params.get('periodo')) filters.periodo = params.get('periodo');
  if (params.get('abbonamento')) filters.abbonamento = true;
  if (params.get('fai')) filters.fai = true;
  if (params.get('aperti')) filters.aperti = true;
  if (params.get('tema')) filters.temi = params.get('tema').split(',');
  return filters;
}

// The reverse of filtersFromParams. Parameters in `base` that are not filters are kept.
export function filtersToParams(filters, base) {
  const params = new URLSearchParams(base);
  const set = (key, value) => (value ? params.set(key, value) : params.delete(key));
  set('luogo', filters.luogo !== 'tutti' && filters.luogo);
  set('periodo', filters.periodo !== 'tutti' && filters.periodo);
  set('abbonamento', filters.abbonamento && '1');
  set('fai', filters.fai && '1');
  set('aperti', filters.aperti && '1');
  set('tema', filters.temi.join(','));
  return params;
}

export function countActiveFilters(filters) {
  return (
    filters.temi.length +
    (filters.abbonamento ? 1 : 0) +
    (filters.fai ? 1 : 0) +
    (filters.aperti ? 1 : 0) +
    (filters.periodo !== 'tutti' ? 1 : 0) +
    (filters.luogo !== 'tutti' ? 1 : 0)
  );
}

export const ARCHIVE_DEFAULT_TITLE = 'Tutte le mostre';

// Plural section labels, used for the archive heading when a single luogo is the
// only active filter (matches the home page's "Musei" wording).
const LUOGO_PLURAL_LABELS = {
  mostra: 'Mostre',
  museo: 'Musei',
  'mostra-permanente': 'Mostre permanenti',
  galleria: 'Gallerie',
  installazione: 'Installazioni',
  monumento: 'Monumenti',
  altro: 'Altro',
};

const PERIODO_TITLES = { 'in-corso': 'In corso', 'in-arrivo': 'In arrivo', 'ultimi-giorni': 'Ultimi giorni' };

// Contextual heading for the archive page. When the active filters name exactly
// one facet (e.g. arriving from the "Abbonamento Musei Lombardia" banner or a
// home section), label the list after that section; when nothing is filtered or
// several facets are combined, it is the full/mixed set — "Tutte le mostre".
export function archiveTitle(filters) {
  if (countActiveFilters(filters) !== 1) return ARCHIVE_DEFAULT_TITLE;
  if (filters.abbonamento) return 'Abbonamento Musei Lombardia';
  if (filters.fai) return 'Bene FAI';
  if (filters.aperti) return 'Aperti ora';
  if (filters.periodo !== 'tutti') return PERIODO_TITLES[filters.periodo] || ARCHIVE_DEFAULT_TITLE;
  if (filters.luogo !== 'tutti') return LUOGO_PLURAL_LABELS[filters.luogo] || LUOGO_LABELS[filters.luogo] || ARCHIVE_DEFAULT_TITLE;
  if (filters.temi.length === 1) return TEMA_LABELS[filters.temi[0]] || ARCHIVE_DEFAULT_TITLE;
  return ARCHIVE_DEFAULT_TITLE;
}

export function matchesQuery(exhibit, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    exhibit.name.toLowerCase().includes(q) ||
    exhibit.tema.toLowerCase().includes(q) ||
    exhibit.sede.toLowerCase().includes(q) ||
    LUOGO_LABELS[exhibit.luogo].toLowerCase().includes(q)
  );
}

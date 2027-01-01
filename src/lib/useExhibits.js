import { useEffect, useState } from 'react';
import { decorateExhibit } from './exhibits';

const DATA_URL = `${import.meta.env.BASE_URL}mostre.json`;
const SEDI_URL = `${import.meta.env.BASE_URL}sedi.json`;
const ORARI_URL = `${import.meta.env.BASE_URL}orari.json`;

// Venue coordinates and opening hours: without them the rest still works.
function loadOptional(url) {
  return fetch(url).then((res) => (res.ok ? res.json() : {})).catch(() => ({}));
}

// Loads mostre.json (published on GitHub Pages, refreshed weekly by the ingest
// agent) and decorates every exhibit with derived display data.
export function useExhibits() {
  const [state, setState] = useState({ status: 'loading', exhibits: [], generatedAt: null, error: null });

  useEffect(() => {
    let cancelled = false;
    const mostre = fetch(DATA_URL).then((res) => {
      if (!res.ok) throw new Error(`mostre.json: HTTP ${res.status}`);
      return res.json();
    });
    Promise.all([mostre, loadOptional(SEDI_URL), loadOptional(ORARI_URL)])
      .then(([data, sedi, orari]) => {
        if (cancelled) return;
        const today = new Date();
        const exhibits = data.exhibits.map((e) => ({ ...decorateExhibit(e, today), posizione: sedi[e.sede], orari: orari[e.sede] }));
        setState({ status: 'ready', exhibits, generatedAt: data.generatedAt, error: null });
      })
      .catch((error) => {
        if (cancelled) return;
        setState({ status: 'error', exhibits: [], generatedAt: null, error });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

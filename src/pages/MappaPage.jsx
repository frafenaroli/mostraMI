import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useExhibitsData } from '../lib/ExhibitsContext';
import { useFilters } from '../lib/useFilters';
import { useNow } from '../lib/useNow';
import { PageShell } from '../components/PageShell';
import { IconButton } from '../components/IconButton';
import { ViewSwitch } from '../components/ViewSwitch';
import { FiltersButton } from '../components/ListToolbar';
import { FilterSheet } from '../components/FilterSheet';
import { ExhibitMap } from '../components/ExhibitMap';
import { PlacePanel } from '../components/PlacePanel';
import { countActiveFilters, filtersToParams, matchesFilters } from '../lib/exhibits';
import { groupByPlace, isOnMap } from '../lib/mappa';
import styles from './MappaPage.module.css';

const NO_INSET = { left: 0, bottom: 0 };

export default function MappaPage() {
  const { status, exhibits } = useExhibitsData();
  const { filters, setFilters, searchParams, setSearchParams } = useFilters();
  const now = useNow(filters.aperti);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedKey, setSelectedKey] = useState(null);
  const [inset, setInset] = useState(NO_INSET);
  const panelRef = useRef(null);

  // Choosing a periodo, or what is open now, already says whether upcoming shows are wanted.
  const canInclude = filters.periodo === 'tutti' && !filters.aperti;
  const conInArrivo = canInclude && searchParams.get('arrivo') === '1';
  const activeFilterCount = countActiveFilters(filters);

  const shown = useMemo(
    () => exhibits.filter((e) => matchesFilters(e, filters, now) && isOnMap(e, filters, conInArrivo)),
    [exhibits, filters, conInArrivo, now],
  );
  const places = useMemo(() => groupByPlace(shown), [shown]);
  const missing = shown.filter((e) => !e.posizione).length;
  const selected = places.find((p) => p.key === selectedKey);

  useLayoutEffect(() => {
    if (!selected) {
      setInset(NO_INSET);
      return;
    }
    // On phones the panel covers the bottom of the map; on wide screens its left side.
    const { offsetLeft, offsetWidth, offsetHeight } = panelRef.current;
    const wide = window.matchMedia('(min-width: 900px)').matches;
    setInset(wide ? { left: offsetLeft + offsetWidth, bottom: 0 } : { left: 0, bottom: offsetHeight });
  }, [selected]);

  function toggleInArrivo() {
    const next = new URLSearchParams(searchParams);
    if (conInArrivo) next.delete('arrivo');
    else next.set('arrivo', '1');
    setSearchParams(next, { replace: true });
  }

  const listQuery = filtersToParams(filters).toString();
  const luoghi = places.length === 1 ? '1 luogo' : `${places.length} luoghi`;

  return (
    <PageShell>
      <div className={styles.page}>
        <div className={styles.topRow}>
          <IconButton icon="back" to="/" label="Torna alla home" />
          <h1 className={styles.title}>Mappa</h1>
          <ViewSwitch to={`/mostre${listQuery ? `?${listQuery}` : ''}`} icon="list" label="Elenco" />
        </div>

        <div className={styles.bar}>
          <p className={styles.count} role="status">
            {status === 'loading' && 'Caricamento…'}
            {status === 'error' && 'Non riesco a caricare le mostre'}
            {status === 'ready' && luoghi}
            {missing > 0 && ` · ${missing} senza posizione`}
          </p>
          <FiltersButton count={activeFilterCount + (conInArrivo ? 1 : 0)} onClick={() => setSheetOpen(true)} />
        </div>

        <div className={styles.frame}>
          <ExhibitMap
            places={places}
            fitKey={listQuery}
            selectedKey={selected?.key}
            onSelect={setSelectedKey}
            inset={inset}
          />
          {selected && <PlacePanel key={selected.key} ref={panelRef} place={selected} onClose={() => setSelectedKey(null)} />}
          {status === 'ready' && places.length === 0 && (
            <p className={styles.empty}>Nessun luogo con questi filtri.</p>
          )}
        </div>
      </div>

      <FilterSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        filters={filters}
        onChange={setFilters}
        onClear={() => setSearchParams({}, { replace: true })}
        resultsCount={shown.length}
        inArrivo={canInclude ? { active: conInArrivo, onToggle: toggleInArrivo } : undefined}
      />
    </PageShell>
  );
}

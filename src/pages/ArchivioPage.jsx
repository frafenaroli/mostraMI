import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useExhibitsData } from '../lib/ExhibitsContext';
import { useFilters } from '../lib/useFilters';
import { useNow } from '../lib/useNow';
import { PageShell } from '../components/PageShell';
import { IconButton } from '../components/IconButton';
import { ViewSwitch } from '../components/ViewSwitch';
import { ListToolbar } from '../components/ListToolbar';
import { ResultsList } from '../components/ResultsList';
import { FilterSheet } from '../components/FilterSheet';
import { EmptyState } from '../components/EmptyState';
import { Pill } from '../components/Pill';
import { DEFAULT_SORT, EMPTY_FILTERS, matchesFilters, sortExhibits, countActiveFilters, archiveTitle, filtersToParams, resultsLabel } from '../lib/exhibits';
import styles from './ArchivioPage.module.css';

const PAGE_SIZE = 12;

export default function ArchivioPage() {
  const { status, exhibits } = useExhibitsData();
  const { filters, setFilters } = useFilters();
  const now = useNow(filters.aperti);
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [sheetOpen, setSheetOpen] = useState(false);

  const filtered = useMemo(
    () => sortExhibits(exhibits.filter((e) => matchesFilters(e, filters, now)), sort),
    [exhibits, filters, sort, now],
  );
  const visible = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > visibleCount;

  // Infinite scroll: load the next cards a screen before the end of the list.
  // The button stays for browsers and keyboards that don't trigger it.
  const moreRef = useRef(null);
  useEffect(() => {
    if (!hasMore || !moreRef.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisibleCount((c) => c + PAGE_SIZE);
    }, { rootMargin: '0px 0px 800px 0px' });
    observer.observe(moreRef.current);
    return () => observer.disconnect();
  }, [hasMore, visibleCount, status]);

  const activeFilterCount = countActiveFilters(filters);
  const mapQuery = filtersToParams(filters).toString();

  function handleFiltersChange(next) {
    setFilters(next);
    setVisibleCount(PAGE_SIZE);
  }
  function handleClear() {
    setFilters(EMPTY_FILTERS);
    setVisibleCount(PAGE_SIZE);
  }

  if (status === 'loading') return null;

  return (
    <PageShell>
      <div className={styles.topRow}>
        <IconButton icon="back" to="/" label="Torna alla home" />
        <h1 className={styles.title}>{archiveTitle(filters)}</h1>
        <ViewSwitch to={`/mappa${mapQuery ? `?${mapQuery}` : ''}`} icon="map" label="Mappa" />
      </div>

      <ListToolbar
        countLabel={resultsLabel(filtered, sort)}
        activeFilterCount={activeFilterCount}
        onToggleFilters={() => setSheetOpen(true)}
      />

      {visible.length > 0 && <ResultsList items={visible} />}

      {hasMore && (
        <div ref={moreRef} className={styles.loadMoreRow}>
          <Pill variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>Mostra altre</Pill>
        </div>
      )}

      {filtered.length === 0 && (
        <EmptyState iconName="searchX" title="Nessun risultato con questi filtri" desc="Prova a togliere qualche filtro per vedere più mostre.">
          <Pill variant="outline" small onClick={handleClear}>Cancella filtri</Pill>
          <Pill as={Link} to="/" variant="primary" small>Torna alla home</Pill>
        </EmptyState>
      )}

      <FilterSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        filters={filters}
        onChange={handleFiltersChange}
        onClear={handleClear}
        sort={sort}
        onSort={setSort}
        resultsCount={filtered.length}
      />
    </PageShell>
  );
}

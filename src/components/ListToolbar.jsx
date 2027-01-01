import styles from './ListToolbar.module.css';
import { Icon } from '../icons/Icon';
import { SORT_OPTIONS, SORT_LABELS } from '../lib/exhibits';

export function FiltersButton({ count, onClick }) {
  return (
    <button type="button" className={`press ${styles.filtriBtn} ${count ? styles.active : ''}`} onClick={onClick}>
      <Icon name="filter" size={16} />
      Filtri
      {count > 0 && <span className={styles.filtriBadge}>{count}</span>}
    </button>
  );
}

export function ListToolbar({ countLabel, sort, onCycleSort, activeFilterCount, onToggleFilters }) {
  function cycleSort() {
    const i = SORT_OPTIONS.indexOf(sort);
    onCycleSort(SORT_OPTIONS[(i + 1) % SORT_OPTIONS.length]);
  }

  return (
    <div className={styles.bar}>
      <div className={styles.count}>{countLabel}</div>
      <div className={styles.actions}>
        <button type="button" className={`press ${styles.sortBtn}`} onClick={cycleSort}>
          Ordina: {SORT_LABELS[sort]}
          <Icon name="chevronDown" size={16} />
        </button>
        <FiltersButton count={activeFilterCount} onClick={onToggleFilters} />
      </div>
    </div>
  );
}

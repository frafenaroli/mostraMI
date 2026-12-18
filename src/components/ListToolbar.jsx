import styles from './ListToolbar.module.css';
import { Icon } from '../icons/Icon';
import { SORT_OPTIONS, SORT_LABELS } from '../lib/exhibits';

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
        <button
          type="button"
          className={`press ${styles.filtriBtn} ${activeFilterCount ? styles.active : ''}`}
          onClick={onToggleFilters}
        >
          <Icon name="filter" size={16} />
          Filtri
          {activeFilterCount > 0 && <span className={styles.filtriBadge}>{activeFilterCount}</span>}
        </button>
      </div>
    </div>
  );
}

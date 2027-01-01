import styles from './ListToolbar.module.css';
import { Icon } from '../icons/Icon';

export function FiltersButton({ count, onClick }) {
  return (
    <button type="button" className={`press hit ${styles.filtriBtn} ${count ? styles.active : ''}`} onClick={onClick}>
      <Icon name="filter" size={16} />
      Filtri
      {count > 0 && <span className={styles.filtriBadge}>{count}</span>}
    </button>
  );
}

export function ListToolbar({ countLabel, activeFilterCount, onToggleFilters }) {
  return (
    <div className={styles.bar}>
      <p className={styles.count} role="status">{countLabel}</p>
      <FiltersButton count={activeFilterCount} onClick={onToggleFilters} />
    </div>
  );
}

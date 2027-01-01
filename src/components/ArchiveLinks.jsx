import { Link } from 'react-router-dom';
import styles from './ArchiveLinks.module.css';
import { Icon } from '../icons/Icon';

function Row({ to, icon, label, count }) {
  return (
    <Link to={to} className={styles.row}>
      <Icon name={icon} size={18} color="var(--color-text-muted)" />
      <span className={styles.label}>{label}</span>
      <span className={`sc ${styles.count}`}>{count}</span>
    </Link>
  );
}

export function ArchiveLinks({ total, luoghi, abbonamento, className = '', style }) {
  return (
    <nav className={`${styles.list} ${className}`} style={style} aria-label="Elenchi">
      <Row to="/mostre" icon="grid" label="Tutte le mostre" count={total} />
      <Row to="/mappa" icon="map" label="Mappa dei luoghi" count={luoghi} />
      <Row to="/mostre?abbonamento=1" icon="mostra" label="Con l'Abbonamento Musei" count={abbonamento} />
    </nav>
  );
}

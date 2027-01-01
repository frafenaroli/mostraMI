import { Link } from 'react-router-dom';
import styles from './ArchiveLinks.module.css';
import { Icon } from '../icons/Icon';
import { LogoAbbonamento } from './LogoAbbonamento';

function Row({ to, icon, label, count }) {
  return (
    <Link to={to} className={styles.row}>
      <span className={styles.icon}>{icon}</span>
      <span className={styles.label}>{label}</span>
      <span className={styles.count}>{count}</span>
    </Link>
  );
}

export function ArchiveLinks({ total, luoghi, abbonamento, className = '', style }) {
  return (
    <nav className={`${styles.list} ${className}`} style={style} aria-label="Elenchi">
      <Row to="/mostre" icon={<Icon name="list" size={18} />} label="Tutte le mostre" count={total} />
      <Row to="/mappa" icon={<Icon name="map" size={18} />} label="Mappa dei luoghi" count={luoghi} />
      <Row to="/mostre?abbonamento=1" icon={<LogoAbbonamento width={18} alt="" />} label="Abbonamento Musei Lombardia" count={abbonamento} />
    </nav>
  );
}

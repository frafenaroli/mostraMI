import styles from './LocationLine.module.css';
import { Icon } from '../icons/Icon';

// The venue, on one line. Places that are their own venue already say it in the title.
export function LocationLine({ item }) {
  if (item.sede === item.name) return null;
  return (
    <div className={styles.location}>
      <Icon name="mapPin" size={14} className={styles.icon} />
      <span className="visually-hidden">Dove: </span>
      <span className={styles.text}>{item.sede}</span>
    </div>
  );
}

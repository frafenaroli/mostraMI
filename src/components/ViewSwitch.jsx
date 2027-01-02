import { Link } from 'react-router-dom';
import styles from './ViewSwitch.module.css';
import { Icon } from '../icons/Icon';

// Goes from the list to the map and back, keeping the filters in the URL.
export function ViewSwitch({ to, icon, label }) {
  return (
    <Link to={to} replace className={`press hit ${styles.switch}`} aria-label={label} title={label}>
      <Icon name={icon} size={18} />
    </Link>
  );
}

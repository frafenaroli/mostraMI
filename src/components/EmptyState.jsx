import styles from './EmptyState.module.css';
import { Icon } from '../icons/Icon';

export function EmptyState({ iconName = 'search', title, desc, children }) {
  return (
    <div className={styles.empty}>
      <Icon name={iconName} size={40} color="var(--grigio-200)" strokeWidth={1.25} />
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.desc}>{desc}</p>
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  );
}

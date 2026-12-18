import styles from './PageShell.module.css';

export function PageShell({ children }) {
  return (
    <div className={styles.shell}>
      <div className={styles.inner}>{children}</div>
    </div>
  );
}

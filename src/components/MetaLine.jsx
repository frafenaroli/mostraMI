import styles from './MetaLine.module.css';

// "● Installazione · Arte": the luogo dot followed by luogo and tema.
export function MetaLine({ item, className = '' }) {
  return (
    <div className={`${styles.meta} ${className}`}>
      <span className={styles.dot} style={{ background: item.dot }} />
      {item.meta}
    </div>
  );
}

import styles from './ExhibitCardFooter.module.css';
import { Timeline } from './Timeline';

// Bottom of every exhibit card: the timeline, then the closing date and,
// when it applies, Abbonamento or Bene FAI.
export function ExhibitCardFooter({ item, delay = 0 }) {
  const label = item.isUltimiGiorni ? `Ultimi giorni · ${item.timeline.when.toLowerCase()}` : item.timeline.when;
  return (
    <div className={styles.footer}>
      <Timeline timeline={item.timeline} delay={delay} />
      <div className={styles.row}>
        <span className={`sc ${styles.when}`}>{label}</span>
        {item.badge && <span className={styles.badge}>{item.badge}</span>}
      </div>
    </div>
  );
}

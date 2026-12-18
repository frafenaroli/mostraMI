import styles from './SisterAppBanner.module.css';
import { Icon } from '../icons/Icon';

const DISSETAMI_URL = 'https://frafenaroli.github.io/dissetaMI/';

export function SisterAppBanner() {
  return (
    <a href={DISSETAMI_URL} className={`press ${styles.banner}`}>
      <Icon name="droplet" size={18} color="var(--color-dissetami)" />
      <span className={styles.text}>
        <span className={styles.title}>La cultura ti mette sete?</span>
        <span className={styles.subtitle}>DissetaMI trova la vedovella o la casa dell'acqua più vicina</span>
      </span>
      <Icon name="arrowRight" size={18} color="var(--color-text-muted)" />
    </a>
  );
}

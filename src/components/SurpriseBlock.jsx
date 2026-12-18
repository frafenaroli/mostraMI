import styles from './SurpriseBlock.module.css';
import { Icon } from '../icons/Icon';
import { ExhibitLink } from './ExhibitLink';

// The one rich moment on the home: a plum block that proposes a random place.
// Each press spins the dice and swaps the proposal.
export function SurpriseBlock({ total, pick, spin, onShuffle, className = '', style }) {
  return (
    <section className={`${styles.block} ${className}`} style={style} aria-labelledby="surprise-title">
      <span className={styles.diceWrap} aria-hidden="true">
        <Icon
          key={spin}
          name="dices"
          size={148}
          strokeWidth={1}
          color="var(--color-text-on-dark)"
          className={`${styles.dice} ${spin ? styles.spin : ''}`}
        />
      </span>
      <div className={styles.text}>
        <h2 id="surprise-title" className={styles.title}>Non sai dove andare?</h2>
        <p key={pick ? pick.id : 'none'} className={styles.line} aria-live="polite">
          {pick ? (
            <>Oggi puoi visitare: <ExhibitLink id={pick.id} className={styles.pick}>{pick.name}</ExhibitLink></>
          ) : (
            `Ti propongo un posto a caso tra i ${total} in elenco`
          )}
        </p>
      </div>
      <button type="button" className={`press ${styles.button}`} onClick={onShuffle}>
        <Icon name="shuffle" size={18} />
        Stupiscimi
      </button>
    </section>
  );
}

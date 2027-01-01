import styles from './PlacePanel.module.css';
import { Icon } from '../icons/Icon';
import { ExhibitLink } from './ExhibitLink';
import { MetaLine } from './MetaLine';
import { statoOrario } from '../lib/orari';

// What is on at the chosen pin. Each row opens the scheda.
export function PlacePanel({ place, onClose, ref }) {
  return (
    <section ref={ref} className={styles.panel} aria-labelledby="place-title">
      <div className={styles.head}>
        <div className={styles.heading}>
          <h2 id="place-title" className={styles.title}>{place.nome}</h2>
          <p className={styles.address}>{place.indirizzo}</p>
          {place.sedi.length === 1 && <p className={styles.hours}>{statoOrario(place.items[0].orari).testo}</p>}
        </div>
        <button type="button" className={`press ${styles.close}`} onClick={onClose} aria-label="Chiudi">
          <Icon name="close" size={18} />
        </button>
      </div>
      <ul className={styles.list}>
        {place.items.map((item) => (
          <li key={item.id}>
            <ExhibitLink id={item.id} className={styles.row}>
              <MetaLine item={item} />
              <span className={styles.name}>{item.name}</span>
              <span className={`sc ${styles.when}`}>{item.timeline.when}</span>
            </ExhibitLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

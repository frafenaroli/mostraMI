import styles from './SchedaBreve.module.css';
import { LogoAbbonamento } from './LogoAbbonamento';

// Title, venue, date and pass: the text of every card and list row. Places that
// are their own venue already say it in the title.
export function SchedaBreve({ item }) {
  return (
    <div className={styles.testo}>
      <h3 className={styles.titolo}>{item.titolo}</h3>
      {item.sede !== item.name && <p className={styles.sede}>{item.sede}</p>}
      <p className={styles.fondo}>
        <span>{item.timeline.when}</span>
        {item.abbonamentoLombardia ? <LogoAbbonamento width={21} /> : item.beneFai && <span className={styles.fai}>Bene FAI</span>}
      </p>
    </div>
  );
}

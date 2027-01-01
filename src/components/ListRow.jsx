import styles from './ListRow.module.css';
import { ExhibitLink } from './ExhibitLink';
import { MetaLine } from './MetaLine';
import { LocationLine } from './LocationLine';
import { ExhibitCardFooter } from './ExhibitCardFooter';

export function ListRow({ item }) {
  return (
    <ExhibitLink id={item.id} className={`press ${styles.row}`}>
      <MetaLine item={item} />
      <h3 className={styles.name}>{item.name}</h3>
      <LocationLine item={item} />
      <p className={styles.desc}>{item.descrizioneBreve}</p>
      <ExhibitCardFooter item={item} />
    </ExhibitLink>
  );
}

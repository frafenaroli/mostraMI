import styles from './CarouselCard.module.css';
import { ExhibitLink } from './ExhibitLink';
import { MetaLine } from './MetaLine';
import { LocationLine } from './LocationLine';
import { ExhibitCardFooter } from './ExhibitCardFooter';

export function CarouselCard({ item, delay = 0 }) {
  return (
    <ExhibitLink id={item.id} className={`press ${styles.card}`}>
      <MetaLine item={item} />
      <h3 className={styles.name}>{item.name}</h3>
      <LocationLine item={item} />
      <p className={styles.desc}>{item.descrizioneBreve}</p>
      <ExhibitCardFooter item={item} delay={delay} />
    </ExhibitLink>
  );
}

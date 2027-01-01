import styles from './CarouselCard.module.css';
import { ExhibitLink } from './ExhibitLink';
import { Anteprima } from './Anteprima';
import { SchedaBreve } from './SchedaBreve';

export function CarouselCard({ item }) {
  return (
    <ExhibitLink id={item.id} className={`press ${styles.card}`}>
      <Anteprima item={item} className={styles.foto} />
      <SchedaBreve item={item} />
    </ExhibitLink>
  );
}

import styles from './ListRow.module.css';
import { ExhibitLink } from './ExhibitLink';
import { Anteprima } from './Anteprima';
import { SchedaBreve } from './SchedaBreve';

export function ListRow({ item }) {
  return (
    <ExhibitLink id={item.id} className={`press ${styles.row}`}>
      <Anteprima item={item} className={styles.foto} />
      <SchedaBreve item={item} />
    </ExhibitLink>
  );
}

import { useState } from 'react';
import styles from './Anteprima.module.css';
import { coloreAttesa } from '../lib/immagini';
import { Icon } from '../icons/Icon';

// The square picture of an exhibit; its luogo icon when there is none. `subito`
// loads it ahead of the others, for the ones on screen at the start.
export function Anteprima({ item, subito = false, className = '' }) {
  const [rotta, setRotta] = useState(false);
  const foto = item.immagine;
  if (!foto || rotta) {
    return (
      <span className={`${styles.anteprima} ${styles.vuota} ${className}`}>
        <Icon name={item.luogo} size={24} strokeWidth={1.25} />
      </span>
    );
  }
  return (
    <img
      className={`${styles.anteprima} ${className}`}
      src={foto.mini}
      alt=""
      loading={subito ? 'eager' : 'lazy'}
      fetchPriority={subito ? 'high' : 'auto'}
      decoding="async"
      style={{ objectPosition: foto.fuoco, backgroundColor: coloreAttesa(foto) }}
      onError={() => setRotta(true)}
    />
  );
}

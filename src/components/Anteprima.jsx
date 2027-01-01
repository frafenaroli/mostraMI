import { useState } from 'react';
import styles from './Anteprima.module.css';
import { Icon } from '../icons/Icon';

// The square picture of an exhibit; its luogo icon when there is none.
export function Anteprima({ item, className = '' }) {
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
      loading="lazy"
      decoding="async"
      style={{ objectPosition: foto.fuoco }}
      onError={() => setRotta(true)}
    />
  );
}

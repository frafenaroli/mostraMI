import { useState } from 'react';
import styles from './FotoScheda.module.css';

// The scheda's photo. The thumbnail, already loaded by the list, holds the
// place; the full photo fades in over it once it is decoded, so nothing snaps.
export function FotoScheda({ foto, onError }) {
  const [pronta, setPronta] = useState(false);
  const style = { objectPosition: foto.fuoco };

  async function mostra(e) {
    try {
      await e.currentTarget.decode();
    } catch {
      // Already loaded: show it anyway.
    }
    setPronta(true);
  }

  return (
    <div className={styles.foto}>
      <img src={foto.mini} alt="" decoding="sync" style={style} />
      <img
        src={foto.src}
        alt=""
        decoding="async"
        className={`${styles.nitida} ${pronta ? styles.pronta : ''}`}
        style={style}
        onLoad={mostra}
        onError={onError}
      />
    </div>
  );
}

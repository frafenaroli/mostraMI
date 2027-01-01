import { useEffect, useRef, useState } from 'react';
import styles from './SurpriseBlock.module.css';
import { Icon } from '../icons/Icon';
import { Anteprima } from './Anteprima';
import { ExhibitLink } from './ExhibitLink';

const GIRI = 4; // how many cards go by before the deck stops
const PASSO = 110; // ms for half a turn: out to the side, then to the back
const POSTI = ['davanti', 'sinistra', 'destra'];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const foto = (item) => item.immagine?.mini;

// n random exhibits with different pictures (shows at one venue can share its
// photo), none of them in `evita` unless there is nothing else left.
function pesca(pool, n, evita = []) {
  const visti = new Set(evita.map(foto));
  const scelti = [];
  const resto = [...pool];
  while (scelti.length < n && resto.length) {
    const [item] = resto.splice(Math.floor(Math.random() * resto.length), 1);
    if (visti.has(foto(item))) continue;
    visti.add(foto(item));
    scelti.push(item);
  }
  while (scelti.length < n) scelti.push(pool[scelti.length % pool.length]);
  return scelti;
}

// "Non sai dove andare?": a small deck of pictures. The button shuffles it and
// the card left in front is the proposal, with its name next to it.
export function SurpriseBlock({ exhibits }) {
  const [mazzo, setMazzo] = useState(() => pesca(exhibits, 3).map((item, id) => ({ id, item })));
  const [stato, setStato] = useState('fermo'); // fermo | gira | scelta
  const [esce, setEsce] = useState(false);
  const [lanci, setLanci] = useState(0);
  const prossimi = useRef([]);
  const montato = useRef(true);

  useEffect(() => {
    montato.current = true;
    return () => {
      montato.current = false;
    };
  }, []);

  // Draw the next cards ahead of time, so their pictures are ready to go by.
  useEffect(() => {
    if (stato === 'gira') return;
    prossimi.current = pesca(exhibits, GIRI, mazzo.map((c) => c.item));
    prossimi.current.forEach((item) => {
      if (foto(item)) new Image().src = foto(item);
    });
  }, [exhibits, mazzo, stato]);

  async function stupiscimi() {
    if (stato === 'gira') return;
    const fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let carte = mazzo;
    setStato('gira');
    setLanci((n) => n + 1);
    for (const item of prossimi.current) {
      const [prima, ...altre] = carte;
      carte = [...altre, { ...prima, item }];
      if (!fermo) {
        setEsce(true);
        await wait(PASSO);
        if (!montato.current) return;
      }
      setEsce(false);
      setMazzo(carte);
      if (!fermo) {
        await wait(PASSO);
        if (!montato.current) return;
      }
    }
    setStato('scelta');
  }

  const scelta = mazzo[0].item;

  return (
    <section className={`${styles.block} ${styles[stato]}`} aria-label="Non sai dove andare?">
      <div className={styles.testo}>
        <div className={styles.cima} aria-live="polite">
          {stato === 'scelta' ? (
            <ExhibitLink id={scelta.id} className={styles.link}>
              <span className={styles.nome}>{scelta.titolo}</span>
              <span className={styles.sede}>
                <span className={styles.sedeNome}>{scelta.sede === scelta.name ? scelta.timeline.when : scelta.sede}</span>
                <Icon name="chevronRight" size={14} />
              </span>
            </ExhibitLink>
          ) : stato === 'fermo' && (
            <h2 className={styles.domanda}>Non sai<br />dove andare?</h2>
          )}
        </div>
        <button type="button" className={`press hit ${styles.button}`} onClick={stupiscimi}>
          <span className={styles.dadi} style={{ transform: `rotate(${lanci * 360}deg)` }}>
            <Icon name="dices" size={18} />
          </span>
          Stupiscimi
        </button>
      </div>
      <div className={styles.mazzo} aria-hidden="true">
        {POSTI.map((_, id) => {
          const posto = mazzo.findIndex((c) => c.id === id);
          const { item } = mazzo[posto];
          return (
            <div key={id} className={`${styles.carta} ${styles[POSTI[posto]]} ${esce && posto === 0 ? styles.esce : ''}`}>
              <Anteprima key={item.id} item={item} subito className={styles.foto} />
            </div>
          );
        })}
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useExhibitsData } from '../lib/ExhibitsContext';
import { Pill } from '../components/Pill';
import { MetaLine } from '../components/MetaLine';
import { Timeline } from '../components/Timeline';
import { Icon } from '../icons/Icon';
import { copertinaVars, creditoImmagine } from '../lib/immagini';
import { statoOrario } from '../lib/orari';
import styles from './ExhibitModal.module.css';

export default function ExhibitModal() {
  const { id } = useParams();
  const { status, exhibits } = useExhibitsData();
  const navigate = useNavigate();
  const location = useLocation();
  const closeRef = useRef(null);
  const [fotoRotta, setFotoRotta] = useState(null);

  const close = () => {
    const bg = location.state?.backgroundLocation;
    if (bg) navigate(`${bg.pathname}${bg.search || ''}`);
    else navigate('/');
  };

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') close();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [id]);

  if (status === 'loading') return null;

  const exhibit = exhibits.find((e) => e.id === id);
  const closeButton = (
    <button ref={closeRef} className={`press ${styles.closeBtn}`} onClick={close} aria-label="Chiudi" type="button">
      <Icon name="close" size={18} />
    </button>
  );

  if (!exhibit) {
    return (
      <div className={styles.scrim} onClick={close}>
        <div className={styles.popup} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
          <div className={styles.band}>
            {closeButton}
            <h1 className={styles.name}>Mostra non trovata</h1>
          </div>
          <div className={styles.body}>
            <p className={styles.descLunga}>Forse è chiusa ed è uscita dall'elenco.</p>
          </div>
        </div>
      </div>
    );
  }

  const { timeline } = exhibit;
  const foto = fotoRotta === id ? null : exhibit.immagine;

  return (
    <div className={styles.scrim} style={copertinaVars(exhibit)} onClick={close}>
      <div
        className={styles.popup}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exhibit-title"
        onClick={(e) => e.stopPropagation()}
      >
        {foto && (
          <img
            className={styles.foto}
            src={foto.src}
            alt=""
            style={{ objectPosition: foto.fuoco }}
            onError={() => setFotoRotta(id)}
          />
        )}
        {closeButton}
        <div className={`${styles.band} ${foto ? styles.sottoFoto : ''}`}>
          {!foto && <Icon name={exhibit.luogo} size={136} strokeWidth={1} color="#FFFFFF" className={styles.watermark} />}
          <MetaLine item={exhibit} className={styles.meta} />
          <h1 id="exhibit-title" className={styles.name}>{exhibit.name}</h1>
        </div>

        <div className={styles.body}>
          <dl className={styles.facts}>
            {exhibit.sede !== exhibit.name && (
              <div className={styles.fact}>
                <dt><Icon name="mapPin" size={18} color="var(--color-text-muted)" /><span className="visually-hidden">Dove</span></dt>
                <dd>{exhibit.sede}</dd>
              </div>
            )}
            <div className={styles.fact}>
              <dt><Icon name={exhibit.isPermanent ? 'mostra-permanente' : 'calendar'} size={18} color="var(--color-text-muted)" /><span className="visually-hidden">Quando</span></dt>
              <dd>{exhibit.dateRangeLabel}</dd>
            </div>
            {!exhibit.isInArrivo && (
              <div className={styles.fact}>
                <dt><Icon name="clock" size={18} color="var(--color-text-muted)" /><span className="visually-hidden">Orari</span></dt>
                <dd>{statoOrario(exhibit.orari).testo}</dd>
              </div>
            )}
            {exhibit.abbonamentoLombardia && (
              <div className={styles.fact}>
                <dt><span className={styles.factDot} style={{ background: 'var(--color-abbonamento)' }} /><span className="visually-hidden">Ingresso</span></dt>
                <dd>Con l'Abbonamento Musei Lombardia</dd>
              </div>
            )}
            {exhibit.beneFai && (
              <div className={styles.fact}>
                <dt><span className={styles.factDot} style={{ background: 'var(--color-fai)' }} /><span className="visually-hidden">Ente</span></dt>
                <dd>Bene FAI</dd>
              </div>
            )}
          </dl>

          {timeline.state !== 'perm' && (
            <div className={styles.run}>
              <span className={`sc ${styles.countdown}`}>{timeline.countdown}</span>
              <Timeline timeline={timeline} size="lg" delay={600} />
              <div className={`sc ${styles.runDates}`}>
                <span>{timeline.startShort}</span>
                <span className={styles.runEnd}>{timeline.endShort}</span>
              </div>
            </div>
          )}

          <p className={styles.descBreve}>{exhibit.descrizioneBreve}</p>
          {exhibit.descrizioneLunga && <p className={styles.descLunga}>{exhibit.descrizioneLunga}</p>}

          <div className={styles.actions}>
            <Pill as="a" href={exhibit.mapsUrl} target="_blank" rel="noreferrer" variant="primary">
              Portami qui
            </Pill>
            {exhibit.sitoWeb && (
              <Pill as="a" href={exhibit.sitoWeb} target="_blank" rel="noreferrer" variant="outline">
                Sito
                <Icon name="arrowUpRight" size={16} />
              </Pill>
            )}
          </div>

          {foto && (
            <a className={styles.credito} href={foto.pagina} target="_blank" rel="noreferrer">
              {creditoImmagine(foto)}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

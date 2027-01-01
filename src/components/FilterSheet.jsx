import styles from './FilterSheet.module.css';
import { Icon } from '../icons/Icon';
import { Pill } from './Pill';
import { LUOGO_LABELS, TEMA_LABELS, LUOGO_DOTS, SORT_OPTIONS } from '../lib/exhibits';

const LUOGO_OPTIONS = [{ key: 'tutti', label: 'Tutti' }, ...Object.keys(LUOGO_LABELS).map((key) => ({ key, label: LUOGO_LABELS[key] }))];
const TEMA_OPTIONS = Object.keys(TEMA_LABELS).map((key) => ({ key, label: TEMA_LABELS[key] }));
const PERIODO_OPTIONS = [
  { key: 'in-corso', label: 'In corso' },
  { key: 'in-arrivo', label: 'In arrivo' },
  { key: 'ultimi-giorni', label: 'Ultimi giorni' },
];

function Chip({ active, onClick, dot, children }) {
  return (
    <button type="button" aria-pressed={active} className={`press ${styles.chip} ${active ? styles.chipActive : ''}`} onClick={onClick}>
      {dot && <span className={styles.chipDot} style={{ background: dot }} />}
      {children}
    </button>
  );
}

function Switch({ label, hint, active, onClick, bordered }) {
  return (
    <button type="button" role="switch" aria-checked={active} className={`${styles.switchRow} ${bordered ? styles.bordered : ''}`} onClick={onClick}>
      <span className={styles.switchLabel}>
        {label}
        {hint && <span className={styles.switchHint}>{hint}</span>}
      </span>
      <span className={`${styles.switchTrack} ${active ? styles.switchOn : ''}`}>
        <span className={styles.switchDot} />
      </span>
    </button>
  );
}

// `sort` and `onSort` are only for lists.
// `inArrivo` ({ active, onToggle }) is only for the map, which leaves upcoming shows out by default.
export function FilterSheet({ open, onClose, filters, onChange, onClear, resultsCount, sort, onSort, inArrivo }) {
  if (!open) return null;

  function setLuogo(key) {
    onChange({ ...filters, luogo: key });
  }
  function toggleTema(key) {
    const has = filters.temi.includes(key);
    onChange({ ...filters, temi: has ? filters.temi.filter((t) => t !== key) : [...filters.temi, key] });
  }
  function togglePeriodo(key) {
    onChange({ ...filters, periodo: filters.periodo === key ? 'tutti' : key });
  }
  function toggleAbbonamento() {
    onChange({ ...filters, abbonamento: !filters.abbonamento });
  }
  function toggleFai() {
    onChange({ ...filters, fai: !filters.fai });
  }

  return (
    <>
      <div className={styles.scrim} onClick={onClose} />
      <div className={styles.sheet} role="dialog" aria-modal="true" aria-label="Filtri">
        <div className={styles.grabberRow}><div className={styles.grabber} /></div>
        <div className={styles.head}>
          <h2 className={styles.title}>Filtri</h2>
          <button type="button" className={`press ${styles.closeBtn}`} onClick={onClose} aria-label="Chiudi">
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className={styles.body}>
          {onSort && (
            <>
              <h3 className={styles.sectionLabel}>Ordina per</h3>
              <div className={styles.chipWrap}>
                {SORT_OPTIONS.map((opt) => (
                  <Chip key={opt.key} active={sort === opt.key} onClick={() => onSort(opt.key)}>{opt.label}</Chip>
                ))}
              </div>
            </>
          )}

          <h3 className={styles.sectionLabel}>Luogo</h3>
          <div className={styles.chipWrap}>
            {LUOGO_OPTIONS.map((opt) => (
              <Chip key={opt.key} active={filters.luogo === opt.key} dot={LUOGO_DOTS[opt.key]} onClick={() => setLuogo(opt.key)}>
                {opt.label}
              </Chip>
            ))}
          </div>

          <h3 className={styles.sectionLabel}>Tema</h3>
          <div className={styles.chipWrap}>
            {TEMA_OPTIONS.map((opt) => (
              <Chip key={opt.key} active={filters.temi.includes(opt.key)} onClick={() => toggleTema(opt.key)}>
                {opt.label}
              </Chip>
            ))}
          </div>

          <h3 className={styles.sectionLabel}>Periodo</h3>
          <div className={styles.chipWrap}>
            {PERIODO_OPTIONS.map((opt) => (
              <Chip key={opt.key} active={filters.periodo === opt.key} onClick={() => togglePeriodo(opt.key)}>
                {opt.label}
              </Chip>
            ))}
          </div>

          <Switch
            label="Aperti ora"
            hint="Solo sedi con orari noti. Controlla il sito per festività e chiusure straordinarie."
            active={filters.aperti}
            onClick={() => onChange({ ...filters, aperti: !filters.aperti })}
            bordered={Boolean(inArrivo)}
          />
          {inArrivo && <Switch label="Includi le mostre in arrivo" active={inArrivo.active} onClick={inArrivo.onToggle} />}

          <h3 className={styles.sectionLabel}>Accesso</h3>
          <Switch label="Abbonamento Musei Lombardia" active={filters.abbonamento} onClick={toggleAbbonamento} bordered />
          <Switch label="Bene FAI" active={filters.fai} onClick={toggleFai} />
        </div>

        <div className={styles.footer}>
          <Pill variant="outline" onClick={onClear}>Cancella filtri</Pill>
          <Pill variant="primary" onClick={onClose}>{resultsCount === 1 ? 'Mostra 1 risultato' : `Mostra ${resultsCount} risultati`}</Pill>
        </div>
      </div>
    </>
  );
}

import styles from './Timeline.module.css';

// The run of a show as a thin violet line, filled up to today with a dot on
// today. Shows not open yet get an empty track with a pale dot at the start;
// permanent places get a plain hairline.
export function Timeline({ timeline, size = 'sm', delay = 0 }) {
  const { state, pct } = timeline;
  const left = `${Math.round(pct * 1000) / 10}%`;
  const anim = { animationDelay: `${delay}ms` };
  return (
    <div className={`${styles.track} ${styles[size]} ${styles[state]}`} aria-hidden="true">
      {state === 'run' && <span className={styles.fill} style={{ ...anim, width: left }} />}
      {state !== 'perm' && <span className={styles.dot} style={{ ...anim, left }} />}
    </div>
  );
}

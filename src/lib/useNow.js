import { useEffect, useState } from 'react';

// The current time, refreshed every minute and when the app comes back to the
// foreground. Ticks only while `active`, so pages that don't need it never re-render.
export function useNow(active) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!active) return undefined;
    const update = () => setNow(new Date());
    const onVisible = () => {
      if (document.visibilityState === 'visible') update();
    };
    update();
    const timer = setInterval(update, 60_000);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [active]);
  return now;
}

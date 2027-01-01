// Opening hours: public/orari.json, { "<sede>": { settimana, chiusure, chiusureTemporanee, finoAl, fonte, verificato } }.
// `settimana` has seven strings, Monday to Sunday: "10:00-13:00, 14:30-18:30", or "" when closed.
// `chiusure` lists yearly closing days as "MM-DD". `chiusureTemporanee` lists
// one-off periods as "YYYY-MM-DD/YYYY-MM-DD", both ends closed. `finoAl` (YYYY-MM-DD) is
// the last day of seasonal hours. Venues without hours are simply not in the file.

const ROME = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Rome', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// The clock in Milan, wherever the device is.
function romeClock(date) {
  const p = Object.fromEntries(ROME.formatToParts(date).map(({ type, value }) => [type, value]));
  return { weekday: WEEKDAYS.indexOf(p.weekday), date: `${p.year}-${p.month}-${p.day}`, day: `${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

export function parseFasce(text) {
  return text ? text.split(',').map((f) => f.trim().split('-')) : [];
}

// { aperto, testo }, with aperto null when the hours are unknown.
export function statoOrario(orari, now = new Date()) {
  const { weekday, date, day, time } = romeClock(now);
  if (!orari || (orari.finoAl && date > orari.finoAl)) return { aperto: null, testo: 'Orari da verificare' };
  const shut = orari.chiusure?.includes(day) || orari.chiusureTemporanee?.some((period) => {
    const [from, to] = period.split('/');
    return date >= from && date <= to;
  });
  const fasce = shut ? [] : parseFasce(orari.settimana[weekday]);
  if (!fasce.length) return { aperto: false, testo: 'Oggi chiuso' };
  const current = fasce.find(([from, to]) => time >= from && time < to);
  if (current) return { aperto: true, testo: `Aperto ora, fino alle ${current[1]}` };
  const next = fasce.find(([from]) => time < from);
  return { aperto: false, testo: next ? `Chiuso ora, apre alle ${next[0]}` : 'Chiuso ora' };
}

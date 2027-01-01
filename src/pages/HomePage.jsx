import { useEffect, useMemo, useState } from 'react';
import { useExhibitsData } from '../lib/ExhibitsContext';
import { EMPTY_FILTERS } from '../lib/exhibits';
import { groupByPlace, isOnMap } from '../lib/mappa';
import { PageShell } from '../components/PageShell';
import { Header } from '../components/Header';
import { Hero } from '../components/Hero';
import { SearchBar } from '../components/SearchBar';
import { SurpriseBlock } from '../components/SurpriseBlock';
import { ArchiveLinks } from '../components/ArchiveLinks';
import { CarouselSection } from '../components/CarouselSection';
import { SisterAppBanner } from '../components/SisterAppBanner';
import { Footer } from '../components/Footer';
import styles from './HomePage.module.css';

// Shuffle a copy (Fisher-Yates) so each category shows a fresh random 6 in a
// new order on every visit, rather than always the same first six.
function pick6(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, 6);
}

// The cascade entrance plays once per session, not on every return home.
let hasAnimated = false;

export default function HomePage() {
  const { status, exhibits, error } = useExhibitsData();
  const [surpriseId, setSurpriseId] = useState(null);
  const [spin, setSpin] = useState(0);
  const [animate] = useState(() => !hasAnimated);
  useEffect(() => {
    if (status === 'ready') hasAnimated = true;
  }, [status]);

  const sections = useMemo(() => {
    if (!exhibits.length) return [];
    return [
      { title: 'Da visitare ora', link: 'Vedi tutte', linkTo: '/mostre?periodo=in-corso', items: pick6(exhibits.filter((e) => e.periodo === 'in-corso')) },
      { title: 'Musei', link: 'Vedi tutti', linkTo: '/mostre?luogo=museo', items: pick6(exhibits.filter((e) => e.luogo === 'museo')) },
      { title: 'In arrivo', link: 'Vedi tutte', linkTo: '/mostre?periodo=in-arrivo', items: pick6(exhibits.filter((e) => e.periodo === 'in-arrivo')) },
    ].filter((s) => s.items.length > 0);
  }, [exhibits]);

  const abbonamentoCount = useMemo(() => exhibits.filter((e) => e.abbonamentoLombardia).length, [exhibits]);
  const luoghiCount = useMemo(() => groupByPlace(exhibits.filter((e) => isOnMap(e, EMPTY_FILTERS, false))).length, [exhibits]);
  const surprise = surpriseId ? exhibits.find((e) => e.id === surpriseId) : null;

  function handleSurprise() {
    if (!exhibits.length) return;
    const candidates = exhibits.length > 1 ? exhibits.filter((e) => e.id !== surpriseId) : exhibits;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    setSurpriseId(pick.id);
    setSpin((n) => n + 1);
  }

  if (status !== 'ready') {
    return (
      <PageShell>
        <Header />
        <div className={styles.status}>
          {status === 'loading'
            ? 'Caricamento mostre…'
            : `Non riesco a caricare le mostre in questo momento${error ? ` (${error.message})` : ''}`}
        </div>
      </PageShell>
    );
  }

  const rise = animate ? 'rise' : '';
  const at = (ms) => ({ animationDelay: `${ms}ms` });

  return (
    <PageShell>
      <Header />
      <div className={styles.top}>
        <div className={`${styles.intro} ${rise}`}>
          <Hero />
          <SearchBar />
        </div>
        <SurpriseBlock
          className={`${styles.surprise} ${rise}`}
          style={at(80)}
          total={exhibits.length}
          pick={surprise}
          spin={spin}
          onShuffle={handleSurprise}
        />
        <ArchiveLinks
          className={`${styles.links} ${rise}`}
          style={at(140)}
          total={exhibits.length}
          luoghi={luoghiCount}
          abbonamento={abbonamentoCount}
        />
      </div>
      {sections.map((section, i) => (
        <CarouselSection
          key={section.title}
          title={section.title}
          items={section.items}
          linkTo={section.linkTo}
          linkLabel={section.link}
          animate={animate}
          delay={animate ? 200 + i * 90 : 0}
        />
      ))}
      <SisterAppBanner />
      <Footer />
    </PageShell>
  );
}

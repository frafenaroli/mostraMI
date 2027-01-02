import { Fragment, useEffect, useMemo, useState } from 'react';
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
  const [animate] = useState(() => !hasAnimated);
  useEffect(() => {
    if (status === 'ready') hasAnimated = true;
  }, [status]);

  const sections = useMemo(() => {
    if (!exhibits.length) return [];
    return [
      { title: 'In evidenza', link: 'Vedi tutte', linkTo: '/mostre?periodo=in-corso', items: pick6(exhibits.filter((e) => e.periodo === 'in-corso' && !e.isPermanent)) },
      { title: 'Musei', link: 'Vedi tutti', linkTo: '/mostre?luogo=museo', items: pick6(exhibits.filter((e) => e.luogo === 'museo')) },
      { title: 'In arrivo', link: 'Vedi tutte', linkTo: '/mostre?periodo=in-arrivo', items: pick6(exhibits.filter((e) => e.periodo === 'in-arrivo')) },
    ].filter((s) => s.items.length > 0);
  }, [exhibits]);

  const abbonamentoCount = useMemo(() => exhibits.filter((e) => e.abbonamentoLombardia).length, [exhibits]);
  const luoghiCount = useMemo(() => groupByPlace(exhibits.filter((e) => isOnMap(e, EMPTY_FILTERS, false))).length, [exhibits]);
  // Only places that can be visited today.
  const visitabili = useMemo(() => exhibits.filter((e) => !e.isInArrivo), [exhibits]);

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

  return (
    <PageShell>
      <Header />
      <div className={styles.top}>
        <div className={`${styles.intro} ${rise}`}>
          <Hero />
          <SearchBar />
        </div>
        <ArchiveLinks
          className={rise}
          style={{ animationDelay: '80ms' }}
          total={exhibits.length}
          luoghi={luoghiCount}
          abbonamento={abbonamentoCount}
        />
      </div>
      {sections.map((section, i) => (
        <Fragment key={section.title}>
          <CarouselSection
            title={section.title}
            items={section.items}
            linkTo={section.linkTo}
            linkLabel={section.link}
            animate={animate}
            delay={animate ? 140 + i * 90 : 0}
          />
          {i === 0 && visitabili.length > 0 && <SurpriseBlock exhibits={visitabili} />}
        </Fragment>
      ))}
      <SisterAppBanner />
      <Footer />
    </PageShell>
  );
}

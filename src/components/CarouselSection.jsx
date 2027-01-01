import { Link } from 'react-router-dom';
import styles from './CarouselSection.module.css';
import { CarouselCard } from './CarouselCard';

export function CarouselSection({ title, items, linkTo, linkLabel, delay = 0, animate = false }) {
  return (
    <section className={`${styles.section} ${animate ? 'rise' : ''}`} style={{ animationDelay: `${delay}ms` }}>
      <div className={styles.head}>
        <h2 className={styles.title}>{title}</h2>
        <Link to={linkTo} className={styles.link}>
          {linkLabel}
        </Link>
      </div>
      <div className={`${styles.track} hide-scrollbar`}>
        {items.map((item, i) => (
          <CarouselCard key={item.id} item={item} subito={i < 2} />
        ))}
      </div>
    </section>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './SearchBar.module.css';
import { Icon } from '../icons/Icon';

export function SearchBar() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    navigate(`/cerca?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <form className={styles.field} onSubmit={handleSubmit} role="search">
      <Icon name="search" size={18} color="var(--color-text-muted)" />
      <input
        className={styles.input}
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Cerca un luogo o un artista"
        aria-label="Cerca mostre, musei o gallerie"
      />
      <button type="submit" className={`press hit ${styles.submit}`} aria-label="Cerca">
        <Icon name="arrowRight" size={18} />
      </button>
    </form>
  );
}

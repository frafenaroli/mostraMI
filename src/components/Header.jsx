import { Link } from 'react-router-dom';
import logo from '../assets/logo.svg';
import styles from './Header.module.css';


export function Header() {
  return (
    <div className={styles.header}>
      <Link to="/" className={styles.logo} aria-label="MostraMI - home">
        <img src={logo} alt="MostraMI" className={styles.logoImg} />
      </Link>
    </div>
  );
}

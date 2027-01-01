import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      © {new Date().getFullYear()} MostraMI di Francesca Fenaroli<br />
      Made with ❤️ and <img src={`${import.meta.env.BASE_URL}claudecode.png`} alt="Claude Code" className={styles.clawd} />
    </footer>
  );
}

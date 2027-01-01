import { Link } from 'react-router-dom';
import { Icon } from '../icons/Icon';

const style = {
  width: 44,
  height: 44,
  // The icon, not its touch area, lines up with the page margin.
  marginLeft: -13,
  background: 'none',
  border: 'none',
  color: 'var(--color-text)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  cursor: 'pointer',
  textDecoration: 'none',
};

export function IconButton({ icon, label, onClick, to }) {
  const content = <Icon name={icon} size={18} />;
  if (to) {
    return (
      <Link to={to} aria-label={label} style={style} className="press">
        {content}
      </Link>
    );
  }
  return (
    <button aria-label={label} style={style} onClick={onClick} type="button" className="press">
      {content}
    </button>
  );
}

// The Abbonamento Musei symbol (400 × 193); `chiaro` is the white one for dark
// backgrounds. Pass alt="" where the text next to it already says it.
export function LogoAbbonamento({ width, chiaro = false, alt = 'Abbonamento Musei Lombardia' }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}${chiaro ? 'am-bianco' : 'am'}.png`}
      alt={alt}
      width={width}
      height={Math.round((width * 193) / 400)}
      style={{ flexShrink: 0 }}
    />
  );
}

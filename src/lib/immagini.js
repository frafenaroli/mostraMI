import { LUOGO_TINTS } from './exhibits';

// The featured image for an exhibit: its own, or the stock photo of its tema.
export function immaginePer(exhibit, { mostre = {}, categorie = {} }) {
  const own = mostre[exhibit.id];
  const img = own || categorie[exhibit.tema] || categorie.altro;
  if (!img) return null;
  return { ...img, src: `${import.meta.env.BASE_URL}${img.file}`, diCategoria: !own };
}

// Who to credit: author and licence when known, else the source site.
export function creditoImmagine({ autore, licenza, pagina, diCategoria }) {
  const chi = autore ? [autore, licenza].filter(Boolean).join(', ') : new URL(pagina).hostname.replace(/^www\./, '');
  return `${diCategoria ? 'Foto generica' : 'Immagine'}: ${chi}`;
}

// The scheda takes the photo's main colour, darkened so white text keeps at
// least 7:1. Photos without a clear colour get a near-neutral grey; without a
// photo the scheda takes the luogo's ink.
export function copertinaVars(exhibit) {
  const img = exhibit.immagine;
  if (!img) {
    const { ink } = LUOGO_TINTS[exhibit.luogo] || LUOGO_TINTS.altro;
    return { '--cop': ink, '--cop-fondo': `color-mix(in oklab, ${ink}, black 30%)` };
  }
  const [hue, chroma] = img.colore || [300, 0.008];
  return {
    '--cop': `oklch(0.36 ${Math.min(chroma, 0.085)} ${hue})`,
    '--cop-fondo': `oklch(0.24 ${Math.min(chroma, 0.05)} ${hue})`,
  };
}

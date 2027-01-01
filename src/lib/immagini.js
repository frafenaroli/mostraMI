import { LUOGO_TINTS } from './exhibits';

const GRIGIO = [90, 0.004]; // hue and chroma for photos without a clear colour

// The featured image for an exhibit: its own, else a photo of its venue, else
// the stock photo of its tema.
export function immaginePer(exhibit, { mostre = {}, sedi = {}, categorie = {} }) {
  const sede = sedi[exhibit.sede];
  const img = mostre[exhibit.id] || sede || categorie[exhibit.tema] || categorie.altro;
  if (!img) return null;
  return { ...img, src: `${import.meta.env.BASE_URL}${img.file}`, mini: `${import.meta.env.BASE_URL}${img.file.replace('immagini/', 'immagini/mini/')}`, tipo: mostre[exhibit.id] ? 'mostra' : sede ? 'sede' : 'categoria' };
}

const CREDITI = { mostra: 'Immagine', sede: 'Foto della sede', categoria: 'Foto generica' };

// Who to credit: author and licence when known, else the source site.
export function creditoImmagine({ autore, licenza, pagina, tipo }) {
  const chi = autore ? [autore, licenza].filter(Boolean).join(', ') : new URL(pagina).hostname.replace(/^www\./, '');
  return `${CREDITI[tipo]}: ${chi}`;
}

// A light tone of the photo's main colour, shown while the photo loads.
export function coloreAttesa({ colore }) {
  const [hue, chroma] = colore || GRIGIO;
  return `oklch(0.88 ${Math.min(chroma, 0.025)} ${hue})`;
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
  const [hue, chroma] = img.colore || GRIGIO;
  return {
    '--cop': `oklch(0.36 ${Math.min(chroma, 0.085)} ${hue})`,
    '--cop-fondo': `oklch(0.24 ${Math.min(chroma, 0.05)} ${hue})`,
  };
}

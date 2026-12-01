// Numele și sigla centrului de meditații, pe pagina de start și pe fișele printate.
// Vin din fișierul centru.json pus lângă aplicație (le văd toți elevii) sau din ce a ales profesorul
// pe dispozitivul lui (se păstrează doar acolo și are întâietate). Nimic nu se trimite nicăieri.
import { CENTER_KEY } from './local-data';
import { h } from './dom';

export interface Center {
  name: string;
  /** Imagine: date: (aleasă pe dispozitiv) sau o cale din folderul aplicației. */
  logo: string;
}

export { CENTER_KEY };
export const CENTER_FILE = './centru.json';
export const NAME_MAX = 80;

const EMPTY: Center = { name: '', logo: '' };

/** Siglă acceptată: o imagine aleasă pe dispozitiv sau un fișier de lângă aplicație, niciodată de pe alt site. */
export function safeLogo(value: unknown): string {
  if (typeof value !== 'string' || !value) return '';
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value)) return value;
  // cale relativă simplă: fără protocol, fără „//” la început, fără „..”
  if (/^(\.\/)?[A-Za-z0-9_\-/]+\.(png|jpe?g|webp|svg)$/i.test(value) && !value.startsWith('/') && !value.includes('//')) return value;
  return '';
}

/** Ce e într-un fișier sau în memorie, curățat: acceptă și cheile românești din centru.json. */
export function parseCenter(data: unknown): Center {
  if (!data || typeof data !== 'object') return { ...EMPTY };
  const d = data as Record<string, unknown>;
  const name = d.name ?? d.nume;
  return { name: typeof name === 'string' ? name.trim().slice(0, NAME_MAX) : '', logo: safeLogo(d.logo ?? d.sigla) };
}

export const isEmpty = (c: Center): boolean => !c.name && !c.logo;

export function localCenter(): Center {
  try {
    return parseCenter(JSON.parse(localStorage.getItem(CENTER_KEY) ?? 'null'));
  } catch {
    return { ...EMPTY };
  }
}

/** Salvează alegerea de pe dispozitiv; fără nume și siglă, o șterge. Întoarce false dacă nu s-a putut. */
export function saveCenter(c: Center): boolean {
  try {
    if (isEmpty(c)) localStorage.removeItem(CENTER_KEY);
    else localStorage.setItem(CENTER_KEY, JSON.stringify(c));
    return true;
  } catch {
    return false;
  }
}

let fromFile: Promise<Center> | undefined;
const fileCenter = (): Promise<Center> =>
  // fișierul unic, deschis de pe disc, nu are de unde citi centru.json
  (fromFile ??= (typeof location !== 'undefined' && location.protocol === 'file:' ? Promise.resolve(null) : fetch(CENTER_FILE).then((r) => (r.ok ? r.json() : null)))
    .then(parseCenter)
    .catch(() => ({ ...EMPTY })));

/** Alegerea de pe dispozitiv, altfel cea din fișier. */
export async function currentCenter(): Promise<Center> {
  const local = localCenter();
  return isEmpty(local) ? fileCenter() : local;
}

/** Eticheta centrului; se completează după ce datele sunt citite și rămâne goală dacă nu există. */
export function centerBadge(): HTMLElement {
  const box = h('div', { class: 'center-badge', hidden: true });
  void currentCenter().then((c) => {
    if (isEmpty(c)) return;
    if (c.logo) box.appendChild(h('img', { src: c.logo, alt: c.name ? `sigla ${c.name}` : 'sigla centrului' }));
    if (c.name) box.appendChild(h('span', {}, c.name));
    box.hidden = false;
  });
  return box;
}

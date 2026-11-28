// Numere scrise ca în caietul românesc: virgulă zecimală, fără zerouri inutile.

export const UNIT_PER_CM = 40; // în desene: 1 cm = 40 unități SVG, deci 1 pătrățel (0,5 cm) = 20
export const SQUARE = UNIT_PER_CM / 2;

export function num(v: number, maxDecimals = 2): string {
  if (!Number.isFinite(v)) return '?';
  const f = 10 ** maxDecimals;
  let r = Math.round(v * f) / f;
  if (Object.is(r, -0)) r = 0;
  let s = r.toFixed(maxDecimals);
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  return s.replace('-', '−').replace('.', ',');
}

/** Lungime în cm, din unități SVG. */
export const cm = (units: number, dec = 2): string => `${num(units / UNIT_PER_CM, dec)} cm`;

/** Valoare deja în cm. */
export const cmv = (v: number, dec = 2): string => `${num(v, dec)} cm`;

export const deg = (v: number, dec = 0): string => `${num(v, dec)}°`;

/** True dacă v are (aproape) cel mult `dec` zecimale. */
export function isRound(v: number, dec = 2): boolean {
  const f = 10 ** dec;
  return Math.abs(v * f - Math.round(v * f)) < 1e-7;
}

/**
 * Citește ce a scris elevul: acceptă virgulă sau punct, spații, fracții „7/2”
 * și unitatea scrisă din obișnuință („12 cm”, „30°”).
 */
export function parseAnswer(raw: string): number | null {
  let s = raw.trim().toLowerCase();
  if (!s) return null;
  s = s
    .replace(/de grade|grade|cm²|cm2|cm|°|π|pi/g, '')
    .replace(/\s+/g, '')
    .replace(/−/g, '-');
  const frac = s.match(/^(-?\d+(?:[.,]\d+)?)\/(\d+(?:[.,]\d+)?)$/);
  if (frac) {
    const a = Number(frac[1].replace(',', '.'));
    const b = Number(frac[2].replace(',', '.'));
    return b === 0 ? null : a / b;
  }
  if (!/^-?\d+(?:[.,]\d+)?$/.test(s)) return null;
  return Number(s.replace(',', '.'));
}

/** Numărul urmat de substantiv, cu acordul românesc: „5 ani”, dar „39 de ani” (de la 20 în sus). */
export const cuNumar = (n: number, plural: string): string => {
  const r = Math.abs(n) % 100;
  return `${num(n)} ${Number.isInteger(n) && Math.abs(n) >= 20 && (r === 0 || r >= 20) ? 'de ' : ''}${plural}`;
};

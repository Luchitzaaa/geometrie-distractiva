// Router pe hash (#/trapez/linia-mijlocie): merge pe orice hosting static, fără configurare.
// Parametrii stau după „?” în hash, de ex. #/trapez/test?seed=4821: același link, aceleași probleme.

export type Route =
  | { name: 'home' }
  | { name: 'chapter'; chapter: string }
  | { name: 'lesson'; chapter: string; lesson: string }
  | { name: 'test'; chapter: string; seed?: number }
  | { name: 'fisa'; chapter?: string; n?: number; seed?: number; en?: boolean; level?: SheetLevel }
  | { name: 'profesor' }
  | { name: 'progres' }
  | { name: 'atelier' }
  | { name: 'greseli' }
  | { name: 'dictionar' }
  | { name: 'confidentialitate' }
  | { name: 'despre' }
  | { name: 'notfound' };

/** Dificultatea unei fișe, cum apare în link (d=u, m sau g); fără ea, fișa e amestecată. */
export type SheetLevel = 'usor' | 'mediu' | 'greu';
const LEVEL_CODES: Record<string, SheetLevel> = { u: 'usor', m: 'mediu', g: 'greu' };

/** Un seed din link: număr întreg pozitiv, altfel nimic. */
const seedOf = (q: URLSearchParams): number | undefined => {
  const v = Number(q.get('seed'));
  return Number.isInteger(v) && v > 0 && v < 2 ** 32 ? v : undefined;
};

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#\/?/, '');
  const [path, qs = ''] = raw.split('?');
  const q = new URLSearchParams(qs);
  const parts = path.split('/').filter(Boolean).map((x) => {
    try {
      return decodeURIComponent(x);
    } catch {
      return x;
    }
  });
  if (parts.length === 0) return { name: 'home' };
  if (parts[0] === 'atelier') return { name: 'atelier' };
  if (parts[0] === 'greseli') return { name: 'greseli' };
  if (parts[0] === 'dictionar') return { name: 'dictionar' };
  if (parts[0] === 'progres') return { name: 'progres' };
  if (parts[0] === 'profesor') return { name: 'profesor' };
  if (parts[0] === 'confidentialitate') return { name: 'confidentialitate' };
  if (parts[0] === 'despre') return { name: 'despre' };
  if (parts[0] === 'fisa') {
    const n = Number(q.get('n'));
    return { name: 'fisa', chapter: q.get('c') ?? undefined, n: n > 0 && n <= 20 ? Math.floor(n) : undefined, seed: seedOf(q), en: q.get('en') === '1', level: LEVEL_CODES[q.get('d') ?? ''] };
  }
  if (parts.length === 1) return { name: 'chapter', chapter: parts[0] };
  if (parts.length === 2 && parts[1] === 'test') return { name: 'test', chapter: parts[0], seed: seedOf(q) };
  if (parts.length === 2) return { name: 'lesson', chapter: parts[0], lesson: parts[1] };
  return { name: 'notfound' };
}

export const href = {
  home: () => '#/',
  chapter: (c: string) => `#/${c}`,
  lesson: (c: string, l: string) => `#/${c}/${l}`,
  test: (c: string, seed?: number) => `#/${c}/test${seed ? `?seed=${seed}` : ''}`,
  fisa: (c: string, n: number, seed: number, en: boolean, level?: SheetLevel) => `#/fisa?c=${encodeURIComponent(c)}&n=${n}&seed=${seed}${en ? '&en=1' : ''}${level ? `&d=${level[0]}` : ''}`,
  profesor: () => '#/profesor',
  progres: () => '#/progres',
  atelier: () => '#/atelier',
  greseli: () => '#/greseli',
  dictionar: () => '#/dictionar',
  confidentialitate: () => '#/confidentialitate',
  despre: () => '#/despre',
};

/** Linkul complet (cu adresa site-ului), ca profesorul să-l poată trimite elevilor. */
export const absolute = (hashHref: string): string => `${location.origin}${location.pathname}${hashHref}`;

export function onRoute(fn: (r: Route) => void): void {
  const run = () => fn(parseHash(location.hash));
  window.addEventListener('hashchange', run);
  run();
}

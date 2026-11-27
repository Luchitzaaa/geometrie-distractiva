// Router pe hash (#/trapez/linia-mijlocie): merge pe orice hosting static, fără configurare.

export type Route =
  | { name: 'home' }
  | { name: 'chapter'; chapter: string }
  | { name: 'lesson'; chapter: string; lesson: string }
  | { name: 'test'; chapter: string }
  | { name: 'atelier' }
  | { name: 'greseli' }
  | { name: 'notfound' };

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (parts.length === 0) return { name: 'home' };
  if (parts[0] === 'atelier') return { name: 'atelier' };
  if (parts[0] === 'greseli') return { name: 'greseli' };
  if (parts.length === 1) return { name: 'chapter', chapter: parts[0] };
  if (parts.length === 2 && parts[1] === 'test') return { name: 'test', chapter: parts[0] };
  if (parts.length === 2) return { name: 'lesson', chapter: parts[0], lesson: parts[1] };
  return { name: 'notfound' };
}

export const href = {
  home: () => '#/',
  chapter: (c: string) => `#/${c}`,
  lesson: (c: string, l: string) => `#/${c}/${l}`,
  test: (c: string) => `#/${c}/test`,
  atelier: () => '#/atelier',
  greseli: () => '#/greseli',
};

export function onRoute(fn: (r: Route) => void): void {
  const run = () => fn(parseHash(location.hash));
  window.addEventListener('hashchange', run);
  run();
}

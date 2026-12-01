// Codul service worker-ului, generat la build (vezi vite.config.ts).
// Stă separat ca testele să-l poată rula cu un „browser” simulat.

/** Cât așteptăm pagina de pe rețea înainte să o servim pe cea salvată. */
export const NAV_TIMEOUT_MS = 3000;

export function swSource(version: string, files: string[]): string {
  return `// Generat la build: lista fișierelor aplicației, pentru mers offline.
const CACHE = 'caiet-${version}';
const FILES = ${JSON.stringify(files)};
self.addEventListener('install', (e) => {
  // 'reload' ocolește memoria browserului, altfel s-ar putea salva o pagină veche sub versiunea nouă
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // pagina: întâi de pe rețea, ca o actualizare să se vadă de la prima vizită;
  // fără internet (sau pe o rețea foarte lentă) o servim pe cea salvată
  if (req.mode === 'navigate') {
    const saved = () => caches.match('index.html');
    const network = fetch(req.url, { cache: 'no-cache' }).then((r) => (r.ok ? r : saved().then((s) => s || r)));
    const slow = new Promise((resolve) => setTimeout(resolve, ${NAV_TIMEOUT_MS})).then(saved).then((s) => s || network);
    e.respondWith(Promise.race([network, slow]).catch(() => saved()));
    return;
  }
  // datele centrului pot fi schimbate fără o versiune nouă: întâi de pe rețea, apoi copia salvată
  if (new URL(req.url).pathname.endsWith('/centru.json')) {
    e.respondWith(
      fetch(req.url, { cache: 'no-cache' })
        .then((r) => {
          if (!r.ok) return caches.match('centru.json').then((s) => s || r);
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put('centru.json', copy));
          return r;
        })
        .catch(() => caches.match('centru.json')),
    );
    return;
  }
  // restul fișierelor au amprenta în nume, deci copia salvată e mereu cea bună;
  // ignoreVary: unele servere pun „Vary: Origin” și atunci copia salvată n-ar mai fi găsită fără internet
  e.respondWith(caches.match(req, { ignoreVary: true }).then((r) => r || fetch(req)));
});
`;
}

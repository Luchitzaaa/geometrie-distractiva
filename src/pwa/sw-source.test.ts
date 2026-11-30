// Service worker-ul într-un browser simulat: actualizările se văd imediat, iar fără internet aplicația pornește.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { swSource, NAV_TIMEOUT_MS } from './sw-source';

type Handler = (e: unknown) => void;

function run(fetchImpl: (url: string) => Promise<unknown>, saved: unknown = 'pagina salvată') {
  const handlers: Record<string, Handler> = {};
  const self = { addEventListener: (n: string, h: Handler) => (handlers[n] = h), skipWaiting: () => Promise.resolve(), clients: { claim: () => Promise.resolve() } };
  const caches = {
    match: (k: unknown) => Promise.resolve(k === 'index.html' ? saved : undefined),
    open: () => Promise.resolve({ addAll: () => Promise.resolve() }),
    keys: () => Promise.resolve([]),
    delete: () => Promise.resolve(true),
  };
  new Function('self', 'caches', 'fetch', 'location', swSource('test', ['index.html']))(self, caches, fetchImpl, { origin: 'https://exemplu.test' });
  const navigate = () => {
    let answer: Promise<unknown> | undefined;
    handlers.fetch({ request: { method: 'GET', mode: 'navigate', url: 'https://exemplu.test/' }, respondWith: (p: Promise<unknown>) => (answer = p) });
    return answer!;
  };
  return { navigate };
}

afterEach(() => vi.useRealTimers());

describe('service worker', () => {
  const fresh = { ok: true, body: 'nouă' };
  it('cu internet servește pagina nouă, nu pe cea salvată', async () => {
    await expect(run(() => Promise.resolve(fresh)).navigate()).resolves.toBe(fresh);
  });
  it('fără internet servește pagina salvată', async () => {
    await expect(run(() => Promise.reject(new Error('offline'))).navigate()).resolves.toBe('pagina salvată');
  });
  it('la o eroare de server servește pagina salvată', async () => {
    await expect(run(() => Promise.resolve({ ok: false })).navigate()).resolves.toBe('pagina salvată');
  });
  it('pe o rețea foarte lentă nu te lasă să aștepți', async () => {
    vi.useFakeTimers();
    const answer = run(() => new Promise(() => {})).navigate();
    await vi.advanceTimersByTimeAsync(NAV_TIMEOUT_MS + 10);
    await expect(answer).resolves.toBe('pagina salvată');
  });
  it('fișierele salvate se găsesc și când serverul trimite „Vary: Origin”', async () => {
    const asked: unknown[] = [];
    const handlers: Record<string, Handler> = {};
    const self = { addEventListener: (n: string, h: Handler) => (handlers[n] = h) };
    const caches = { match: (_: unknown, options: unknown) => (asked.push(options), Promise.resolve('copia salvată')) };
    new Function('self', 'caches', 'fetch', 'location', swSource('test', []))(self, caches, () => Promise.reject(new Error('offline')), { origin: 'https://exemplu.test' });
    let answer: Promise<unknown> | undefined;
    handlers.fetch({ request: { method: 'GET', mode: 'cors', url: 'https://exemplu.test/assets/a.js' }, respondWith: (p: Promise<unknown>) => (answer = p) });
    await expect(answer!).resolves.toBe('copia salvată');
    expect(asked).toEqual([{ ignoreVary: true }]);
  });
  it('fără copie salvată așteaptă rețeaua', async () => {
    vi.useFakeTimers();
    const answer = run(() => new Promise((r) => setTimeout(() => r(fresh), NAV_TIMEOUT_MS * 2)), null).navigate();
    await vi.advanceTimersByTimeAsync(NAV_TIMEOUT_MS * 2 + 10);
    await expect(answer).resolves.toBe(fresh);
  });
});

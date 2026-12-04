import { describe, it, expect } from 'vitest';
import { handle, checkExplanation, parseProblem, type Env, type KVLike } from '../../worker/src/handler';

const ORIGIN = 'https://caiet.example';
const mkKV = (): KVLike => {
  const m = new Map<string, string>();
  return { get: async (k) => m.get(k) ?? null, put: async (k, v) => void m.set(k, v) };
};
const env = (over: Partial<Env> = {}): Env => ({ AI_API_KEY: 'secret-test', ALLOWED_ORIGIN: ORIGIN, RATE: mkKV(), ...over });
const modelSays = (text: string): typeof fetch => (async () => new Response(JSON.stringify({ choices: [{ message: { content: text } }] }), { status: 200 })) as typeof fetch;

const req = (path: string, body: unknown, headers: Record<string, string> = {}, method = 'POST') =>
  new Request(`https://w.example${path}`, { method, headers: { Origin: ORIGIN, 'Content-Type': 'application/json', 'CF-Connecting-IP': '1.2.3.4', ...headers }, body: method === 'POST' ? JSON.stringify(body) : undefined });

const problem = { tip: 'cerc-arc-mare', enunt: 'Cât are arcul mare AB?', nrParam: 1, intervale: 'p1 între 20 și 170' };
const explain = { tip: 'cerc-arc-mare', enunt: 'Cât are arcul mare AB?', raspunsElev: '100', raspunsCorect: '232' };

describe('worker: CORS, validare, limită', () => {
  it('OPTIONS de pe site: 204 cu CORS; din altă parte: 403', async () => {
    const ok = await handle(req('/api/problema', null, {}, 'OPTIONS'), env());
    expect(ok.status).toBe(204);
    expect(ok.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);
    const bad = await handle(req('/api/problema', null, { Origin: 'https://rau.example' }, 'OPTIONS'), env());
    expect(bad.status).toBe(403);
    expect(bad.headers.get('Access-Control-Allow-Origin')).toBeNull();
  });
  it('alt Origin sau fără Origin: 403', async () => {
    expect((await handle(req('/api/problema', problem, { Origin: 'https://rau.example' }), env())).status).toBe(403);
    const noOrigin = new Request('https://w.example/api/problema', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(problem) });
    expect((await handle(noOrigin, env())).status).toBe(403);
  });
  it('validare: câmp necunoscut, câmp prea lung, Content-Type greșit, JSON stricat', async () => {
    const e = env();
    expect((await handle(req('/api/problema', { ...problem, extra: 1 }), e)).status).toBe(400);
    expect((await handle(req('/api/explica', { ...explain, raspunsElev: 'x'.repeat(41) }), e)).status).toBe(400);
    expect((await handle(req('/api/problema', problem, { 'Content-Type': 'text/plain' }), e)).status).toBe(400);
    const broken = new Request('https://w.example/api/problema', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json' }, body: '{nu' });
    expect((await handle(broken, e)).status).toBe(400);
    expect(parseProblem({ ...problem, nrParam: 9 })).toBeNull();
  });
  it('rută necunoscută: 404; GET: 405', async () => {
    expect((await handle(req('/alta', problem), env())).status).toBe(404);
    expect((await handle(req('/api/problema', null, {}, 'GET'), env())).status).toBe(405);
  });
  it('limita pe IP: după 2 cereri, a treia e 429 cu mesaj clar; alt IP merge', async () => {
    const e = env({ DAILY_PER_IP: '2' });
    const f = modelSays('{"enunt":"Cât are arcul mare AB? 100","params":[100]}');
    expect((await handle(req('/api/problema', problem), e, { fetchFn: f })).status).toBe(200);
    expect((await handle(req('/api/problema', problem), e, { fetchFn: f })).status).toBe(200);
    const r = await handle(req('/api/problema', problem), e, { fetchFn: f });
    expect(r.status).toBe(429);
    expect(((await r.json()) as { error: string }).error).toContain('Revino mâine');
    expect((await handle(req('/api/problema', problem, { 'CF-Connecting-IP': '9.9.9.9' }), e, { fetchFn: f })).status).toBe(200);
  });
  it('limita globală: 429', async () => {
    const e = env({ DAILY_GLOBAL: '1' });
    const f = modelSays('{"enunt":"x?","params":[1]}');
    expect((await handle(req('/api/problema', problem), e, { fetchFn: f })).status).toBe(200);
    expect((await handle(req('/api/problema', problem, { 'CF-Connecting-IP': '5.5.5.5' }), e, { fetchFn: f })).status).toBe(429);
  });
  it('IP-ul nu apare în cheile din KV', async () => {
    const keys: string[] = [];
    const kv: KVLike = { get: async () => null, put: async (k) => void keys.push(k) };
    await handle(req('/api/problema', problem), env({ RATE: kv }), { fetchFn: modelSays('{"enunt":"x?","params":[1]}') });
    expect(keys.length).toBeGreaterThan(0);
    expect(keys.some((k) => k.includes('1.2.3.4'))).toBe(false);
  });
  it('cheia API nu apare în niciun răspuns; fără cheie: 500', async () => {
    const r = await handle(req('/api/problema', problem), env(), { fetchFn: modelSays('{"enunt":"x?","params":[1]}') });
    expect(await r.text()).not.toContain('secret-test');
    expect((await handle(req('/api/problema', problem), env({ AI_API_KEY: '' }))).status).toBe(500);
  });
});

describe('worker: ieșirea de la model', () => {
  it('problema: JSON valid trece; răspuns neparsabil sau cu alt număr de parametri: 502', async () => {
    const ok = await handle(req('/api/problema', problem), env(), { fetchFn: modelSays('Iată: {"enunt":"Cât are arcul mare AB, dacă AOB = 100°?","params":[100]}') });
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ enunt: 'Cât are arcul mare AB, dacă AOB = 100°?', params: [100] });
    expect((await handle(req('/api/problema', problem), env(), { fetchFn: modelSays('nu e json') })).status).toBe(502);
    expect((await handle(req('/api/problema', problem), env(), { fetchFn: modelSays('{"enunt":"x?","params":[1,2]}') })).status).toBe(502);
  });
  it('explicația cu rezultatul final se respinge, apoi se cere din nou', async () => {
    let n = 0;
    const f = (async () => {
      n++;
      const text = n === 1 ? 'Arcul mare are 232°. Scazi din 360.' : 'Gândește-te la tot cercul. Ce arc ai deja?';
      return new Response(JSON.stringify({ choices: [{ message: { content: text } }] }), { status: 200 });
    }) as typeof fetch;
    const r = await handle(req('/api/explica', explain), env(), { fetchFn: f });
    expect(r.status).toBe(200);
    expect(((await r.json()) as { text: string }).text).toBe('Gândește-te la tot cercul. Ce arc ai deja?');
    expect(n).toBe(2);
  });
  it('model oprit (500) sau timeout: 502 / 504', async () => {
    const down = (async () => new Response('x', { status: 500 })) as typeof fetch;
    expect((await handle(req('/api/explica', explain), env(), { fetchFn: down })).status).toBe(502);
    const abort = (async () => {
      throw new DOMException('timeout', 'AbortError');
    }) as typeof fetch;
    expect((await handle(req('/api/explica', explain), env(), { fetchFn: abort })).status).toBe(504);
  });
  it('checkExplanation: max 4 propoziții, fără răspunsul corect', () => {
    expect(checkExplanation('Una. Două. Trei. Patru.', '232')).toBe(true);
    expect(checkExplanation('Una. Două. Trei. Patru. Cinci.', '232')).toBe(false);
    expect(checkExplanation('Rezultatul e 232.', '232 °')).toBe(false);
    expect(checkExplanation('Rezultatul e 2320.', '232')).toBe(true);
  });
});

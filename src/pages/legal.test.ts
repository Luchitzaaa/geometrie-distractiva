// Ce promit paginile juridice trebuie să rămână adevărat în cod.
/// <reference types="vite/client" />
import { describe, it, expect } from 'vitest';
import { STUDENT_KEYS, CENTER_KEY, eraseStudentData } from '../core/local-data';
import { parseHash, href } from '../core/router';
import licenses from '../../LICENSES?raw';
import appLicense from '../../LICENSE?raw';
import pkg from '../../package.json';

const sources = Object.entries(import.meta.glob('../**/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>).filter(([f]) => !f.endsWith('.test.ts'));

describe('datele salvate în browser', () => {
  it('nicio cheie nu apare în afara listei din local-data', () => {
    for (const [file, code] of sources) if (!file.endsWith('/local-data.ts')) expect(code, file).not.toMatch(/['"`]caiet-geometrie\.[a-z.]*v\d/);
  });
  it('ștergerea scoate toate datele elevului și lasă setarea centrului', () => {
    const store = new Set<string>([...Object.values(STUDENT_KEYS), CENTER_KEY]);
    eraseStudentData({ removeItem: (k) => void store.delete(k) });
    expect([...store]).toEqual([CENTER_KEY]);
  });
  it('o stocare blocată nu oprește ștergerea', () => {
    expect(() =>
      eraseStudentData({
        removeItem: () => {
          throw new Error('blocat');
        },
      }),
    ).not.toThrow();
  });
  it('codul nu pune cookie-uri, nu cere locația sau camera și nu trimite date', () => {
    for (const [file, code] of sources) expect(code, file).not.toMatch(/document\.cookie|sendBeacon|XMLHttpRequest|WebSocket|geolocation|getUserMedia|sessionStorage|indexedDB/);
  });
  // chatgpt.com și openai.com țin de butonul „Întreabă un AI”; workers.dev e serverul nostru (Worker), openrouter.ai e serviciul spre care îl transmite (vezi core/flags)
  it('singurele adrese din afară sunt cele despre care vorbește pagina de confidențialitate', () => {
    const hosts = new Set(sources.flatMap(([, code]) => [...code.matchAll(/https:\/\/([a-z0-9.-]+)/g)].map((m) => m[1])));
    expect([...hosts].sort()).toEqual(['caiet-ai.tomitzatom2580.workers.dev', 'chatgpt.com', 'openai.com', 'openrouter.ai', 'www.cloudflare.com']);
  });
});

describe('licențele', () => {
  it('fiecare pachet care ajunge în aplicație e trecut în LICENSES', () => {
    for (const name of Object.keys(pkg.dependencies)) expect(licenses, name).toContain(name);
    expect(licenses).toContain('SIL OPEN FONT LICENSE');
    expect(licenses).toContain('MIT License');
  });
  it('autorul e același peste tot', () => {
    expect(appLicense).toContain('Luchitzaaa');
    expect(appLicense).toContain('Toate drepturile rezervate');
    expect(pkg.author).toBe('Luchitzaaa');
  });
});

describe('adresele paginilor', () => {
  it('se deschid din link', () => {
    expect(parseHash(href.confidentialitate())).toEqual({ name: 'confidentialitate' });
    expect(parseHash(href.despre())).toEqual({ name: 'despre' });
  });
});

import { describe, it, expect } from 'vitest';
import { MistakeBook } from './mistakes';

/** Stocare în memorie și un ceas pe care îl mutăm noi. */
function setup() {
  const data = new Map<string, string>();
  const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
  let t = 1_000_000;
  const clock = { now: () => t, days: (d: number) => (t += d * 24 * 60 * 60 * 1000) };
  return { book: new MistakeBook(storage, clock.now), storage, clock };
}

describe('caietul de greșeli (Leitner cu 3 cutii)', () => {
  it('o greșeală intră în cutia 1 și e de repetat imediat', () => {
    const { book } = setup();
    book.record('trapez', 'aria', 'aria-calc', 'Ai uitat să împarți la 2.');
    const d = book.due();
    expect(d.length).toBe(1);
    expect(d[0].box).toBe(1);
    expect(d[0].what).toMatch(/împarți la 2/);
  });

  it('răspuns bun: urcă o cutie și revine abia după interval', () => {
    const { book, clock } = setup();
    book.record('trapez', 'aria', 'g', 'x');
    const key = book.all()[0].key;
    book.review(key, true);
    expect(book.all()[0].box).toBe(2);
    expect(book.due().length).toBe(0); // cutia 2: după o zi
    clock.days(1);
    expect(book.due().length).toBe(1);
    book.review(key, true);
    expect(book.all()[0].box).toBe(3);
    clock.days(2);
    expect(book.due().length).toBe(0); // cutia 3: după trei zile
    clock.days(1);
    book.review(key, true);
    expect(book.all().length).toBe(0); // învățată, iese din caiet
    expect(book.learned).toBe(1);
  });

  it('răspuns greșit: înapoi în cutia 1, cu noul tip de greșeală', () => {
    const { book, clock } = setup();
    book.record('trapez', 'aria', 'g', 'prima');
    const key = book.all()[0].key;
    book.review(key, true);
    clock.days(1);
    book.review(key, false, 'a doua');
    const e = book.all()[0];
    expect(e.box).toBe(1);
    expect(e.what).toBe('a doua');
    expect(e.wrong).toBe(2);
  });

  it('aceeași problemă greșită de mai multe ori e o singură intrare', () => {
    const { book } = setup();
    book.record('trapez', 'aria', 'g', 'a');
    book.record('trapez', 'aria', 'g', 'b');
    expect(book.all().length).toBe(1);
    expect(book.all()[0].wrong).toBe(2);
  });

  it('o sesiune are cel mult 5 probleme și se păstrează după reîncărcare', () => {
    const { book, storage, clock } = setup();
    for (let i = 0; i < 8; i++) book.record('trapez', 'l', `g${i}`, 'x');
    expect(book.due().length).toBe(5);
    const again = new MistakeBook(storage, clock.now);
    expect(again.all().length).toBe(8);
  });

  it('date stricate în browser: intrările fără formă sunt ignorate, caietul nu cade', () => {
    const data = new Map<string, string>();
    const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
    for (const raw of ['{"v":1,"items":null}', '{"v":1,"items":{"a":null,"b":"x"}}', '{"v":1,"items":[1]}']) {
      data.set('caiet-geometrie.greseli.v1', raw);
      const book = new MistakeBook(storage);
      expect(book.all()).toEqual([]);
    }
  });

  it('merge și fără stocare (fereastră privată)', () => {
    const book = new MistakeBook(null);
    book.record('c', 'l', 'g', 'x');
    expect(book.all().length).toBe(1);
  });
});

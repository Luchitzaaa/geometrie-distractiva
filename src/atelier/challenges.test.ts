import { describe, it, expect } from 'vitest';
import { pt, type Pt } from '../core/geometry';
import { CHALLENGES } from './challenges';
import { emptyDrawing, addPoint, addSegment, addAngle, resolve, type Drawing } from './model';

const cm = (x: number, y: number) => pt(x * 40, y * 40);
const ch = (id: string) => CHALLENGES.find((c) => c.id === id)!;

/** Desenează un poligon închis, cum ar face elevul cu unealta Segment. */
function poly(ps: Pt[]): { dr: Drawing; ids: string[] } {
  let dr = emptyDrawing();
  const ids: string[] = [];
  for (const p of ps) {
    const r = addPoint(dr, { type: 'free', x: p.x, y: p.y });
    dr = r.dr;
    ids.push(r.id);
  }
  for (let i = 0; i < ids.length; i++) dr = addSegment(dr, ids[i], ids[(i + 1) % ids.length]);
  return { dr, ids };
}
const run = (id: string, dr: Drawing) => ch(id).check(dr, resolve(dr));

describe('provocările din atelier', () => {
  it('trapez isoscel: reușit', () => {
    expect(run('trapez-isoscel', poly([cm(1, 5), cm(7, 5), cm(5, 2), cm(3, 2)]).dr).ok).toBe(true);
  });
  it('trapez isoscel: spune ce lipsește, cu laturile și diagonalele', () => {
    const v = run('trapez-isoscel', poly([cm(1, 5), cm(8, 5), cm(5, 2), cm(2, 2)]).dr);
    expect(v.ok).toBe(false);
    expect(v.msg).toMatch(/laturile neparalele nu sunt egale/);
    expect(v.msg).toMatch(/AC = \d/);
  });
  it('trapez isoscel: un paralelogram nu trece, și elevul află de ce', () => {
    const v = run('trapez-isoscel', poly([cm(1, 5), cm(6, 5), cm(7, 2), cm(2, 2)]).dr);
    expect(v.ok).toBe(false);
    expect(v.msg).toMatch(/două perechi de laturi paralele/);
  });
  it('fără contur închis', () => {
    expect(run('trapez-isoscel', emptyDrawing()).msg).toMatch(/patrulater închis/);
  });
  it('trapez dreptunghic cu h = 4 cm', () => {
    expect(run('trapez-dreptunghic-h4', poly([cm(1, 6), cm(7, 6), cm(4, 2), cm(1, 2)]).dr).ok).toBe(true);
    const v = run('trapez-dreptunghic-h4', poly([cm(1, 6), cm(7, 6), cm(4, 3), cm(1, 3)]).dr);
    expect(v.ok).toBe(false);
    expect(v.msg).toMatch(/înălțimea are 3 cm, nu 4 cm/);
  });
  it('linia mijlocie de 5 cm', () => {
    expect(run('trapez-lm5', poly([cm(1, 5), cm(7, 5), cm(5, 2), cm(1.5, 2)]).dr).ok).toBe(false);
    expect(run('trapez-lm5', poly([cm(1, 5), cm(7, 5), cm(6, 2), cm(2, 2)]).dr).ok).toBe(true);
  });
  it('unghiuri suplementare, măsurate pe trapezul elevului', () => {
    const { dr, ids } = poly([cm(1, 5), cm(8, 5), cm(5, 2), cm(2, 2)]);
    const [A, B, C, D] = ids;
    let d2 = addAngle(dr, D, A, B);
    expect(run('unghiuri-suplementare', d2).ok).toBe(false);
    d2 = addAngle(d2, A, B, C);
    expect(run('unghiuri-suplementare', d2).ok).toBe(false); // ∢A + ∢B nu dă 180°
    d2 = addAngle(d2, C, D, A);
    expect(run('unghiuri-suplementare', d2).ok).toBe(true); // ∢A + ∢D = 180°
  });
});

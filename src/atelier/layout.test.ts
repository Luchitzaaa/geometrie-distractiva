import { describe, it, expect } from 'vitest';
import { emptyDrawing, addPoint, addSegment, addLine, addAngle, resolve } from './model';
import { degText, cmText, radiusText, isRightAngle, labelLayout } from './layout';

describe('valorile de pe desen', () => {
  it('≈ apare doar la valorile rotunjite', () => {
    expect(cmText(100)).toBe('2,5 cm');
    expect(cmText(Math.hypot(100, 200))).toBe('≈ 5,59 cm');
    expect(radiusText(40)).toBe('r = 1 cm');
    expect(radiusText(Math.hypot(40, 40))).toBe('r ≈ 1,41 cm');
    expect(degText(45)).toBe('45°');
    expect(degText(63.4349)).toBe('≈ 63,4°');
  });
  it('o perpendiculară construită pe o latură înclinată dă exact 90°, cu pătrățel', () => {
    let dr = emptyDrawing();
    const a = addPoint(dr, { type: 'free', x: 20, y: 40 });
    const b = addPoint(a.dr, { type: 'free', x: 260, y: 140 });
    dr = addSegment(b.dr, a.id, b.id);
    const side = dr.objs.at(-1)!.id;
    const c = addPoint(dr, { type: 'free', x: 80, y: 220 });
    dr = addLine(c.dr, 'perp', side, c.id);
    const foot = addPoint(dr, { type: 'on', line: dr.objs.at(-1)!.id, t: -90 });
    dr = addAngle(addSegment(foot.dr, c.id, foot.id), a.id, c.id, foot.id);
    // unghiul dintre latură și perpendiculară, în piciorul ei
    const r = resolve(dr);
    const d = r.lines.get(side)?.d ?? { x: 240, y: 100 };
    const n = r.lines.get(dr.objs.find((o) => o.kind === 'line')!.id)!.d;
    const deg = (Math.acos(Math.abs(d.x * n.x + d.y * n.y) / Math.hypot(d.x, d.y) / Math.hypot(n.x, n.y)) * 180) / Math.PI;
    expect(isRightAngle(deg)).toBe(true);
    expect(degText(deg)).toBe('90°');
    expect(isRightAngle(89.9)).toBe(false);
    expect(degText(89.9)).toBe('89,9°');
    expect(labelLayout(dr, r, 1).length).toBeGreaterThan(0);
  });
});

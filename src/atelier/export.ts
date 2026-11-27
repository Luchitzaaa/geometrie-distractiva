// Salvează desenul ca PNG. Desenăm direct pe canvas (nu copiem SVG-ul), ca fonturile să apară corect.
import { type Pt, pt, add, sub, scale, dist, mid } from '../core/geometry';
import { num, SQUARE, UNIT_PER_CM } from '../core/format';
import { bisectorPoint } from '../core/svg';
import { type Drawing, resolve, angleValue } from './model';

const C = {
  paper: '#fbf7ed',
  grid: 'rgba(88,128,176,0.3)',
  ink: '#1c3d8c',
  red: '#c23a2b',
  pencil: '#8e887b',
  text: '#26221c',
};

export async function exportPng(dr: Drawing, W: number, H: number, lengths: boolean): Promise<void> {
  try {
    await Promise.all([
      document.fonts.load('italic 600 16px Literata'),
      document.fonts.load('12px "JetBrains Mono"'),
    ]);
  } catch {
    /* fonturile de rezervă sunt și ele în regulă */
  }
  const k = 2; // imagine la rezoluție dublă, clară și pe ecrane bune
  const cv = document.createElement('canvas');
  cv.width = W * k;
  cv.height = H * k;
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  ctx.scale(k, k);

  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = C.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= W; x += SQUARE) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
  }
  for (let y = 0; y <= H; y += SQUARE) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
  }
  ctx.stroke();

  const r = resolve(dr);
  const seg = (a: Pt, b: Pt, color: string, w: number, dash: number[] = []) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  const label = (p: Pt, t: string, font: string, color: string) => {
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = C.paper;
    ctx.strokeText(t, p.x, p.y);
    ctx.fillStyle = color;
    ctx.fillText(t, p.x, p.y);
  };

  for (const o of dr.objs) {
    if (o.kind !== 'line') continue;
    const l = r.lines.get(o.id);
    if (!l) continue;
    const far = scale(l.d, (W + H) * 2);
    seg(sub(l.p, far), add(l.p, far), C.pencil, 1.3, [6, 4]);
  }
  for (const o of dr.objs) {
    if (o.kind !== 'segment') continue;
    const a = r.points.get(o.a);
    const b = r.points.get(o.b);
    if (!a || !b) continue;
    seg(a, b, C.ink, 2.2);
    if (lengths) {
      const m = mid(a, b);
      const n = pt(-(b.y - a.y), b.x - a.x);
      const kk = 13 / (Math.hypot(n.x, n.y) || 1);
      const p = n.y > 0 ? pt(m.x - n.x * kk, m.y - n.y * kk) : pt(m.x + n.x * kk, m.y + n.y * kk);
      label(p, `${num(dist(a, b) / UNIT_PER_CM)} cm`, '12px "JetBrains Mono", monospace', C.ink);
    }
  }
  for (const o of dr.objs) {
    if (o.kind !== 'angle') continue;
    const a = r.points.get(o.a);
    const v = r.points.get(o.v);
    const b = r.points.get(o.b);
    const val = angleValue(r, o);
    if (!a || !v || !b || val === null) continue;
    let a1 = Math.atan2(a.y - v.y, a.x - v.x);
    let a2 = Math.atan2(b.y - v.y, b.x - v.x);
    let d = a2 - a1;
    while (d <= -Math.PI) d += 2 * Math.PI;
    while (d > Math.PI) d -= 2 * Math.PI;
    if (d < 0) [a1, a2] = [a2, a1];
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(v.x, v.y, 24, a1, a1 + Math.abs(d));
    ctx.stroke();
    label(bisectorPoint(v, a, b, 44), `${num(val, 1)}°`, '12px "JetBrains Mono", monospace', C.red);
  }
  for (const o of dr.objs) {
    if (o.kind !== 'point') continue;
    const p = r.points.get(o.id);
    if (!p) continue;
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(p.x, p.y, o.def.type === 'mid' ? 3 : 3.8, 0, Math.PI * 2);
    ctx.fill();
    label(pt(p.x + 11, p.y - 11), o.name, 'italic 600 16px Literata, Georgia, serif', C.text);
  }

  const blob: Blob | null = await new Promise((res) => cv.toBlob(res, 'image/png'));
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'desen-geometrie.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

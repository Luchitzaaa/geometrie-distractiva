// Salvează desenul ca PNG. Desenăm direct pe canvas (nu copiem SVG-ul), ca fonturile să apară corect.
// Imaginea cuprinde tot desenul, oricât de mărită sau mutată e foaia de pe ecran.
import { type Pt, add, sub, scale } from '../core/geometry';
import { SQUARE } from '../core/format';
import { type Drawing, resolve, angleValue } from './model';
import { labelLayout, isRightAngle } from './layout';

const C = {
  paper: '#fbf7ed',
  grid: 'rgba(88,128,176,0.3)',
  ink: '#1c3d8c',
  red: '#c23a2b',
  pencil: '#8e887b',
  text: '#26221c',
};

const PAD = 48;

export async function exportPng(dr: Drawing): Promise<void> {
  try {
    await Promise.all([document.fonts.load('italic 600 16px Literata'), document.fonts.load('600 14px "JetBrains Mono"')]);
  } catch {
    /* fonturile de rezervă sunt și ele în regulă */
  }
  const r = resolve(dr);
  const xs: number[] = [];
  const ys: number[] = [];
  for (const p of r.points.values()) (xs.push(p.x), ys.push(p.y));
  for (const o of dr.objs) {
    if (o.kind !== 'circle') continue;
    const c = r.points.get(o.c);
    if (c) (xs.push(c.x - o.r, c.x + o.r), ys.push(c.y - o.r, c.y + o.r));
  }
  // marginile cad pe linii de pătrățele, ca în caiet
  const low = (v: number[]) => (v.length ? Math.floor((Math.min(...v) - PAD) / SQUARE) * SQUARE : 0);
  const high = (v: number[], min: number) => (v.length ? Math.ceil((Math.max(...v) + PAD) / SQUARE) * SQUARE : min);
  const [x0, y0] = [low(xs), low(ys)];
  const W = Math.max(320, high(xs, 320) - x0);
  const H = Math.max(320, high(ys, 320) - y0);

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
  ctx.translate(-x0, -y0);

  const stroke = (path: () => void, color: string, w: number, dash: number[] = []) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.setLineDash(dash);
    ctx.beginPath();
    path();
    ctx.stroke();
    ctx.setLineDash([]);
  };
  const seg = (a: Pt, b: Pt, color: string, w: number, dash: number[] = []) =>
    stroke(() => {
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }, color, w, dash);

  for (const o of dr.objs) {
    if (o.kind === 'line') {
      const l = r.lines.get(o.id);
      if (!l) continue;
      const far = scale(l.d, (W + H) * 2);
      seg(sub(l.p, far), add(l.p, far), C.pencil, 1.3, [6, 4]);
    } else if (o.kind === 'circle') {
      const c = r.points.get(o.c);
      if (c) stroke(() => ctx.arc(c.x, c.y, o.r, 0, Math.PI * 2), C.ink, 2.2);
    } else if (o.kind === 'segment') {
      const a = r.points.get(o.a);
      const b = r.points.get(o.b);
      if (a && b) seg(a, b, C.ink, 2.2);
    } else if (o.kind === 'angle') {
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
      if (isRightAngle(val)) {
        const s = 14;
        const u = { x: Math.cos(a1) * s, y: Math.sin(a1) * s };
        const w = { x: Math.cos(a2) * s, y: Math.sin(a2) * s };
        stroke(() => {
          ctx.moveTo(v.x + u.x, v.y + u.y);
          ctx.lineTo(v.x + u.x + w.x, v.y + u.y + w.y);
          ctx.lineTo(v.x + w.x, v.y + w.y);
        }, C.red, 1.6);
      } else stroke(() => ctx.arc(v.x, v.y, 24, a1, a1 + Math.abs(d)), C.red, 1.6);
    }
  }
  for (const o of dr.objs) {
    if (o.kind !== 'point') continue;
    const p = r.points.get(o.id);
    if (!p) continue;
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(p.x, p.y, o.def.type === 'mid' ? 3 : 3.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const l of labelLayout(dr, r, 1)) {
    ctx.font = l.cls === 'at-name' ? `italic 600 ${l.size}px Literata, Georgia, serif` : `600 ${l.size}px "JetBrains Mono", monospace`;
    ctx.lineWidth = 3;
    ctx.strokeStyle = C.paper;
    ctx.strokeText(l.text, l.p.x, l.p.y);
    ctx.fillStyle = l.cls === 'at-name' ? C.text : l.cls === 'at-ang' ? C.red : C.ink;
    ctx.fillText(l.text, l.p.x, l.p.y);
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

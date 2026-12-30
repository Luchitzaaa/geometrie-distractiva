// Provocările din atelier: elevul construiește ceva, iar verificarea îi spune exact ce lipsește.
import { dist, mid } from '../core/geometry';
import { UNIT_PER_CM } from '../core/format';
import { approx, degText } from './layout';
import { type Drawing, type Resolved, type AngleObj, angleValue } from './model';
import { findQuads, TOL, type QuadReport } from './detect';

export interface Verdict {
  ok: boolean;
  /** Ce vede verificarea pe desen; la eșec, ce lipsește, cu numere. */
  msg: string;
}

export interface Challenge {
  id: string;
  title: string;
  /** Ce are de făcut elevul, în două-trei rânduri. */
  task: string;
  check(dr: Drawing, r: Resolved): Verdict;
}

const cm = (u: number) => u / UNIT_PER_CM;
const f = (u: number) => `${approx(cm(u), 2, 0.00005)} cm`;
/** „= 3 cm” sau „≈ 3,35 cm”. */
const val = (v: number) => `${approx(v, 2, 0.00005)} cm`;
const is = (u: number) => (f(u).startsWith('≈') ? f(u) : `= ${f(u)}`);
const NO_QUAD = 'Încă nu văd un patrulater închis. Unește patru puncte cu patru segmente, ca să se închidă conturul.';

/** Lungimile din trapezul găsit: baze, laturi neparalele, diagonale, înălțime. */
function trapMeasures(q: QuadReport, r: Resolved) {
  const p = q.ids.map((id) => r.points.get(id)!);
  const [A, B, C, D] = p;
  const n = q.names;
  // bazele sunt perechea de laturi paralele; pentru trapez, raportul le pune primele în `why`
  const par1 = q.why[0]?.startsWith(`${n[0]}${n[1]} ∥`);
  const [b1a, b1b, b2a, b2b] = par1 ? [A, B, D, C] : [B, C, A, D];
  const [l1a, l1b, l2a, l2b] = par1 ? [A, D, B, C] : [A, B, D, C];
  const base1 = dist(b1a, b1b);
  const base2 = dist(b2a, b2b);
  // înălțimea: distanța de la un capăt al unei baze la dreapta celeilalte
  const u = { x: b1b.x - b1a.x, y: b1b.y - b1a.y };
  const h = Math.abs((b2a.x - b1a.x) * u.y - (b2a.y - b1a.y) * u.x) / Math.hypot(u.x, u.y);
  return {
    B: Math.max(base1, base2),
    b: Math.min(base1, base2),
    h,
    leg1: dist(l1a, l1b),
    leg2: dist(l2a, l2b),
    leg1Name: par1 ? `${n[0]}${n[3]}` : `${n[0]}${n[1]}`,
    leg2Name: par1 ? `${n[1]}${n[2]}` : `${n[3]}${n[2]}`,
    AC: dist(A, C),
    BD: dist(B, D),
    diag: [`${n[0]}${n[2]}`, `${n[1]}${n[3]}`],
    Lm: dist(mid(l1a, l1b), mid(l2a, l2b)),
  };
}

const isTrap = (q: QuadReport) => q.kind.startsWith('trapez');

/** Explică de ce ce a desenat elevul nu e încă trapez. */
function notTrapReason(qs: QuadReport[]): string {
  if (!qs.length) return NO_QUAD;
  const q = qs[0];
  if (q.kind === 'nu-e-convex') return q.why[0];
  if (['paralelogram', 'dreptunghi', 'romb', 'pătrat'].includes(q.kind))
    return `${q.names.join('')} are două perechi de laturi paralele, deci e ${q.kind}. Un trapez are o singură pereche.`;
  return `${q.names.join('')} nu are nicio pereche de laturi paralele. Pune baza mică pe un rând de pătrățele, ca să fie paralelă cu baza mare.`;
}

export const CHALLENGES: Challenge[] = [
  {
    id: 'trapez-isoscel',
    title: 'Un trapez isoscel',
    task: 'Construiește un trapez isoscel. Verificarea măsoară laturile, nu se uită doar la formă.',
    check(dr, r) {
      const qs = findQuads(dr, r);
      const good = qs.find((q) => q.kind === 'trapez isoscel');
      if (good) return { ok: true, msg: `${good.names.join('')} e trapez isoscel. ${good.why.slice(1).join(' ')}` };
      const t = qs.find(isTrap);
      if (!t) return { ok: false, msg: notTrapReason(qs) };
      const m = trapMeasures(t, r);
      return {
        ok: false,
        msg:
          `${t.names.join('')} e trapez, dar laturile neparalele nu sunt egale: ${m.leg1Name} ${is(m.leg1)}, ${m.leg2Name} ${is(m.leg2)}. ` +
          `Se vede și la diagonale: ${m.diag[0]} ${is(m.AC)}, ${m.diag[1]} ${is(m.BD)}.`,
      };
    },
  },
  {
    id: 'trapez-dreptunghic-h4',
    title: 'Un trapez dreptunghic cu h = 4 cm',
    task: 'Construiește un trapez dreptunghic cu înălțimea de 4 cm (adică 8 pătrățele).',
    check(dr, r) {
      const qs = findQuads(dr, r);
      const t = qs.find(isTrap);
      if (!t) return { ok: false, msg: notTrapReason(qs) };
      const m = trapMeasures(t, r);
      const hOk = Math.abs(cm(m.h) - 4) <= TOL.length;
      if (t.kind !== 'trapez dreptunghic') {
        return { ok: false, msg: `${t.names.join('')} e trapez, dar nu are unghiuri drepte. Desenează o latură pe verticală, pe o linie de pătrățele, ca să fie perpendiculară pe baze.` };
      }
      if (!hOk) return { ok: false, msg: `Trapezul e dreptunghic, dar înălțimea are ${f(m.h)}, nu 4 cm.` };
      return { ok: true, msg: `${t.names.join('')} e trapez dreptunghic, iar latura perpendiculară pe baze are ${f(m.h)}.` };
    },
  },
  {
    id: 'trapez-lm5',
    title: 'Un trapez cu linia mijlocie de 5 cm',
    task: 'Construiește un trapez oarecare a cărui linie mijlocie să aibă 5 cm. Gândește-te întâi ce sumă trebuie să aibă bazele.',
    check(dr, r) {
      const qs = findQuads(dr, r);
      const t = qs.find(isTrap);
      if (!t) return { ok: false, msg: notTrapReason(qs) };
      const m = trapMeasures(t, r);
      const lm = (cm(m.B) + cm(m.b)) / 2;
      if (Math.abs(lm - 5) <= TOL.length) return { ok: true, msg: `Bazele au ${f(m.B)} și ${f(m.b)}, deci linia mijlocie are (${f(m.B)} + ${f(m.b)}) : 2, adică ${val(lm)}.` };
      return {
        ok: false,
        msg: `Bazele au ${f(m.B)} și ${f(m.b)}, deci linia mijlocie are ${val(lm)}. Pentru 5 cm, bazele trebuie să aibă împreună 10 cm.`,
      };
    },
  },
  {
    id: 'unghiuri-suplementare',
    title: 'O pereche de unghiuri suplementare',
    task: 'Desenează un trapez și măsoară cu unealta Unghi două unghiuri care au împreună 180°.',
    check(dr, r) {
      const angles = dr.objs.filter((o): o is AngleObj => o.kind === 'angle');
      const vals = angles.map((a) => angleValue(r, a) ?? 0);
      if (angles.length < 2) return { ok: false, msg: `Ai măsurat ${angles.length === 0 ? 'niciun unghi' : 'un singur unghi'}. Măsoară două unghiuri cu unealta Unghi: atingi între două laturi sau pe vârf.` };
      for (let i = 0; i < vals.length; i++)
        for (let j = i + 1; j < vals.length; j++)
          if (Math.abs(vals[i] + vals[j] - 180) <= TOL.angle)
            return { ok: true, msg: `Unghiurile de ${degText(vals[i])} și ${degText(vals[j])} au împreună ${degText(vals[i] + vals[j])}. Sunt suplementare.` };
      const sums = [];
      for (let i = 0; i < vals.length; i++) for (let j = i + 1; j < vals.length; j++) sums.push(degText(vals[i] + vals[j]));
      return { ok: false, msg: `Niciuna dintre perechi nu dă 180° (sume: ${sums.slice(0, 4).join(', ')}). La trapez, caută unghiurile de la capetele unei laturi neparalele.` };
    },
  },
];

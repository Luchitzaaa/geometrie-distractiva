// Detectorul din atelier: găsește patrulaterele desenate de elev și spune ce sunt și de ce.
// Fără DOM. Toleranțele sunt gândite pentru desene făcute cu degetul pe pătrățele.
import { type Pt, sub, cross, len, dist, angleDeg } from '../core/geometry';
import { num, UNIT_PER_CM } from '../core/format';
import { approx, degText } from './layout';
import { type Drawing, type Id, type Resolved, type PointObj } from './model';

/** Toleranțe: unghiuri în grade, lungimi în cm. */
export const TOL = { angle: 1.5, length: 0.1 };

export type QuadKind =
  | 'nu-e-convex'
  | 'patrulater'
  | 'trapez'
  | 'trapez isoscel'
  | 'trapez dreptunghic'
  | 'paralelogram'
  | 'dreptunghi'
  | 'romb'
  | 'pătrat';

export interface QuadReport {
  /** Vârfurile, în ordinea de pe contur. */
  ids: [Id, Id, Id, Id];
  names: [string, string, string, string];
  kind: QuadKind;
  /** De ce: propoziții scurte, cu măsurătorile elevului. */
  why: string[];
}

const cmOf = (u: number) => u / UNIT_PER_CM;
const fmt = (u: number) => `${num(cmOf(u))} cm`;
/** „= 3 cm” sau, dacă e rotunjit, „≈ 3,35 cm”. */
const eq = (deg: number) => (degText(deg).startsWith('≈') ? degText(deg) : `= ${degText(deg)}`);
const is = (u: number) => (approx(cmOf(u), 2, 0.00005).startsWith('≈') ? `≈ ${fmt(u)}` : `= ${fmt(u)}`);

/** Unghiul dintre două drepte, între 0° și 90°. */
function lineAngle(a: Pt, b: Pt, c: Pt, d: Pt): number {
  const u = sub(b, a);
  const v = sub(d, c);
  const s = Math.abs(cross(u, v)) / (len(u) * len(v));
  return (Math.asin(Math.min(1, s)) * 180) / Math.PI;
}

const parallel = (a: Pt, b: Pt, c: Pt, d: Pt) => lineAngle(a, b, c, d) <= TOL.angle;
const sameLen = (x: number, y: number) => Math.abs(cmOf(x) - cmOf(y)) <= TOL.length;
const isRight = (deg: number) => Math.abs(deg - 90) <= TOL.angle;

/** Convex și fără laturi care se taie: toate produsele vectoriale consecutive au același semn. */
export function isConvex(p: Pt[]): boolean {
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = p[i];
    const b = p[(i + 1) % 4];
    const c = p[(i + 2) % 4];
    const z = cross(sub(b, a), sub(c, b));
    if (Math.abs(z) < 1e-6) return false; // trei puncte coliniare
    if (!sign) sign = Math.sign(z);
    else if (Math.sign(z) !== sign) return false;
  }
  return true;
}

/** Clasifică un patrulater dat prin cele 4 vârfuri, în ordinea de pe contur. */
export function classify(p: Pt[], n: string[]): { kind: QuadKind; why: string[] } {
  const [A, B, C, D] = p;
  const [nA, nB, nC, nD] = n;
  if (!isConvex(p)) {
    return { kind: 'nu-e-convex', why: [`${nA}${nB}${nC}${nD} nu e patrulater convex: are un colț „intrat” sau laturi care se taie.`] };
  }
  const sides = [dist(A, B), dist(B, C), dist(C, D), dist(D, A)];
  const sideName = [`${nA}${nB}`, `${nB}${nC}`, `${nC}${nD}`, `${nD}${nA}`];
  const ang = [angleDeg(D, A, B), angleDeg(A, B, C), angleDeg(B, C, D), angleDeg(C, D, A)];
  const par1 = parallel(A, B, D, C); // AB ∥ DC
  const par2 = parallel(B, C, A, D); // BC ∥ AD
  const why: string[] = [];

  if (par1 && par2) {
    why.push(`${sideName[0]} ∥ ${sideName[2]} și ${sideName[1]} ∥ ${sideName[3]}: are două perechi de laturi paralele, deci e paralelogram.`);
    const right = isRight(ang[0]);
    const rhomb = sameLen(sides[0], sides[1]);
    if (right && rhomb) {
      why.push(`Are un unghi drept (∢${nA} ${eq(ang[0])}) și două laturi alăturate egale (${fmt(sides[0])}).`);
      return { kind: 'pătrat', why };
    }
    if (right) {
      why.push(`Are un unghi drept: ∢${nA} ${eq(ang[0])}.`);
      return { kind: 'dreptunghi', why };
    }
    if (rhomb) {
      why.push(`Are două laturi alăturate egale: ${sideName[0]} = ${sideName[1]} ${is(sides[0])}.`);
      return { kind: 'romb', why };
    }
    return { kind: 'paralelogram', why };
  }

  if (par1 || par2) {
    // bazele: perechea paralelă; laturile neparalele: cealaltă pereche
    const [b1, b2, l1, l2] = par1 ? [0, 2, 1, 3] : [1, 3, 0, 2];
    why.push(`${sideName[b1]} ∥ ${sideName[b2]}, iar ${sideName[l1]} și ${sideName[l2]} nu sunt paralele: e trapez.`);
    // unghi drept pe o latură neparalelă
    const legAngles = par1 ? [[0, 3], [1, 2]] : [[0, 1], [2, 3]];
    for (const [i, j] of legAngles) {
      if (isRight(ang[i]) && isRight(ang[j])) {
        why.push(`Unghiurile ∢${n[i]} și ∢${n[j]} sunt drepte (${degText(ang[i])} și ${degText(ang[j])}).`);
        return { kind: 'trapez dreptunghic', why };
      }
    }
    if (sameLen(sides[l1], sides[l2])) {
      why.push(`Laturile neparalele sunt egale: ${sideName[l1]} ${is(sides[l1])}, ${sideName[l2]} ${is(sides[l2])}.`);
      return { kind: 'trapez isoscel', why };
    }
    why.push(`Nu e isoscel: ${sideName[l1]} ${is(sides[l1])}, dar ${sideName[l2]} ${is(sides[l2])}.`);
    return { kind: 'trapez', why };
  }

  const a1 = lineAngle(A, B, D, C);
  const a2 = lineAngle(B, C, A, D);
  why.push(`Nicio pereche de laturi opuse nu e paralelă (unghiurile dintre ele: ${degText(a1)} și ${degText(a2)}).`);
  return { kind: 'patrulater', why };
}

/** Găsește patrulaterele închise din segmentele desenate (cicluri de 4 segmente). */
export function findQuads(dr: Drawing, r: Resolved): QuadReport[] {
  const adj = new Map<Id, Set<Id>>();
  for (const o of dr.objs) {
    if (o.kind !== 'segment') continue;
    if (!adj.has(o.a)) adj.set(o.a, new Set());
    if (!adj.has(o.b)) adj.set(o.b, new Set());
    adj.get(o.a)!.add(o.b);
    adj.get(o.b)!.add(o.a);
  }
  const names = new Map(dr.objs.filter((o): o is PointObj => o.kind === 'point').map((o) => [o.id, o.name]));
  // același set de 4 puncte poate forma 3 cicluri (cu ambele diagonale desenate): îl păstrăm pe cel convex
  const seen = new Map<string, number>();
  const out: QuadReport[] = [];
  for (const [a, na] of adj) {
    for (const b of na) {
      for (const c of adj.get(b) ?? []) {
        if (c === a) continue;
        for (const d of adj.get(c) ?? []) {
          if (d === a || d === b || !adj.get(d)?.has(a)) continue;
          const key = [a, b, c, d].slice().sort().join('|');
          const prev = seen.get(key);
          if (prev !== undefined && out[prev].kind !== 'nu-e-convex') continue;
          const ids = [a, b, c, d] as [Id, Id, Id, Id];
          const p = ids.map((id) => r.points.get(id));
          if (p.some((x) => !x)) continue;
          // pornim din punctul cu numele cel mai mic, ca raportul să înceapă cu A când există
          const nm = ids.map((id) => names.get(id) ?? '?');
          const k = nm.indexOf([...nm].sort()[0]);
          const rot = <T,>(arr: T[]) => [...arr.slice(k), ...arr.slice(0, k)];
          let ordIds = rot(ids);
          let ordPts = rot(p as Pt[]);
          let ordNm = rot(nm);
          // sensul de parcurgere: spre vecinul cu numele mai mic (ABCD, nu ADCB)
          if (ordNm[3] < ordNm[1]) {
            ordIds = [ordIds[0], ordIds[3], ordIds[2], ordIds[1]];
            ordPts = [ordPts[0], ordPts[3], ordPts[2], ordPts[1]];
            ordNm = [ordNm[0], ordNm[3], ordNm[2], ordNm[1]];
          }
          const { kind, why } = classify(ordPts, ordNm);
          const rep: QuadReport = { ids: ordIds as [Id, Id, Id, Id], names: ordNm as [string, string, string, string], kind, why };
          if (prev !== undefined) {
            if (kind !== 'nu-e-convex') out[prev] = rep;
          } else {
            seen.set(key, out.length);
            out.push(rep);
          }
        }
      }
    }
  }
  return out;
}


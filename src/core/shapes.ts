// Legătura text ↔ desen: notațiile din text (AB, ∢AOB, ΔAOB, arcul AB, punctul O) sunt marcate explicit,
// nu găsite prin parsare. „AOB” poate fi unghi sau triunghi, așa că autorul spune ce este.
//
// În text:   {seg:AB}  {ang:AOB}  {tri:AOB}  {arc:AB}  {pt:O}  {circ:O}
// În desen:  elementul primește data-shape cu aceeași cheie (vezi shapeKey).
// Când treci cu mouse-ul peste unul, celălalt se face roșu. Pe ecran tactil, o atingere îl aprinde o clipă.

export type ShapeKind = 'pt' | 'seg' | 'ang' | 'tri' | 'arc' | 'circ';

const MARK = /\{(pt|seg|ang|tri|arc|circ):([A-Z][A-Z']{0,3}|[A-Z])\}/g;

const sorted = (s: string): string => [...s].sort().join('');

/** Cheia canonică: AB = BA, ∢AOB = ∢BOA (vârful rămâne la mijloc), ΔAOB = ΔBAO. */
export function shapeKey(kind: ShapeKind, name: string): string {
  switch (kind) {
    case 'seg':
    case 'arc':
    case 'tri':
      return `${kind}:${sorted(name)}`;
    case 'ang':
      return name.length === 3 ? `ang:${sorted(name[0] + name[2])[0]}${name[1]}${sorted(name[0] + name[2])[1]}` : `ang:${name}`;
    default:
      return `${kind}:${name}`;
  }
}

/** Normalizează o cheie scrisă de mână: 'seg:BA' → 'seg:AB'. Cheile deja normalizate rămân neschimbate. */
export function normShape(raw: string): string {
  const [kind, name] = raw.split(':');
  return shapeKey(kind as ShapeKind, name);
}

const SHOWN: Record<ShapeKind, (n: string) => string> = {
  pt: (n) => `<i>${n}</i>`,
  seg: (n) => `<i>${n}</i>`,
  arc: (n) => `<i>${n}</i>`,
  circ: (n) => `<i>${n}</i>`,
  ang: (n) => `∢<i>${n}</i>`,
  tri: (n) => `Δ<i>${n}</i>`,
};

/** Înlocuiește marcajele din text cu elemente apăsabile/aprinse. Textul vizibil rămâne cel obișnuit. */
export function expandShapes(html: string): string {
  if (!html.includes('{')) return html;
  return html.replace(MARK, (_m, kind: ShapeKind, name: string) => `<span class="shape-ref" data-shape="${shapeKey(kind, name)}">${SHOWN[kind](name)}</span>`);
}

/** Pune cheia pe un element de desen (sau pe orice element). */
export function tagShape(el: Element, key: string): void {
  el.setAttribute('data-shape', normShape(key));
}

/**
 * O copie transparentă și mai groasă a unui segment sau arc, pusă lângă el: ținta pe care o atinge degetul.
 * Nu are text, deci nu mărește nimic din ce se scrie pe desen.
 */
export function hitCompanion(el: SVGElement, key: string): SVGElement {
  const c = el.cloneNode(false) as SVGElement;
  c.removeAttribute('style');
  c.removeAttribute('data-piece');
  c.setAttribute('class', 'hitline');
  c.setAttribute('aria-hidden', 'true');
  tagShape(c, key);
  el.after(c);
  return c;
}

const lit = new Set<Element>();
let timer: number | undefined;

function setLit(scope: ParentNode, key: string, on: boolean): void {
  const els = scope.querySelectorAll(`[data-shape="${CSS.escape(key)}"]`);
  els.forEach((el) => {
    el.classList.toggle('shape-hi', on);
    if (on) lit.add(el);
    else lit.delete(el);
  });
}

const scopeOf = (el: Element): ParentNode => el.closest('.lesson, main') ?? document;

let installed = false;

/** Ascultătorii globali, o singură dată: hover (mouse) și atingere (deget, creion). */
export function installShapeLinks(): void {
  if (installed) return;
  installed = true;
  document.addEventListener('pointerover', (e) => {
    if ((e as PointerEvent).pointerType !== 'mouse') return;
    const t = (e.target as Element).closest?.('[data-shape]');
    if (t) setLit(scopeOf(t), t.getAttribute('data-shape')!, true);
  });
  document.addEventListener('pointerout', (e) => {
    if ((e as PointerEvent).pointerType !== 'mouse') return;
    const t = (e.target as Element).closest?.('[data-shape]');
    if (t) setLit(scopeOf(t), t.getAttribute('data-shape')!, false);
  });
  // tastatura: focusul pe un element cu cheie îl aprinde pe celălalt
  document.addEventListener('focusin', (e) => {
    const t = (e.target as Element).closest?.('[data-shape]');
    if (t) setLit(scopeOf(t), t.getAttribute('data-shape')!, true);
  });
  document.addEventListener('focusout', (e) => {
    const t = (e.target as Element).closest?.('[data-shape]');
    if (t) setLit(scopeOf(t), t.getAttribute('data-shape')!, false);
  });
  // deget: atingerea aprinde perechea 1,8 s (nu există hover)
  document.addEventListener('pointerdown', (e) => {
    if ((e as PointerEvent).pointerType === 'mouse') return;
    const t = (e.target as Element).closest?.('.shape-ref, svg [data-shape]');
    if (!t) return;
    const scope = scopeOf(t);
    lit.forEach((el) => el.classList.remove('shape-hi'));
    lit.clear();
    setLit(scope, t.getAttribute('data-shape')!, true);
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      lit.forEach((el) => el.classList.remove('shape-hi'));
      lit.clear();
    }, 1800);
  });
}

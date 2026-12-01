// Coregrafia desenelor: conturul se trasează cu pixul, apoi liniile ajutătoare în ordinea lor,
// apoi apar punctele și etichetele. La mișcare redusă nu se animă nimic: desenul apare gata făcut.
import { reducedMotion } from './motion';
import { h } from './dom';

export interface Playback {
  /** Se rezolvă când s-a terminat tot. */
  done: Promise<void>;
  /** Sare direct la final (de exemplu când elevul începe să tragă de un punct). */
  finish(): void;
}

const EASE_PEN = 'cubic-bezier(.45,.05,.35,1)';
const noop: Playback = { done: Promise.resolve(), finish: () => undefined };

/**
 * Trasare „cu pixul” printr-un stroke-dasharray construit pe loc. Merge și pentru liniile punctate:
 * modelul de liniuțe se repetă pe toată lungimea, urmat de un gol cât toată linia.
 */
export function strokeReveal(el: SVGGeometryElement, duration: number, delay = 0): Animation | null {
  let length = 0;
  try {
    length = el.getTotalLength();
  } catch {
    return null;
  }
  if (!length || reducedMotion()) return null;
  const css = getComputedStyle(el).strokeDasharray;
  const parts = css && css !== 'none' ? css.split(/[\s,]+/).map(parseFloat).filter((v) => v > 0) : [];
  let pattern: number[];
  let span: number;
  if (!parts.length) {
    pattern = [length, length];
    span = length;
  } else {
    pattern = [];
    span = 0;
    while (span < length) for (const p of parts) (pattern.push(p), (span += p));
    if (pattern.length % 2) pattern.push(0);
    pattern.push(0, length + 1);
  }
  const prev = el.style.strokeDasharray;
  el.style.strokeDasharray = pattern.join(' ');
  const anim = el.animate([{ strokeDashoffset: span }, { strokeDashoffset: 0 }], { duration, delay, easing: EASE_PEN, fill: 'backwards' });
  const restore = () => {
    el.style.strokeDasharray = prev;
  };
  anim.finished.then(restore, restore);
  return anim;
}

/** Textul apare de la stânga la dreapta, ca și cum ar fi scris în ritmul animației. */
export function writeOn(el: Element, duration = 520, delay = 0): Animation | null {
  if (reducedMotion()) return null;
  return el.animate([{ clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% 0% -20% 0)' }], {
    duration,
    delay,
    easing: 'linear',
    fill: 'backwards',
  });
}

const fade = (el: Element, duration: number, delay: number): Animation =>
  el.animate([{ opacity: 0 }, { opacity: 1 }], { duration, delay, easing: 'ease-out', fill: 'backwards' });

const isHidden = (el: Element) => {
  for (let e: Element | null = el; e && e.tagName !== 'svg'; e = e.parentElement) {
    const cs = getComputedStyle(e);
    if (cs.visibility === 'hidden' || cs.display === 'none') return true;
  }
  return false;
};

function wrap(anims: (Animation | null)[]): Playback {
  const list = anims.filter((a): a is Animation => !!a);
  if (!list.length) return noop;
  return {
    done: Promise.all(list.map((a) => a.finished.catch(() => undefined))).then(() => undefined),
    finish: () => list.forEach((a) => {
      try {
        a.finish();
      } catch {
        /* animația a fost deja anulată */
      }
    }),
  };
}

/**
 * Animația de intrare a unui desen. Ordinea: forma principală (.trap), liniile din stratul ajutător,
 * cele din stratul principal, semnele (arce, liniuțe, unghiuri drepte), apoi bucățile colorate,
 * punctele și etichetele. Elementele ascunse (pași de demonstrație care încă nu au venit) sunt sărite.
 */
export function introFigure(svg: SVGSVGElement, opts: { pace?: number } = {}): Playback {
  svg.classList.remove('intro-wait');
  // pe fișa de printat desenul trebuie să fie întreg din prima clipă
  if (reducedMotion() || svg.closest('.sheet')) return noop;
  const pace = opts.pace ?? 1;
  const q = (sel: string) => Array.from(svg.querySelectorAll<SVGGeometryElement>(sel)).filter((el) => !isHidden(el));
  const shape = q('.layer-main .trap');
  // grila unui reper sau a unui grafic e fundal: nu se desenează linie cu linie
  const notFill = (el: Element) => !el.classList.contains('fill-piece') && !el.classList.contains('plane-grid');
  // Fazele merg una după alta: liniile ajutătoare (de ex. perpendiculara care „cade”) se termină
  // înainte să înceapă cele din stratul principal (de ex. proiecția colorată).
  const phases = [
    q('.layer-aux line, .layer-aux path, .layer-aux polyline').filter(notFill),
    q('.layer-main line, .layer-main path, .layer-main polyline, .layer-main polygon:not(.trap)').filter(notFill),
    q('.layer-marks path, .layer-marks line').filter(notFill),
  ];
  const fills = q('.layer-fill polygon, .layer-fill path');
  const dots = q('.layer-marks circle, .layer-handles .hdot');
  const labels = Array.from(svg.querySelectorAll('.layer-labels text')).filter((el) => !isHidden(el));

  const anims: (Animation | null)[] = [];
  let t = 0;
  for (const el of shape) {
    anims.push(strokeReveal(el, 760 * pace, t));
    // interiorul se colorează după contur, nu înaintea lui
    anims.push(el.animate([{ fillOpacity: 0 }, { fillOpacity: 1 }], { duration: 380 * pace, delay: t + 520 * pace, fill: 'backwards' }));
    t += 620 * pace;
  }
  for (const phase of phases) {
    if (!phase.length) continue;
    phase.forEach((el, i) => anims.push(strokeReveal(el, 420 * pace, t + i * 110 * pace)));
    t += (420 + (phase.length - 1) * 110) * pace;
  }
  t += 80 * pace;
  for (const el of fills) anims.push(fade(el, 320 * pace, t));
  dots.forEach((el, i) => anims.push(fade(el, 240 * pace, t + i * 30 * pace)));
  t += 120 * pace;
  labels.forEach((el, i) => anims.push(fade(el, 260 * pace, t + i * 45 * pace)));
  return wrap(anims);
}

/**
 * Ascunde desenul până îi pornește animația, ca să nu apară întâi gata făcut și apoi să se redeseneze.
 * La mișcare redusă nu ascunde nimic.
 */
export function prepareIntro(svg: SVGSVGElement): void {
  if (!reducedMotion()) svg.classList.add('intro-wait');
}

// ——— butonul „reia” ———

const replays = new WeakMap<Element, () => void>();

/** Leagă de un desen funcția care îi reia animația; o folosesc butoanele „reia”. */
export function registerReplay(el: Element, fn: () => void): void {
  replays.set(el, fn);
}

export const getReplay = (el: Element): (() => void) | undefined => replays.get(el);

/** Mic buton „reia”, scris ca o notă de creion lângă desen. */
export function replayButton(fn: () => void, label = 'reia'): HTMLButtonElement {
  const b = h('button', { type: 'button', class: 'linkish replay', 'aria-label': 'reia animația' }, label);
  b.addEventListener('click', fn);
  return b;
}

/** Un desen cu butonul „reia” sub el, dacă desenul are o animație înregistrată. */
export function withReplay(fig: Element): HTMLElement {
  const box = h('div', { class: 'fig-replay' }, fig);
  const fn = getReplay(fig);
  if (fn) box.appendChild(replayButton(fn));
  return box;
}

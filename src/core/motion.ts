// Toate animațiile trec pe aici, ca prefers-reduced-motion să fie respectat într-un singur loc.

const mq = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

export const reducedMotion = (): boolean => !!mq?.matches;

/** Animație Web Animations; la mișcare redusă sare direct la starea finală. */
export function animate(el: Element, keyframes: Keyframe[], opts: KeyframeAnimationOptions): Promise<void> {
  const reduced = reducedMotion();
  const anim = el.animate(keyframes, {
    fill: 'forwards',
    easing: 'cubic-bezier(.3,.1,.25,1)',
    ...opts,
    duration: reduced ? 0 : (opts.duration as number),
    delay: reduced ? 0 : opts.delay,
  });
  return anim.finished.then(
    () => {
      // Păstrăm starea finală ca stil inline și eliberăm animația (mai ieftin pe telefoane vechi).
      try {
        anim.commitStyles();
        anim.cancel();
      } catch {
        /* elementul a fost scos între timp din pagină */
      }
    },
    () => undefined,
  );
}

/** Desenează un contur „cu pixul”: stroke-dashoffset de la lungimea totală la 0. */
export function drawOn(el: SVGGeometryElement, duration = 600, delay = 0): Promise<void> {
  let length = 0;
  try {
    length = el.getTotalLength();
  } catch {
    length = 0;
  }
  if (!length || reducedMotion()) return Promise.resolve();
  const prevDash = el.style.strokeDasharray;
  el.style.strokeDasharray = `${length} ${length}`;
  el.style.strokeDashoffset = `${length}`;
  const anim = el.animate([{ strokeDashoffset: length }, { strokeDashoffset: 0 }], {
    duration,
    delay,
    easing: 'cubic-bezier(.45,.05,.35,1)',
    fill: 'forwards',
  });
  const done = () => {
    anim.cancel();
    el.style.strokeDashoffset = '';
    el.style.strokeDasharray = prevDash;
  };
  return anim.finished.then(done, done);
}

export function fadeIn(el: Element, duration = 300, delay = 0): Promise<void> {
  return animate(el, [{ opacity: 0 }, { opacity: 1 }], { duration, delay });
}

/** Scuturare scurtă și discretă la răspuns greșit (lipsește la mișcare redusă). */
export function nudge(el: Element): void {
  if (reducedMotion()) return;
  el.animate(
    [
      { transform: 'translateX(0)' },
      { transform: 'translateX(-4px)' },
      { transform: 'translateX(3px)' },
      { transform: 'translateX(-2px)' },
      { transform: 'translateX(0)' },
    ],
    { duration: 280, easing: 'ease-out' },
  );
}

/** Rulează `fn` o singură dată, când elementul intră în ecran. */
export function whenVisible(el: Element, fn: () => void, threshold = 0.25): void {
  if (typeof IntersectionObserver === 'undefined') {
    fn();
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        fn();
      }
    },
    { threshold },
  );
  io.observe(el);
}

export const wait = (ms: number): Promise<void> =>
  reducedMotion() ? Promise.resolve() : new Promise((r) => setTimeout(r, ms));

// Vibrații scurte la răspuns corect, greșit, selectare. Web Vibration API are o singură intensitate (pornit/oprit),
// așa că intensitatea se simulează prin PWM: în loc de o vibrație continuă, alternăm pornit/oprit foarte repede.
// Cu cât „pornit” e mai mare față de „oprit”, cu atât se simte mai tare; schimbând raportul în timp iese un val
// care crește sau scade. Pe iPhone (Safari) navigator.vibrate nu există: acolo nu se întâmplă nimic, fără erori.

import { PREF_KEYS } from './local-data';

export type HapticType = 'tap' | 'select' | 'success' | 'error' | 'complete';

/** Un segment: durată în ms și intensitate 0–1 (raportul pornit/oprit). */
export type Ramp = { ms: number; from: number; to?: number };

/** Perioada unui ciclu PWM, ms. Sub ~16 ms motorul nu mai apucă să pornească; peste ~30 ms se simte ca un bâzâit. */
export const PWM_PERIOD = 20;
/** Cea mai scurtă pornire pe care motorul o redă. */
const MIN_ON = 2;

/** Transformă rampele în șablonul pentru navigator.vibrate: [pornit, oprit, pornit, oprit, …]. Fără DOM, testabil. */
export function pwm(ramps: Ramp[]): number[] {
  const out: number[] = [];
  const push = (on: boolean, ms: number): void => {
    if (ms <= 0) return;
    // șablonul alternă: poziții pare = pornit, impare = oprit
    if (out.length % 2 === (on ? 0 : 1)) out.push(ms);
    else if (out.length) out[out.length - 1] += ms;
    else if (!on) out.push(0, ms);
  };
  for (const r of ramps) {
    const steps = Math.max(1, Math.round(r.ms / PWM_PERIOD));
    const to = r.to ?? r.from;
    for (let i = 0; i < steps; i++) {
      const k = steps === 1 ? r.from : r.from + ((to - r.from) * i) / (steps - 1);
      const level = Math.min(1, Math.max(0, k));
      const on = level < 0.04 ? 0 : Math.max(MIN_ON, Math.round(PWM_PERIOD * level));
      push(true, on);
      push(false, PWM_PERIOD - on);
    }
  }
  while (out.length && out[out.length - 1] === 0) out.pop();
  return out;
}

const PATTERNS: Record<HapticType, Ramp[]> = {
  // o atingere ușoară
  tap: [{ ms: 20, from: 0.5 }],
  // selectare: o atingere mai clară și scurtă
  select: [{ ms: 20, from: 0.9 }],
  // corect: un val care crește, apoi un „clic” sec
  success: [
    { ms: 80, from: 0.2, to: 0.9 },
    { ms: 40, from: 0 },
    { ms: 25, from: 1 },
  ],
  // greșit: două lovituri tari care scad
  error: [
    { ms: 40, from: 1 },
    { ms: 40, from: 0 },
    { ms: 60, from: 0.8, to: 0.2 },
  ],
  // lecție/test terminat: val lung, în două trepte
  complete: [
    { ms: 100, from: 0.15, to: 1 },
    { ms: 50, from: 0 },
    { ms: 40, from: 1 },
    { ms: 50, from: 0 },
    { ms: 120, from: 1, to: 0.1 },
  ],
};

/** Șablonul fiecărui tip, ca să-l poată citi testele. */
export const hapticPattern = (type: HapticType): number[] => pwm(PATTERNS[type]);

const KEY = PREF_KEYS.haptics;

/** Telefonul poate vibra? Pe iPhone Safari și pe calculator, nu. */
export const hapticsSupported = (): boolean => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

/** Pornit implicit, dar nu și la „mișcare redusă”: cine a cerut asta nu vrea nici vibrații. */
export function hapticsEnabled(): boolean {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'on') return true;
    if (v === 'off') return false;
  } catch {
    /* stocare blocată: folosim valoarea implicită */
  }
  return !(typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
}

export function setHapticsEnabled(on: boolean): void {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    /* stocare blocată: alegerea ține doar până la reîncărcare */
  }
  if (!on && hapticsSupported()) navigator.vibrate(0);
}

/** Vibrează după tip. Nu face nimic dacă dispozitivul nu poate sau elevul a oprit vibrațiile; nu aruncă erori. */
export function haptic(type: HapticType): void {
  if (!hapticsSupported() || !hapticsEnabled()) return;
  try {
    navigator.vibrate(hapticPattern(type));
  } catch {
    /* unele browsere refuză vibrația fără gest al utilizatorului */
  }
}

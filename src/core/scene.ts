// O scenă = un desen ale cărui piese apar, se evidențiază sau se mișcă pe rând.
// Demonstrațiile animate și exemplele rezolvate sunt construite din scene.
import { board, type Board, type LayerName } from './board';
import { fadeIn, animate } from './motion';
import { strokeReveal, writeOn } from './choreo';
import { tagShape, hitCompanion } from './shapes';

export class Scene {
  readonly b: Board;
  private els = new Map<string, SVGElement>();

  constructor(w: number, h: number, label = 'desen', grid = true) {
    this.b = board(w, h, { label, cls: 'scene', grid });
  }

  get svg(): SVGSVGElement {
    return this.b.svg;
  }

  /** Adaugă o piesă. Implicit e ascunsă până la pasul în care apare. */
  add<T extends SVGElement>(id: string, el: T, layer: LayerName = 'main', visible = false): T {
    el.dataset.piece = id;
    if (!visible) el.style.visibility = 'hidden';
    this.b.layer(layer).appendChild(el);
    this.els.set(id, el);
    return el;
  }

  /**
   * Leagă piesa de notația din text (vezi shapes.ts). Cu `hit`, segmentele și arcele primesc o țintă mai groasă,
   * invizibilă, care apare și dispare odată cu ele.
   */
  tag(id: string, key: string, hit = false): this {
    const el = this.get(id);
    tagShape(el, key);
    if (hit && (el.tagName === 'line' || el.tagName === 'path')) {
      const c = hitCompanion(el, key);
      c.style.visibility = el.style.visibility;
      c.dataset.piece = `${id}~hit`;
      this.els.set(`${id}~hit`, c);
    }
    return this;
  }

  get(id: string): SVGElement {
    const el = this.els.get(id);
    if (!el) throw new Error(`Piesa „${id}” nu există în scenă`);
    return el;
  }

  /** Arată piesele. Cu animație: liniile se trasează, restul apare treptat. */
  async show(ids: string[], animated: boolean, stagger = 140): Promise<void> {
    const jobs: Promise<void>[] = [];
    ids.forEach((id, i) => {
      const el = this.get(id);
      el.style.visibility = 'visible';
      const hc = this.els.get(`${id}~hit`);
      if (hc) hc.style.visibility = 'visible';
      if (!animated) return;
      jobs.push(reveal(el, i * stagger));
    });
    await Promise.all(jobs);
  }

  hide(ids: string[]): void {
    for (const id of ids) {
      this.get(id).style.visibility = 'hidden';
      const hc = this.els.get(`${id}~hit`);
      if (hc) hc.style.visibility = 'hidden';
    }
  }

  /** Evidențiază cu roșu (accentul unic al aplicației). */
  emph(ids: string[], on = true): void {
    for (const id of ids) this.get(id).classList.toggle('em', on);
  }

  dim(ids: string[], on = true): void {
    for (const id of ids) this.get(id).classList.toggle('dim', on);
  }

  /** Mișcă o piesă cu transformări CSS (rotire, simetrie, translație). */
  async move(id: string, keyframes: Keyframe[], animated: boolean, duration = 900): Promise<void> {
    const el = this.get(id);
    if (!animated) {
      const last = keyframes[keyframes.length - 1];
      if (last.transform) el.style.transform = String(last.transform);
      if (last.opacity !== undefined) el.style.opacity = String(last.opacity);
      return;
    }
    await animate(el, keyframes, { duration });
  }
}

const finished = (a: Animation | null): Promise<void> => (a ? a.finished.then(() => undefined, () => undefined) : Promise.resolve());
const drawOn = (el: SVGGeometryElement, duration: number, delay: number) => finished(strokeReveal(el, duration, delay));

function reveal(el: SVGElement, delay: number): Promise<void> {
  // textele cu clasa .write se scriu de la stânga la dreapta, ca în caiet
  if (el.classList.contains('write')) return finished(writeOn(el, 620, delay));
  const geom = el as unknown as SVGGeometryElement;
  const stroked = typeof geom.getTotalLength === 'function' && !el.classList.contains('fill-piece') && el.tagName !== 'text';
  if (stroked) return drawOn(geom, 650, delay);
  if (el.tagName === 'g') {
    // grup: trasăm fiecare linie din el
    const parts = Array.from(el.querySelectorAll<SVGGeometryElement>('path, line, polyline, polygon, circle'));
    return Promise.all(
      parts.map((p, i) => (p.classList.contains('fill-piece') ? fadeIn(p, 300, delay) : drawOn(p, 500, delay + i * 60))),
    ).then(() => undefined);
  }
  return fadeIn(el, 350, delay);
}

// Adăugirile unei lecții (termeni apăsabili, „de ce?” la pași, legături, desen apăsabil, scenă reală),
// ținute separat de lecție, ca textele să se citească și să se corecteze dintr-un singur loc.
import type { LessonDef, LessonLink, LifeScene } from '../core/types';
import { markTerms, type TermMark } from '../core/mark-terms';
import { setDragExtras, type Ov } from '../core/dragfig';

export interface Extra {
  terms?: TermMark[];
  proofWhy?: string[];
  exampleWhy?: string[];
  needs?: LessonLink[];
  next?: LessonLink[];
  related?: LessonLink[];
  /** Ținte apăsabile pe desenul interactiv al lecției. */
  figure?: () => Ov[];
  /** Ce să apese elevul; implicit „pe o latură”. */
  figureHint?: string;
  scene?: LifeScene;
}

export function addExtras(lessons: LessonDef[], map: Record<string, Extra>): LessonDef[] {
  return lessons.map((l) => {
    const x = map[l.id];
    if (!x) return l;
    const out: LessonDef = { ...l };
    if (x.terms) out.statement = markTerms(l.statement, x.terms);
    if (x.needs || x.next || x.related) out.links = { needs: x.needs, next: x.next, related: x.related };
    if (x.scene) out.lifeScene = x.scene;
    if (x.exampleWhy && l.example) out.example = { ...l.example, why: x.exampleWhy };
    const { proofWhy, figure } = x;
    const hint = x.figureHint ?? 'Apasă pe o latură ca să afli ce e și cât are acum.';
    if (proofWhy && l.proof) {
      const proof = l.proof;
      out.proof = {
        ...proof,
        build(variant) {
          const built = proof.build(variant);
          return { scene: built.scene, steps: built.steps.map((s, i) => ({ ...s, why: proofWhy[i] })) };
        },
      };
    }
    if (figure && l.explore) {
      const explore = l.explore;
      out.explore = {
        ...explore,
        intro: `${explore.intro} ${hint}`,
        mount(host) {
          // desenul se construiește sincron în mount; țintele lecției îi sunt date doar pe durata asta
          setDragExtras(figure());
          try {
            explore.mount(host);
          } finally {
            setDragExtras([]);
          }
        },
      };
    }
    return out;
  });
}

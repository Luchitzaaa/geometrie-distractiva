// Adăugirile unei lecții (termeni apăsabili, „de ce?” la pași, legături, desen apăsabil, scenă reală),
// ținute separat de lecție, ca textele să se citească și să se corecteze dintr-un singur loc.
import type { LessonDef, LessonLink, LifeScene, QuestionGen, Mistake } from '../core/types';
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

/**
 * La unele numere, o greșeală tipică are chiar valoarea răspunsului corect (la unghiul de 90°, de pildă):
 * o scoatem, ca elevul care a răspuns bine să nu primească explicația unei greșeli.
 */
function withoutFalseMistakes<G extends QuestionGen>(gen: G): G {
  return {
    ...gen,
    make(rng) {
      const q = gen.make(rng);
      if (!('mistakes' in q) || !('answer' in q)) return q;
      return { ...q, mistakes: (q.mistakes as Mistake[]).filter((m) => m.value !== q.answer) };
    },
  };
}

export function addExtras(lessons: LessonDef[], map: Record<string, Extra>): LessonDef[] {
  return lessons.map((l) => {
    const x = map[l.id];
    if (!x) return l;
    const out: LessonDef = { ...l };
    if (l.exercises) out.exercises = l.exercises.map(withoutFalseMistakes);
    if (l.quiz) out.quiz = l.quiz.map(withoutFalseMistakes);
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

// „Explică-mi ideea” la quiz-urile din Paralelogram, Trapez, Cerc, Romb și Dreptunghi/Pătrat.
// Textele sunt cele corectate de utilizator. Formularea 1 = regula, formularea 2 = altă cale. Fără rezultatul final.
import type { LessonDef, QuestionGen } from '../core/types';

export const IDEAS: Record<string, [string, string]> = {
  "par-in-q-care": ["Paralelogramul are două perechi de laturi paralele.", "Caută varianta unde laturile opuse sunt și paralele, și egale."],
  "par-in-q-diagonale": ["Diagonala unește două vârfuri care nu sunt vecine.", "Din A pleacă spre vârful opus, nu spre vecini."],
  "par-in-q-trapez": ["Paralelogramul cere două perechi de laturi paralele.", "Numără perechile paralele ale trapezului. Câte sunt?"],
  "par-in-q-special": ["Ce are două perechi de laturi paralele e paralelogram.", "Verifică dacă laturile opuse sunt paralele în ambele perechi."],
  "par-q-p": ["Laturile opuse sunt egale. Perimetrul adună toate cele patru laturi.", "Perimetrul e de două ori suma a două laturi alăturate."],
  "par-q-adevarat": ["Compară laturile și unghiurile care stau față în față.", "Rotește figura cu o jumătate de tură. Laturile opuse se suprapun."],
  "par-q-diag": ["Diagonalele se taie în două părți egale.", "Măsoară distanța de la O la fiecare capăt al unei diagonale."],
  "par-q-bd": ["Punctul O este mijlocul diagonalei.", "Dublează BO: ajungi de la B la D."],
  "lmt-q-paralel": ["Linia mijlocie e paralelă cu a treia latură.", "Prelungește linia mijlocie și latura din față. Se întâlnesc vreodată?"],
  "lmt-q-bc": ["Linia mijlocie e jumătate din latura paralelă cu ea.", "Măsoară cu rigla linia mijlocie și latura din față. Compară."],
  "cg-q-ce": ["Centrul de greutate e punctul unde se taie medianele.", "Triunghiul stă în echilibru pe vârful unui creion pus acolo."],
  "cg-q-raport": ["Centrul de greutate împarte mediana în două părți: una e dublul celeilalte.", "Partea de la vârf e mai lungă decât cealaltă."],
  "par-aria-q": ["Aria e baza înmulțită cu înălțimea.", "Taie de-a lungul înălțimii și mută triunghiul. Apare un dreptunghi cu aceeași arie."],
  "par-aria-q-jumatate": ["Diagonala împarte paralelogramul în două triunghiuri egale.", "Rotește figura o jumătate de tură. Un triunghi ajunge peste celălalt."],
  "par-aria-q-formula": ["Aria cere o lungime măsurată perpendicular pe bază.", "Latura oblică nu e perpendiculară pe bază. Pentru arie contează distanța dintre baze."],
  "tz-care-e-trapez": ["Trapezul are exact o pereche de laturi paralele.", "Caută patrulaterul cu două laturi paralele și două care, prelungite, se întâlnesc."],
  "tz-bazele": ["Bazele sunt laturile paralele, cele din enunț.", "Prelungește laturile: cele două care nu se întâlnesc niciodată sunt bazele."],
  "tz-ce-e-inaltimea": ["Înălțimea e distanța dintre baze, măsurată perpendicular.", "Cel mai scurt drum de la o bază la cealaltă."],
  "unghi-perechea": ["Unghiurile de pe aceeași latură neparalelă fac împreună 180°.", "Latura neparalelă taie două paralele. Unghiurile de aceeași parte se completează până la 180°."],
  "iso-oarecare": ["La trapezul oarecare, doar unghiurile de pe aceeași latură neparalelă fac 180°.", "Fără altă informație, ∢B nu e fixat de ∢A."],
  "iso-care-egale": ["Trapezul isoscel are egale unghiurile de pe aceeași bază.", "Figura are o axă de simetrie. Unghiurile de pe aceeași bază se suprapun."],
  "diag-oarecare": ["La trapezul oarecare, diagonalele nu sunt, în general, egale.", "Desenează un trapez strâmb. Măsoară diagonalele."],
  "diag-adevarat": ["Trapezul isoscel are o axă de simetrie. Ce face ea cu diagonalele?", "Îndoaie figura pe axă. Ce se întâmplă cu fiecare diagonală?"],
  "proj-care": ["Proiecția cade pe baza mare, de la picior la capătul laturii.", "Coboară perpendiculara din D. Piciorul ei e pe AB."],
  "lm-ce-uneste": ["Linia mijlocie unește mijloacele laturilor neparalele.", "Găsește mijlocul fiecărei laturi neparalele. Unește-le."],
  "lm-paralela": ["Linia mijlocie e paralelă cu bazele.", "Toate punctele ei sunt la aceeași distanță de ambele baze."],
  "ls-unde-stau": ["Mijloacele diagonalelor stau pe linia mijlocie.", "Fiecare diagonală trece de la o bază la cealaltă. Mijlocul ei e la jumătatea înălțimii."],
  "unitate-arie": ["Aria se măsoară în pătrate cu latura egală cu unitatea de lungime.", "Aria se obține înmulțind două lungimi. Unitatea de măsură se înmulțește și ea."],
  "drept-care-unghiuri": ["Trapezul dreptunghic are două unghiuri drepte, pe aceeași latură.", "Latura perpendiculară pe baze are la capete două unghiuri drepte."],
  "drept-inaltimea": ["Înălțimea e latura perpendiculară pe baze.", "Caută latura care face 90° cu ambele baze."],
  "cp-q-lungime": ["Coarda mai aproape de centru e mai lungă.", "Diametrul trece prin centru și e cea mai lungă coardă. Cu cât te depărtezi de centru, coarda scade."],
  "coarda-q-afirmatie": ["Centrul și capetele coardei formează un triunghi isoscel.", "În isoscel, înălțimea din vârf are o proprietate specială. Care?"],
  "cerc-q-coarda": ["Compară coardele în funcție de distanța lor până la centru.", "Ce coardă e la distanța zero de centru?"],
  "insc-q-egale": ["Unghiurile înscrise care cuprind același arc sunt egale.", "Fiecare are jumătate din măsura aceluiași arc."],
  "cerc-q-pi": ["π e raportul dintre lungimea cercului și diametrul lui.", "Rulează o monedă o tură. Drumul împărțit la diametru dă același număr."],
  "pol-q-patrat": ["Diagonala pătratului înscris trece prin centrul cercului.", "Un unghi drept înscris cuprinde un semicerc."],
  "tan-q-pozitii": ["Tangenta atinge cercul într-un singur punct.", "Distanța de la centru la dreaptă trebuie să fie egală cu raza."],
  "ro-in-q-care": ["Rombul are toate cele patru laturi egale.", "Măsoară laturile fiecărei figuri. Caută patru egale."],
  "ro-in-q-adevarat": ["Fiecare variantă spune că o figură e și altceva. Caută un contraexemplu.", "Desenează un romb fără unghi drept. Mai e pătrat?"],
  "ro-in-q-patrat": ["Rombul are laturile egale. Ce se întâmplă cu ceilalți trei unghiuri, dacă unul e drept?", "Unghiurile opuse sunt egale. Cele alăturate se completează până la 180°."],
  "romb-q-diag": ["Diagonalele rombului sunt perpendiculare și se taie în două părți egale.", "Fiecare diagonală e axă de simetrie."],
  "romb-q-formula": ["Aria cere ca diagonalele să fie perpendiculare.", "Rombul ocupă jumătate din dreptunghiul cu laturile egale cu diagonalele."],
  "dp-in-q-adevarat": ["Citește fiecare variantă. Prima figură are toate proprietățile celei de-a doua?", "Caută un contraexemplu. Încearcă să găsești un caz în care varianta nu merge."],
  "dp-in-q-patrat": ["Pătratul are laturile egale și unghiurile drepte.", "Caută figura care îndeplinește ambele condiții."],
  "dp-in-q-romb": ["Rombul are laturile egale. Pătratul mai cere unghiurile drepte.", "Ce unghi are un pătrat?"],
  "dr-q-diag": ["Diagonalele dreptunghiului sunt egale și se taie în două părți egale.", "Oglindește dreptunghiul față de o axă de simetrie. O diagonală ajunge peste cealaltă."],
  "pat-q-diag": ["Diagonalele pătratului sunt perpendiculare, ca la romb.", "Pătratul e romb. Diagonalele rombului formează patru unghiuri drepte."],
};

/** Pune `idea` pe quiz-urile cu text aprobat, fără să schimbe enunțul, răspunsul sau variantele. */
export function withIdeas(lessons: LessonDef[]): LessonDef[] {
  return lessons.map((l) => ({
    ...l,
    quiz: l.quiz?.map((g): QuestionGen => {
      const idea = IDEAS[g.id];
      if (!idea) return g;
      return {
        id: g.id,
        make(rng) {
          const q = g.make(rng);
          return q.type === 'numeric' || q.type === 'choice' ? { ...q, idea } : q;
        },
      };
    }),
  }));
}

// Termenii capitolului, într-un fișier propriu: se descarcă împreună cu glosarele celorlalte capitole.
import type { GlossEntry } from '../../core/glossary';

const term = (id: string, title: string, lesson: string, short: string, long: string, alt: string, aliases: string[]): GlossEntry => ({ id, title, aliases, short, long, alt, see: [{ chapter: 'date', lesson }] });

export const DATE_GLOSSARY: GlossEntry[] = [
  term('produs-cartezian', 'produs cartezian', 'produsul-cartezian', 'Mulțimea tuturor perechilor ordonate cu primul element din prima mulțime și al doilea din a doua.', 'Pentru A = {1; 2} și B = {3}, produsul A × B este {(1; 3), (2; 3)}.', 'Toate combinațiile posibile de tricou și pereche de pantaloni.', ['cartezian', '×']),
  term('pereche-ordonata', 'pereche ordonată', 'produsul-cartezian', 'Două elemente scrise într-o ordine care contează, ca (2; 5). Schimbând ordinea obții, în general, altă pereche.', '(2; 5) și (5; 2) sunt perechi diferite.', 'Ca rândul și locul la cinema: rândul 2, locul 5 nu e rândul 5, locul 2.', ['pereche', 'perechi']),
  term('sistem-de-axe', 'sistem de axe ortogonale', 'sistemul-de-axe', 'Două axe ale numerelor, perpendiculare, cu aceeași origine. Se numește și reper. Cu el dai fiecărui punct din plan o pereche de numere.', 'Axa orizontală se numește Ox, cea verticală Oy, iar punctul în care se întâlnesc este O. La punctul (3; 2) mergi 3 pași pe orizontală și urci 2 pe verticală.', 'Ca străzile unui oraș desenat pe pătrățele: spui pe câte străzi la dreapta și câte în sus.', ['reper', 'axe', 'Ox', 'Oy']),
  term('abscisa', 'abscisa', 'sistemul-de-axe', 'Prima coordonată a unui punct: cât te deplasezi pe orizontală de la origine.', 'La punctul (−3; 4), abscisa este −3.', 'Numărul de pași la stânga sau la dreapta.', ['abscisă', 'x']),
  term('ordonata', 'ordonata', 'sistemul-de-axe', 'A doua coordonată a unui punct: cât urci sau cobori față de axa orizontală.', 'La punctul (−3; 4), ordonata este 4.', 'Numărul de etaje urcate sau coborâte.', ['ordonată', 'y']),
  term('distanta-puncte', 'distanța dintre două puncte', 'distanta-dintre-puncte', 'Lungimea segmentului care unește cele două puncte. În reper o afli cu teorema lui Pitagora.', 'Între (0; 0) și (3; 4) distanța este 5.', 'Drumul în linie dreaptă, peste câmp, nu pe străzi.', ['distanta']),
  term('dependenta', 'dependență', 'tabele-si-grafice', 'Legătura dintre două mărimi în care valoarea uneia ține de valoarea celeilalte.', 'Dacă un kilogram costă 5 lei, 3 kilograme costă 15 lei: costul depinde de câte kilograme iei.', 'Cu cât stai mai mult în ploaie, cu atât te uzi mai tare.', ['dependente']),
  term('grafic', 'grafic', 'tabele-si-grafice', 'Desenul în reper al perechilor de valori dintr-o dependență, ca puncte, uneori unite.', 'Pentru perechile (1; 2), (2; 4), graficul are două puncte.', 'Un desen pe care fiecare pereche de valori își are locul ei.', ['grafice', 'diagrama']),
  term('frecventa', 'frecvență', 'poligonul-frecventelor', 'Numărul care arată de câte ori apare o valoare într-un set de date.', 'În 7, 8, 7, 7, frecvența lui 7 este 3.', 'La un vot, câte buletine a primit fiecare variantă.', ['frecventa', 'frecvente']),
  term('poligon-frecvente', 'poligonul frecvențelor', 'poligonul-frecventelor', 'Linia frântă care unește punctele (valoare; frecvență), în ordinea valorilor.', 'Pentru notele 8 (de 2 ori) și 9 (de 3 ori) se unesc (8; 2) și (9; 3).', 'Profilul unui deal: urcă unde valorile apar des.', ['poligon']),
  {
    id: 'cadran',
    title: 'cadran',
    aliases: ['cadrane', 'cadranul'],
    short: 'Una dintre cele patru părți în care axele împart planul. Punctele de pe axe nu sunt în niciun cadran.',
  },
];

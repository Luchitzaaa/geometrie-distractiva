// Termenii capitolului, într-un fișier propriu: se descarcă împreună cu glosarele celorlalte capitole.
import type { GlossEntry } from '../../core/glossary';

const term = (id: string, title: string, lesson: string, short: string, long: string, alt: string, aliases: string[]): GlossEntry => ({ id, title, aliases, short, long, alt, see: [{ chapter: 'relatii-metrice', lesson }] });

export const METRICE_GLOSSARY: GlossEntry[] = [
  term('ipotenuza', 'ipotenuză', 'teorema-inaltimii', 'Latura opusă unghiului drept. Este cea mai lungă latură a triunghiului dreptunghic.', 'În triunghiul cu laturile 3, 4, 5, ipotenuza are 5.', 'Drumul scurt peste colț, în loc de cele două laturi ale colțului.', ['ipotenuza', 'ipotenuzei']),
  term('cateta', 'catetă', 'teorema-catetei', 'Fiecare dintre cele două laturi care formează unghiul drept.', 'În triunghiul 3, 4, 5, catetele au 3 și 4.', 'Cele două laturi ale colțului.', ['cateta', 'catete']),
  term('teorema-inaltimii', 'teorema înălțimii', 'teorema-inaltimii', 'Pătratul înălțimii din unghiul drept este egal cu produsul proiecțiilor catetelor pe ipotenuză.', 'Proiecții 4 și 9: înălțimea este 6.', 'Înălțimea este media geometrică a celor două bucăți de ipotenuză.', ['inaltimea']),
  term('teorema-catetei', 'teorema catetei', 'teorema-catetei', 'Pătratul unei catete este egal cu produsul dintre proiecția ei și ipotenuză.', 'Proiecție 9, ipotenuză 25: cateta este 15.', 'Fiecare catetă este media geometrică dintre bucata ei și toată ipotenuza.', []),
  term('reciproca-pitagora', 'reciproca teoremei lui Pitagora', 'pitagora-si-reciproca', 'Dacă pătratul unei laturi e egal cu suma pătratelor celorlalte două, triunghiul este dreptunghic.', '5² = 3² + 4², deci triunghiul 3, 4, 5 are un unghi drept.', 'Un test pentru unghi drept doar cu rigla.', ['reciproca lui pitagora']),
  term('sinus', 'sinus', 'functii-trigonometrice', 'Într-un triunghi dreptunghic, cateta opusă unghiului împărțită la ipotenuză.', 'Opusă 3, ipotenuză 5: sinusul este 3/5.', 'Ce parte din drumul pe pantă înseamnă urcuș.', ['sin']),
  term('cosinus', 'cosinus', 'functii-trigonometrice', 'Cateta alăturată unghiului împărțită la ipotenuză.', 'Alăturată 4, ipotenuză 5: cosinusul este 4/5.', 'Ce parte din drumul pe pantă înseamnă înaintare pe orizontală.', ['cos']),
  term('tangenta-unghi', 'tangenta unui unghi', 'functii-trigonometrice', 'Cateta opusă împărțită la cateta alăturată.', 'Opusă 3, alăturată 4: tangenta este 3/4.', 'Cât urci la fiecare metru înaintat.', ['tg']),
  term('cotangenta', 'cotangentă', 'functii-trigonometrice', 'Cateta alăturată împărțită la cateta opusă. Este inversa tangentei.', 'Alăturată 4, opusă 3: cotangenta este 4/3.', 'Cât înaintezi la fiecare metru urcat.', ['ctg']),
  term('rezolvarea-triunghiului', 'rezolvarea triunghiului dreptunghic', 'rezolvarea-triunghiului', 'Aflarea tuturor laturilor și unghiurilor din două elemente cunoscute, dintre care cel puțin o latură.', 'Din ipotenuza 12 și unghiul de 30°: catetele 6 și 6√3.', 'Completezi un puzzle din care ai deja două piese.', []),
  term('apotema', 'apotemă', 'figuri-regulate', 'Distanța de la centrul unui poligon regulat la o latură.', 'La hexagonul cu latura 4, apotema este 2√3.', 'Raza cercului care atinge din interior toate laturile.', ['apotema']),
];

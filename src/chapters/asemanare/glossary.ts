// Termenii capitolului, într-un fișier propriu: se descarcă împreună cu glosarele celorlalte capitole.
import type { GlossEntry } from '../../core/glossary';

const term = (id: string, title: string, lesson: string, short: string, long: string, alt: string, aliases: string[]): GlossEntry => ({ id, title, aliases, short, long, alt, see: [{ chapter: 'asemanare', lesson }] });

export const ASEMANARE_GLOSSARY: GlossEntry[] = [
  term('raport-segmente', 'raportul a două segmente', 'segmente-proportionale', 'Câtul lungimilor celor două segmente, măsurate cu aceeași unitate. Nu are unitate de măsură.', 'Pentru 6 cm și 9 cm, raportul este 2/3.', 'Arată de câte ori intră unul în celălalt.', ['raport', 'rapoarte']),
  term('segmente-proportionale', 'segmente proporționale', 'segmente-proportionale', 'Două perechi de segmente care au același raport.', 'Segmentele de 2 cm și 3 cm sunt proporționale cu cele de 10 cm și 15 cm.', 'Aceeași rețetă în cantitate mai mare: proporțiile nu se schimbă.', ['proportionale', 'proportie']),
  term('paralele-echidistante', 'paralele echidistante', 'teorema-lui-thales', 'Drepte paralele care taie pe o secantă segmente egale. Atunci taie segmente egale pe orice altă secantă.', 'Dacă între două linii vecine ale caietului sunt 8 mm, între prima și a patra linie sunt 24 mm.', 'Treptele unei scări desenate din profil, toate la fel de depărtate.', ['echidistante']),
  term('teorema-thales', 'teorema lui Thales', 'teorema-lui-thales', 'O paralelă la o latură a unui triunghi taie celelalte două laturi în segmente proporționale.', 'Dacă AM/MB = 2/3 și MN ∥ BC, atunci AN/NC = 2/3.', 'Paralela împarte cele două laturi în același fel.', ['thales']),
  term('reciproca-thales', 'reciproca teoremei lui Thales', 'reciproca-lui-thales', 'Dacă un segment taie două laturi în părți proporționale, atunci este paralel cu a treia latură.', 'AM/MB = AN/NC = 1 arată că MN ∥ BC.', 'Aceeași teoremă citită invers: de la rapoarte la paralele.', ['reciproca']),
  term('triunghiuri-asemenea', 'triunghiuri asemenea', 'teorema-fundamentala', 'Triunghiuri cu unghiurile egale două câte două și laturile omoloage proporționale.', 'Laturile 3, 4, 5 și 6, 8, 10 dau triunghiuri asemenea.', 'Aceeași poză, mică și mărită.', ['asemenea', 'asemanare', '∼']),
  term('raport-asemanare', 'raport de asemănare', 'teorema-fundamentala', 'Valoarea comună a rapoartelor dintre laturile omoloage a două triunghiuri asemenea.', 'De la 3, 4, 5 la 6, 8, 10 raportul este 2.', 'De câte ori ai mărit desenul.', ['raportul de asemanare']),
  term('raport-arii', 'raportul ariilor', 'raportul-ariilor', 'La două triunghiuri asemenea, raportul ariilor este pătratul raportului de asemănare.', 'Pentru raportul de asemănare 3, ariile au raportul 9.', 'Mărești o poză de 2 ori pe fiecare latură: ocupă de 4 ori mai mult loc.', ['raportul ariilor']),
  term('criteriu-asemanare', 'criteriu de asemănare', 'criterii-de-asemanare', 'O condiție scurtă care ajunge ca două triunghiuri să fie asemenea: UU, LUL sau LLL.', 'Două unghiuri de 50° și 70° în ambele triunghiuri: UU.', 'O verificare rapidă, ca să nu compari toate cele șase elemente.', ['criterii', 'UU', 'LLL']),
];

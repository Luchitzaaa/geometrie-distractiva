// Primii termeni din glosar (cei de bază ai trapezului). Lista întreagă vine odată cu lecția model.
import type { GlossEntry } from '../../core/glossary';

const at = (lesson: string) => ({ chapter: 'trapez', lesson });

export const TRAPEZ_GLOSSARY: GlossEntry[] = [
  {
    id: 'trapez',
    title: 'trapez',
    short: 'Un patrulater care are exact o pereche de laturi paralele. Celelalte două laturi nu sunt paralele.',
    long: 'Ia o foaie de caiet și desenează două linii pe rânduri diferite, una de 6 pătrățele și una de 3. Unește capetele: ai un trapez. Liniile de pe rânduri sunt bazele, cele care le unesc sunt laturile neparalele.',
    alt: 'Gândește-te la o găleată văzută din lateral: fundul și gura sunt paralele, iar pereții se strâng spre fund.',
    see: [at('ce-este-trapezul')],
  },
  {
    id: 'baza-mare',
    title: 'baza mare',
    aliases: ['baze', 'B'],
    short: 'Cea mai lungă dintre cele două laturi paralele ale trapezului. O notăm cu B.',
    long: 'În trapezul ABCD cu AB ∥ CD, dacă AB = 10 cm și CD = 4 cm, baza mare e AB, iar B = 10 cm.',
    alt: 'Dacă trapezul ar fi o masă văzută din față, baza mare e marginea mai lată.',
    see: [at('ce-este-trapezul'), at('linia-mijlocie')],
  },
  {
    id: 'baza-mica',
    title: 'baza mică',
    aliases: ['baze', 'b'],
    short: 'Cea mai scurtă dintre cele două laturi paralele ale trapezului. O notăm cu b.',
    long: 'În trapezul ABCD cu AB ∥ CD, AB = 10 cm și CD = 4 cm: baza mică e CD, deci b = 4 cm.',
    alt: 'Pe o găleată văzută din lateral, baza mică e fundul ei.',
    see: [at('ce-este-trapezul'), at('linia-mijlocie')],
  },
  {
    id: 'inaltime-trapez',
    title: 'înălțimea trapezului',
    aliases: ['h', 'inaltime'],
    short: 'Distanța dintre cele două baze: segmentul dus perpendicular de pe o bază pe cealaltă. O notăm cu h.',
    long: 'Din vârful D cobori o linie care face unghi drept cu AB și se oprește pe AB, în punctul E. DE e înălțimea. Dacă DE = 3 cm, atunci h = 3 cm, oriunde ai duce-o între baze.',
    alt: 'Cât de înalt e un raft: măsori pe verticală între polița de jos și cea de sus, nu pe diagonală.',
    see: [at('ce-este-trapezul'), at('aria-si-perimetrul')],
  },
  {
    id: 'linia-mijlocie-trapez',
    title: 'linia mijlocie (în trapez)',
    aliases: ['linie mijlocie', 'Lm'],
    short: 'Segmentul care unește mijloacele celor două laturi neparalele. E paralel cu bazele și are lungimea (B + b) : 2.',
    long: 'Cu B = 10 cm și b = 4 cm, linia mijlocie are (10 + 4) : 2 = 7 cm, adică exact media celor două baze.',
    why: 'Se prelungește o latură până întâlnește prelungirea bazei mari și se folosește linia mijlocie a unui triunghi. Pașii sunt în lecție, la demonstrație.',
    alt: 'Un raft cu trei polițe, lat jos și îngust sus: polița din mijloc are lățimea „la jumătate” între celelalte două.',
    see: [at('linia-mijlocie')],
  },
  {
    id: 'paralele',
    title: 'drepte paralele',
    aliases: ['paralel', '∥'],
    short: 'Două drepte din același plan care nu se întâlnesc oricât le-ai prelungi. Scriem AB ∥ CD.',
    long: 'Rândurile din caiet sunt paralele: distanța dintre două rânduri e aceeași peste tot, așa că nu se întâlnesc niciodată.',
    alt: 'Ca șinele de tren: merg alături la aceeași distanță și nu se ating.',
    see: [at('ce-este-trapezul'), at('unghiurile-alaturate')],
  },
];

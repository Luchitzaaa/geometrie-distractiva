# Etapa 7, capitolul Cercul: lista „înainte → după” (nimic nu e scris în cod)

Nu schimb numere, răspunsuri sau matematica. Scrie OK sau corectează sub „→ corectat”. Notația {…} e cea din cod (punct, segment, unghi, arc).

## 1. „proporțional” → „în raportul a : b : c”
Nu există în Cerc (enunțul cu arce e deja „în raportul p : q : s”). Rămâne de adăugat în Dicționar termenul **„raport / în raportul a : b : c”**, cu pizza: „O pizza tăiată în 6 felii egale. Eu iau 1 felie, tu iei 2, fratele 3. Feliile sunt în raportul 1 : 2 : 3.”

## 2. „respectiv”, „corespunzător”, „analog”
| Loc | Înainte | După |
|---|---|---|
| coarde-egale.ts:26 | …sunt dreptunghice (în M, respectiv N), cu OA = OC (ipotenuze) și OM = ON (catete). | …sunt dreptunghice: unul în M, celălalt în N. Au OA = OC (ipotenuze) și OM = ON (catete). |
| tangenta.ts:30 | …dreptunghice (în A, respectiv B), cu [OP] ipotenuză comună… | …dreptunghice: unul în A, celălalt în B. Au [OP] ipotenuză comună… |
| elemente.ts:37 | …egală cu măsura unghiului la centru corespunzător. | …egală cu măsura unghiului la centru care cuprinde arcul. |
| poligoane.ts:158 | Cât are unghiul la centru corespunzător unei laturi? | Cât are unghiul la centru care cuprinde o latură? |
| coarde-egale.ts:326 | unghiuri alterne interne: AB ∥ CD, secanta AD; B și C sunt de o parte și de alta a lui AD | unghiuri de aceeași măsură (AB ∥ CD, transversala AD); B și C sunt de o parte și de alta a lui AD |
| glossary.ts:48 | Secanta AD face cu cele două coarde unghiuri alterne interne egale… | Dreapta AD taie cele două coarde și formează unghiuri alterne interne egale… |
| formulas.ts:21 (comentariu din cod) | unghiul la centru corespunzător unei laturi | unghiul la centru care cuprinde o latură |

⚠ „alterne interne” e termen din programă și rămâne; scot doar „secanta” → „transversala” (vezi punctul 6).

## 3. Arcele: „pe care nu stă P” → figură colorată + „arcul de pe partea opusă lui P”
| Loc | Înainte | După |
|---|---|---|
| inscris.ts:135 | …iar arcul AC pe care nu stă P are 100°. | …iar arcul AC de pe partea opusă lui P (colorat în figură) are 100°. |
| inscris.ts:152 | Arcul AB pe care nu stă M are ${arc}°. | Arcul AB de pe partea opusă lui M (colorat) are ${arc}°. |
| inscris.ts:225 | Arcul AC (pe care nu stă P) are ${arc}°. | Arcul AC de pe partea opusă lui P (colorat) are ${arc}°. |
| inscris.ts:316 | etichetă „arcul AB (fără P)” | „arcul AB de pe partea opusă lui P” |
| inscris.ts:352 | …adică cel pe care nu stă P. | …adică cel de pe partea opusă lui P. |
| inscris.ts:193 | …iar M nu e pe arcul mic AB. | …iar M e pe arcul mare AB. |
| coarde-egale.ts:275 | Arcele „dintre” coarde sunt cele din stânga și din dreapta, nu cele de sus și de jos, care sunt tăiate de câte o coardă. | Arcele dintre coarde sunt cele din stânga și din dreapta (colorate în figură). Cele de sus și de jos nu sunt între coarde. |

**Definiție nouă în lecția „Elementele cercului” (la „arc”):** „Două puncte A și B împart cercul în două arce. **Arcul mic** e cel mai scurt, **arcul mare** e restul. Dacă punctele sunt capetele unui diametru, arcele sunt egale (semicercuri).”
**Figuri colorate:** arcul din enunț în culoare, celălalt estompat, la cele 3 enunțuri din inscris.ts (135, 152, 225). ⚠ Figurile există deja; adaug doar `arc` colorat în `circFig`.

⚠ La inscris.ts:193, „M nu e pe arcul mic” → „M e pe arcul mare” e același lucru; sigur pentru ∢AOB < 180°. Dacă u poate fi ≥ 180°, rămâne varianta veche. Verific în generator înainte.

## 4. „Cât e lungimea lui?” → „lungimea cercului”
| Loc | Înainte | După |
|---|---|---|
| lungime-arie.ts:140 | Un cerc are raza de ${r} cm. Cât e lungimea lui? | Un cerc are raza de ${r} cm. Cât e lungimea cercului? |

## 5. Scara și polița (Asemănare)
Nu e în Cerc; se tratează la capitolul Asemănare.

## 6. Propoziții de peste 20 de cuvinte
| Loc | Înainte | După |
|---|---|---|
| coarde-egale.ts:173 | Într-un cerc cu raza de ${r} cm, două coarde paralele de câte ${2h} cm stau de o parte și de alta a centrului. | Cercul are raza de ${r} cm. Două coarde paralele, de câte ${2h} cm, stau de o parte și de alta a centrului. |
| coarde-egale.ts:357 | Într-un cerc cu raza 5 cm și în altul cu raza 10 cm, două coarde sunt la 3 cm de centru, deci sunt egale. | Un cerc are raza 5 cm, altul 10 cm. În fiecare, o coardă e la 3 cm de centru. Deci coardele sunt egale? |
| tangenta.ts:25 | Segmentele tangente duse dintr-un punct exterior… sunt congruente, iar semidreapta… este bisectoarea unghiului lor. | Segmentele tangente duse dintr-un punct exterior sunt congruente. Semidreapta spre centru e bisectoarea unghiului lor. |
| inscris.ts:336 | Demonstrația de mai sus e făcută pentru cazul în care centrul e în interiorul unghiului; celelalte două cazuri se reduc la ea. | Demonstrația e făcută cu centrul în interiorul unghiului. Celelalte două cazuri se reduc la ea. |
| inscris.ts:337 | Centrul pe o latură: dacă PC e diametru, APC e chiar cazul din pașii 3 și 4 (…), deci APC = arcul AC : 2. | Centrul pe o latură: PC e diametru. Atunci APC e cazul din pașii 3 și 4. (triunghiul OAP e isoscel, iar AOC e exterior.) Deci APC = arcul AC : 2. |
| lungime-arie.ts:96 | cu cât feliile sunt mai subțiri, cu atât figura se apropie mai mult de un dreptunghi; aria dreptunghiului e lungime · lățime | Feliile devin tot mai subțiri. Figura seamănă tot mai bine cu un dreptunghi. Aria lui e lungime · lățime. |
| glossary.ts:49 | Tai o pizza cu două linii paralele: bucățile de margine rotunjită din stânga și din dreapta dintre tăieturi sunt la fel de lungi. | Tai o pizza cu două tăieturi paralele. Cele două margini rotunjite dintre tăieturi sunt la fel de lungi. |
| glossary.ts:85 | Te uiți la o poartă stând pe un cerc care trece prin stâlpii ei: ochii tăi sunt vârful unghiului, iar el e pe cerc. | Privești o poartă de pe un cerc care trece prin stâlpii ei. Ochii tăi sunt vârful unghiului, deci vârful e pe cerc. |

⚠ La coarde-egale.ts:357 am transformat afirmația într-o întrebare: schimbă tipul enunțului (era o afirmație greșită de verificat?). Dacă e „găsește greșeala”, păstrez afirmația: „Un cerc are raza 5 cm, altul 10 cm. În fiecare, o coardă e la 3 cm de centru. Deci coardele sunt egale.”

## 7. „unghiuri interne de aceeași parte a secantei”
Nu apare cu această formulare în Cerc. Apare „secanta AD” la coarde-egale.ts:326 și glossary.ts:48 (vezi punctul 2). Formularea cerută („unghiuri de aceeași parte a transversalei, între cele două drepte”, cu figură) se aplică la capitolele cu drepte paralele (Triunghi, Paralelogram, Trapez).

---
Aștept OK pe Cercul înainte să scriu în cod. Apoi trec la următorul capitol, câte unul.

# Demonstrații: capitolul Trapezul (ciornă pentru verificare)

Aceeași structură ca la Triunghi. Pentru fiecare lecție: **A.** ipoteză, concluzie și „pentru că" la fiecare pas al demonstrației animate. Textele pașilor rămân cele din aplicație (le numesc doar prin primele cuvinte); **B.** varianta academică.
Nu intră în cod până nu dai OK.

Notații: ∢ unghi, Δ triunghi, ≡ congruent, ∥ paralel, ⊥ perpendicular, [AB] segment, 𝒜 aria. Trapez: ABCD cu AB ∥ CD, baza mare AB = B, baza mică CD = b, înălțimea h. Cazuri de congruență: L.L.L., L.U.L., U.L.U., I.C.
**Legendă:** ⚠ = loc unde am găsit o lacună sau un text de pas care ar trebui schimbat.

---

## 1. Înălțimea e aceeași oriunde (lecția „Ce este un trapez")

### A. Demonstrația animată
**Ipoteză:** trapez ABCD, AB ∥ CD; DE ⊥ AB, CF ⊥ AB, cu E, F pe dreapta AB.
**Concluzie:** DE = CF.

1. „Avem un trapez cu AB ∥ CD…" *pentru că* ipoteza e punctul de plecare: scriem ce se dă și ce vrem să arătăm
2. „Din D ducem perpendiculara DE…" *pentru că* prin D trece o singură perpendiculară pe dreapta AB (la fel din C)
3. „DE și CF sunt perpendiculare pe aceeași dreaptă…" *pentru că* două drepte perpendiculare pe aceeași dreaptă sunt paralele
4. „DC e pe baza mică, iar EF pe dreapta bazei mari…" *pentru că* un patrulater cu laturile opuse paralele și un unghi drept este dreptunghi
5. „Într-un dreptunghi laturile opuse sunt egale…" *pentru că* laturile opuse ale dreptunghiului sunt egale; D și C erau oarecare pe baza mică, deci toate înălțimile sunt egale

### B. Varianta academică
**Teoremă.** Distanța dintre două drepte paralele este aceeași în orice punct.
**Ipoteză.** AB ∥ CD; DE ⊥ AB, CF ⊥ AB, E, F ∈ AB.
**Concluzie.** DE = CF.

1. DE ∥ CF (perpendiculare pe aceeași dreaptă AB).
2. DC ∥ EF (ipoteză: E, F ∈ AB).
3. DEFC are laturile opuse paralele: este paralelogram. Cum m(∢DEF) = 90°, este dreptunghi.
4. Laturile opuse ale paralelogramului sunt congruente: DE = CF. ∎

⚠ *Cazul E = F:* dacă D și C sunt pe aceeași perpendiculară, DE și CF coincid și DE = CF e evident. În aplicație cazul nu apare (D, C sunt pe desen distincte pe verticală).

---

## 2. Unghiurile alăturate unei laturi neparalele (lecția „Unghiurile alăturate unei laturi neparalele")

### A. Demonstrația animată
**Ipoteză:** trapez ABCD, AB ∥ CD.
**Concluzie:** ∢A + ∢D = 180° și ∢B + ∢C = 180°.

1. „Ne uităm la latura neparalelă AD…" *pentru că* ipoteza e punctul de plecare: scriem ce se dă
2. „Prelungim latura AD dincolo de D…" *pentru că* o dreaptă care taie două paralele este secantă
3. „Mutăm unghiul A de-a lungul secantei, până în D…" *pentru că* două drepte paralele tăiate de o secantă formează unghiuri corespondente congruente
4. „Unghiul mutat și ∢D stau unul lângă altul pe o dreaptă…" *pentru că* unghiurile adiacente suplementare au suma 180° (stau pe aceeași dreaptă)
5. „Același raționament merge pe latura BC…" *pentru că* același motiv, cu secanta BC

### B. Varianta academică
**Teoremă.** Într-un trapez, unghiurile alăturate unei laturi neparalele sunt suplementare.
**Ipoteză.** ABCD trapez, AB ∥ CD.
**Concluzie.** m(∢A) + m(∢D) = 180°; m(∢B) + m(∢C) = 180°.

1. Fie P pe prelungirea lui [AD, cu D între A și P.
2. AB ∥ CD, secanta AP: ∢DAB și ∢PDC sunt corespondente, deci m(∢PDC) = m(∢A).
3. ∢PDC și ∢ADC sunt adiacente suplementare (A, D, P coliniare), deci m(∢PDC) + m(∢ADC) = 180°.
4. Înlocuind: m(∢A) + m(∢D) = 180°. La fel, cu secanta BC: m(∢B) + m(∢C) = 180°. ∎

⚠ *Observație:* „P și C sunt de aceeași parte a dreptei AB" e nevoie pentru ca ∢PDC și ∢DAB să fie corespondente. Se vede din figură; în text academic o scriu într-o jumătate de frază.

---

## 3. Unghiurile de la baze, la trapezul isoscel (lecția „Trapezul isoscel: unghiurile de la baze")

### A. Demonstrația animată
**Ipoteză:** trapez isoscel ABCD (AB ∥ CD, AD = BC).
**Concluzie:** ∢A = ∢B și ∢C = ∢D.

1. „Trapezul ABCD e isoscel: AD = BC…" *pentru că* ipoteza e punctul de plecare: scriem ce se dă
2. „Ducem înălțimile DE și CF…" *pentru că* prin fiecare punct trece o singură perpendiculară pe baza mare
3. „Triunghiurile ADE și BCF sunt dreptunghice…" *pentru că* două triunghiuri dreptunghice cu ipotenuza egală și o catetă egală sunt congruente (cazul IC); înălțimile sunt egale (lecția 1)
4. „Ca să vezi asta: răsturnăm triunghiul ADE…" *pentru că* triunghiurile congruente se pot suprapune prin mișcare (aceasta e doar imaginea; demonstrația e congruența de la pasul 3)
5. „Din congruență, unghiurile de lângă baza mare sunt egale…" *pentru că* în triunghiuri congruente, unghiurile corespunzătoare sunt egale
6. „Iar din lecția 4: ∢D = 180° − ∢A…" *pentru că* unghiurile alăturate unei laturi neparalele sunt suplementare (lecția 2)

⚠ **Lacună (demonstrația animată):** pasul 3 presupune că picioarele E și F cad **pe segmentul** AB (și că ∢A, ∢B sunt cele din triunghiurile dreptunghice). Pentru trapezul isoscel e adevărat, dar nu e demonstrat în text. Propun să-l spunem scurt în pasul 2: „Pentru că AB e baza mare, înălțimile cad pe AB." ⚠ Definiția: „isoscel" înseamnă AD = BC **și** AD nu e paralelă cu BC (altfel e paralelogram). Spunem asta în ipoteză.

### B. Varianta academică (fără problema picioarelor)
**Teoremă.** Într-un trapez isoscel, unghiurile de la fiecare bază sunt congruente.
**Ipoteză.** ABCD trapez, AB ∥ CD, AB > CD, AD = BC, AD ∦ BC.
**Concluzie.** ∢A ≡ ∢B; ∢C ≡ ∢D.

1. Prin C ducem CE ∥ AD, cu E ∈ AB. Cum AB ∥ CD, AECD este paralelogram, deci CE = AD și AE = CD < AB, deci E ∈ [AB].
2. CE = AD = BC, deci ΔCEB este isoscel și ∢CEB ≡ ∢CBE.
3. CE ∥ AD, secanta AB: ∢A ≡ ∢CEB (corespondente).
4. Din 2 și 3: ∢A ≡ ∢CBE = ∢B.
5. ∢A și ∢D, respectiv ∢B și ∢C, sunt suplementare (lecția 2). Cum ∢A ≡ ∢B, rezultă ∢D ≡ ∢C. ∎

*Notă:* B nu e aceeași demonstrație ca A (A folosește înălțimile, B paralelograma). Dacă vrei B tot cu înălțimile, trebuie justificat că picioarele cad pe [AB]. Spune-mi ce preferi.

---

## 4. Diagonalele trapezului isoscel (lecția „Trapezul isoscel: diagonalele")

### A. Demonstrația animată
**Ipoteză:** trapez isoscel ABCD (AB ∥ CD, AD = BC).
**Concluzie:** AC = BD.

1. „Trapezul isoscel ABCD, cu diagonalele AC și BD." *pentru că* ipoteza e punctul de plecare: scriem ce se dă
2. „Uită-te la triunghiul ABD…" *pentru că* BD este latură a triunghiului ABD
3. „…și la triunghiul BAC…" *pentru că* AC este latură a triunghiului BAC
4. „Au latura AB comună, AD = BC… ∢DAB = ∢CBA…" *pentru că* două laturi egale și unghiul dintre ele egal înseamnă triunghiuri congruente (cazul LUL); ∢DAB = ∢CBA din lecția 3
5. „Răsturnăm triunghiul ABD peste axa trapezului…" *pentru că* triunghiurile congruente se pot suprapune prin mișcare (doar imaginea)
6. „Laturile corespunzătoare din triunghiuri congruente sunt egale…" *pentru că* în triunghiuri congruente, laturile corespunzătoare sunt egale (BD și AC sunt opuse unghiurilor egale ∢DAB și ∢CBA)

### B. Varianta academică
**Teoremă.** Diagonalele unui trapez isoscel sunt congruente.
**Ipoteză.** ABCD trapez isoscel, AB ∥ CD, AD = BC.
**Concluzie.** AC = BD.

1. În ΔDAB și ΔCBA: AD = BC (ipoteză), [AB] latură comună, ∢DAB ≡ ∢CBA (unghiurile de la baza AB, lecția 3).
2. Rezultă ΔDAB ≡ ΔCBA (L.U.L.).
3. Din congruență, laturile corespunzătoare sunt congruente: DB = CA. ∎

---

## 5. Proiecția laturii neparalele (lecția „Trapezul isoscel: proiecția laturii neparalele")

### A. Demonstrația animată
**Ipoteză:** trapez isoscel ABCD (AB ∥ CD, AD = BC); DE ⊥ AB, CF ⊥ AB, E, F ∈ [AB].
**Concluzie:** AE = (B − b) : 2.

1. „Trapezul ABCD e isoscel: AD = BC." *pentru că* ipoteza e punctul de plecare: scriem ce se dă
2. „Din D coborâm perpendiculara pe baza mare…" *pentru că* prin D trece o singură perpendiculară pe AB; AE e „umbra" lui AD pe bază
3. „La fel din C…" *pentru că* același motiv
4. „DCFE are toate unghiurile drepte…" *pentru că* un patrulater cu patru unghiuri drepte este dreptunghi; laturile opuse ale dreptunghiului sunt egale
5. „Triunghiurile ADE și BCF sunt congruente…" *pentru că* două triunghiuri dreptunghice cu ipotenuza egală și o catetă egală sunt congruente (cazul IC), ca în lecția 3
6. „Baza mare e formată din trei bucăți…" *pentru că* E și F sunt pe [AB], în ordinea A, E, F, B, deci AB = AE + EF + FB

⚠ **Lacună:** pasul 6 presupune ordinea A, E, F, B (picioarele pe segment, în această ordine). Pentru trapezul isoscel e adevărat (aceeași observație ca la lecția 3), dar nu e demonstrat. Propun să adăugăm în ipoteză: „E, F ∈ [AB]" (cum am scris mai sus) și să spunem, în pasul 2: „Pentru că AB e baza mare, picioarele cad pe segmentul AB."

### B. Varianta academică
**Teoremă.** Într-un trapez isoscel, proiecția laturii neparalele pe baza mare are lungimea (B − b) : 2.
**Ipoteză.** ABCD trapez isoscel, AB ∥ CD, AB = B > CD = b, AD = BC; DE ⊥ AB, CF ⊥ AB, E, F ∈ [AB].
**Concluzie.** AE = (B − b) : 2.

1. DE ∥ CF și DC ∥ EF; DEFC are m(∢DEF) = 90°, deci este dreptunghi. Rezultă EF = DC = b.
2. În ΔADE și ΔBCF: AD = BC (ipoteză), DE = CF (distanța dintre bazele paralele, lecția 1), m(∢E) = m(∢F) = 90°. Rezultă ΔADE ≡ ΔBCF (I.C.), deci AE = FB.
3. E, F ∈ [AB], în ordinea A, E, F, B, deci AB = AE + EF + FB, adică B = 2 · AE + b.
4. De aici AE = (B − b) : 2. ∎

---

## 6. Linia mijlocie (lecția „Linia mijlocie")

### A. Demonstrația animată
**Ipoteză:** trapez ABCD, AB ∥ CD; M mijlocul lui AD, N mijlocul lui BC.
**Concluzie:** MN ∥ AB ∥ CD și MN = (B + b) : 2.

1. „Pornim de la trapezul ABCD…" *pentru că* ipoteza e punctul de plecare: scriem ce se dă
2. „Ducem dreapta DN și o prelungim dincolo de N…" *pentru că* e o construcție ajutătoare: ne dă un triunghi mare ADE în care M și N sunt mijloace
3. „Comparăm triunghiurile DCN și EBN…" *pentru că* două unghiuri egale și latura dintre ele egală înseamnă triunghiuri congruente (cazul ULU); unghiurile opuse la vârf sunt egale; alternele interne sunt egale la paralele
4. „Din congruență rezultă BE = CD = b și DN = NE…" *pentru că* în triunghiuri congruente, laturile corespunzătoare sunt egale
5. „Acum ne uităm la triunghiul mare ADE…" *pentru că* linia mijlocie a unui triunghi unește mijloacele a două laturi, e paralelă cu a treia și are jumătate din ea
6. „Dar AE = AB + BE…" *pentru că* B e între A și E, deci AE = AB + BE = B + b

### B. Varianta academică
**Teoremă.** Linia mijlocie a unui trapez este paralelă cu bazele și are lungimea egală cu semisuma bazelor.
**Ipoteză.** ABCD trapez, AB ∥ CD; M mijlocul lui [AD], N mijlocul lui [BC].
**Concluzie.** MN ∥ AB, MN ∥ CD și MN = (AB + CD) : 2.

1. Fie E punctul în care dreapta DN taie dreapta AB.
2. În ΔDCN și ΔEBN: CN = BN (N mijlocul lui [BC]), ∢DNC ≡ ∢ENB (opuse la vârf), ∢DCN ≡ ∢EBN (alterne interne, CD ∥ BE). Rezultă ΔDCN ≡ ΔEBN (U.L.U.).
3. Deci BE = CD și DN = NE; N este mijlocul lui [DE].
4. B este între A și E (E e de partea opusă lui A față de B, ca D față de C), deci AE = AB + BE = AB + CD.
5. În ΔADE, M și N sunt mijloacele laturilor [AD] și [DE], deci MN este linie mijlocie: MN ∥ AE și MN = AE : 2 = (AB + CD) : 2.
6. AE se află pe dreapta AB, deci MN ∥ AB ∥ CD. ∎

⚠ *Pasul 4:* „B între A și E" trebuie spus explicit: dreapta DN taie baza AB dincolo de B, pentru că D și C sunt de aceeași parte a lui AB și N e între ele. Se poate scrie într-o propoziție.

---

## 7. Segmentul dintre mijloacele diagonalelor (lecția „Segmentul dintre mijloacele diagonalelor")

### A. Demonstrația animată
**Ipoteză:** trapez ABCD, AB ∥ CD, AB > CD; P mijlocul lui BD, Q mijlocul lui AC.
**Concluzie:** PQ = (B − b) : 2.

1. „Desenăm diagonalele AC și BD…" *pentru că* ipoteza e punctul de plecare: scriem ce se dă și ce vrem să aflăm
2. „Luăm și M, mijlocul lui AD…" *pentru că* linia mijlocie a unui triunghi unește mijloacele a două laturi, e paralelă cu a treia și are jumătate din ea
3. „În triunghiul ACD, M și Q sunt mijloace de laturi…" *pentru că* același motiv, în triunghiul ACD
4. „Prin M trece o singură paralelă la baze…" *pentru că* printr-un punct exterior unei drepte trece o singură paralelă la ea
5. „Cum b : 2 e mai mic decât B : 2…" *pentru că* P și Q sunt pe aceeași semidreaptă din M, iar MQ < MP, deci Q e între M și P; atunci PQ = MP − MQ

⚠ **Lacună:** pasul 5 presupune că P și Q sunt de aceeași parte a lui M pe dreapta paralelă. Se justifică: M, P, Q sunt pe paralela la baze prin M; P și Q sunt amândouă de aceeași parte a dreptei AD (partea lui B și C), deci pe aceeași semidreaptă din M. Propun să adăugăm acest lucru în „pentru că".

### B. Varianta academică
**Teoremă.** Segmentul care unește mijloacele diagonalelor unui trapez are lungimea (B − b) : 2.
**Ipoteză.** ABCD trapez, AB ∥ CD, AB = B > CD = b; P mijlocul lui [BD], Q mijlocul lui [AC].
**Concluzie.** PQ = (B − b) : 2.

1. Fie M mijlocul lui [AD]. În ΔABD, MP este linie mijlocie: MP ∥ AB și MP = B : 2.
2. În ΔACD, MQ este linie mijlocie: MQ ∥ CD și MQ = b : 2.
3. AB ∥ CD, deci MP și MQ sunt paralele cu aceeași dreaptă și trec prin M: M, P, Q sunt coliniare.
4. P și Q sunt de aceeași parte a dreptei AD (partea lui B și C), deci Q ∈ semidreapta [MP.
5. MQ = b : 2 < B : 2 = MP, deci Q ∈ [MP], iar PQ = MP − MQ = (B − b) : 2. ∎

---

## 8. Aria trapezului (lecția „Aria și perimetrul")

### A. Demonstrația animată
**Ipoteză:** trapez ABCD, AB ∥ CD, bazele B și b, înălțimea h; M mijlocul lui BC.
**Concluzie:** 𝒜(ABCD) = (B + b) · h : 2.

1. „Fie M mijlocul laturii BC…" *pentru că* ipoteza e punctul de plecare: scriem ce se dă
2. „Prelungim DM până taie prelungirea lui AB în E." *pentru că* e o construcție ajutătoare: o să ne dea un triunghi cu aceeași arie
3. „ΔCMD ≡ ΔBME (cazul ULU)…" *pentru că* două unghiuri egale și latura dintre ele egală înseamnă triunghiuri congruente (cazul ULU); unghiurile opuse la vârf sunt egale; alternele interne sunt egale la paralele
4. „Din congruență, BE = CD = b…" *pentru că* triunghiurile congruente au arii egale: trapezul pierde ΔCMD și primește ΔBME, aria rămâne aceeași
5. „AE = AB + BE = B + b…" *pentru că* aria triunghiului este baza · înălțimea : 2, iar înălțimea lui ΔADE e distanța dintre baze, h

### B. Varianta academică
**Teoremă.** Aria unui trapez este semisuma bazelor înmulțită cu înălțimea.
**Ipoteză.** ABCD trapez, AB ∥ CD, AB = B, CD = b, distanța dintre baze h.
**Concluzie.** 𝒜(ABCD) = ½ · (B + b) · h.

1. Fie M mijlocul lui [BC] și E punctul în care dreapta DM taie dreapta AB.
2. ΔCMD ≡ ΔBME (U.L.U.: CM = BM; ∢CMD ≡ ∢BME opuse la vârf; ∢MCD ≡ ∢MBE alterne interne), deci BE = CD = b și 𝒜(CMD) = 𝒜(BME).
3. 𝒜(ABCD) = 𝒜(ABMD) + 𝒜(CMD) = 𝒜(ABMD) + 𝒜(BME) = 𝒜(ADE).
4. AE = AB + BE = B + b, iar înălțimea din D a ΔADE este h. Deci 𝒜(ADE) = ½ · (B + b) · h. ∎

---

## 9. Trapezul dreptunghic (lecția „Trapezul dreptunghic")

### A. Demonstrația animată
**Ipoteză:** trapez ABCD, AB ∥ CD, AB > CD, ∢A = 90°.
**Concluzie:** ∢D = 90°; AD = h; BC² = h² + (B − b)².

1. „Trapezul ABCD are ∢A = 90°…" *pentru că* ipoteza e punctul de plecare: scriem ce se dă
2. „Din lecția 4 știm că ∢A + ∢D = 180°…" *pentru că* unghiurile alăturate unei laturi neparalele sunt suplementare (lecția 2)
3. „AD e perpendiculară pe ambele baze…" *pentru că* distanța dintre două paralele se măsoară pe o perpendiculară comună
4. „Mai ducem CF ⊥ AB…" *pentru că* AFCD are patru unghiuri drepte, deci e dreptunghi; laturile opuse ale dreptunghiului sunt egale
5. „Triunghiul CFB e dreptunghic în F…" *pentru că* teorema lui Pitagora: pătratul ipotenuzei este suma pătratelor catetelor

⚠ **Referință:** pasul 2 spune „lecția 4"; în aplicația actuală lecția despre unghiurile alăturate are alt număr, îl verific și îl corectez când intră în cod. ⚠ **Pasul 4:** „F e între A și B" e nevoie pentru FB = B − b. Se justifică: AF = DC = b < B = AB, deci F ∈ [AB]. Propun să-l adăugăm la „pentru că".

### B. Varianta academică
**Teoremă.** Într-un trapez dreptunghic, înălțimea este latura perpendiculară pe baze, iar latura oblică se află din teorema lui Pitagora.
**Ipoteză.** ABCD trapez, AB ∥ CD, AB = B > CD = b, m(∢A) = 90°.
**Concluzie.** m(∢D) = 90°; AD = h; BC² = h² + (B − b)².

1. m(∢A) + m(∢D) = 180° (lecția 2), deci m(∢D) = 90°.
2. AD ⊥ AB și AD ⊥ CD: AD este perpendiculară pe ambele baze, deci AD = h (lecția 1).
3. Fie F piciorul perpendicularei din C pe AB. AFCD are trei unghiuri drepte (A, D, F), deci este dreptunghi. Rezultă AF = CD = b și CF = AD = h.
4. AF = b < B = AB, deci F ∈ [AB] și FB = AB − AF = B − b.
5. ΔCFB este dreptunghic în F; din teorema lui Pitagora, BC² = CF² + FB² = h² + (B − b)². ∎

---

## Rezumat

| Lecția | Ce rămâne neatins | Lacune de decis |
|---|---|---|
| 1. Înălțimea oriunde | textele pașilor | niciuna |
| 2. Unghiuri alăturate | textele pașilor | „P și C de aceeași parte" |
| 3. Isoscel, unghiuri | textele pașilor | ⚠ picioarele cad pe [AB]; A și B diferă (înălțimi vs. paralelogramă) |
| 4. Isoscel, diagonale | textele pașilor | niciuna |
| 5. Proiecția | textele pașilor | ⚠ ordinea A, E, F, B |
| 6. Linia mijlocie | textele pașilor | „B între A și E" |
| 7. Segment între diagonale | textele pașilor | ⚠ P, Q de aceeași parte a lui M |
| 8. Aria | textele pașilor | niciuna |
| 9. Dreptunghic | textele pașilor | număr de lecție la „lecția 4"; F ∈ [AB] |

## De confirmat

- La lecțiile 3 și 5 vrei să adăugăm în pasul 2 fraza „Pentru că AB e baza mare, înălțimile cad pe AB"? Fără ea, demonstrația animată are o lacună. (Fraza nu schimbă niciun număr sau rezultat.)
- Lecția 3, varianta academică: păstrăm paralelograma (nu are lacune), sau o vrei cu înălțimile, ca animația?
- Lecția 1 apare în capitolul „Ce este un trapez", dar demonstrează o proprietate a dreptelor paralele. Păstrăm titlul „Înălțimea e aceeași oriunde" ca titlu de demonstrație, sau lăsăm „Demonstrație"?

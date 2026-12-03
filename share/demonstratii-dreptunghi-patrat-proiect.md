# Demonstrații: capitolul Dreptunghiul și pătratul (ciornă, pentru verificare)

Aceeași structură ca la Triunghi, Trapez și Paralelogram. Pentru fiecare lecție: **A.** ipoteză, concluzie și „pentru că" la fiecare pas al demonstrației animate (textele pașilor rămân cele din aplicație, le numesc prin primele cuvinte); **B.** „Ca în caiet"; **C.** varianta academică.
Nu intră în cod până nu dai OK. Nicio cifră și niciun rezultat nu se schimbă.

Notații: ∢ unghi, Δ triunghi, ≡ congruent, ∥ paralel, ⊥ perpendicular, [AB] segment, 𝒜 aria. Cazuri de congruență: L.L.L., L.U.L., U.L.U., C.C. (catetă-catetă).
**Numerotarea lecțiilor în aplicație:** „Ce sunt dreptunghiul și pătratul" = fără număr (intro), 1 = Dreptunghiul, 2 = Pătratul. Trimiterile la capitolul Paralelogramul: „Par. 1" = lecția „Laturile și unghiurile", „Par. 2" = „Diagonalele paralelogramului".
**Legendă:** ⚠ = de decis.

---

## 0. Paralelogram cu un unghi drept (lecția „Ce sunt dreptunghiul și pătratul")

### A. Demonstrația animată
**Ipoteză:** paralelogramul ABCD, ∢A = 90°.
**Concluzie:** ∢B = ∢C = ∢D = 90°, deci ABCD este dreptunghi.

1. „Luăm un paralelogram ABCD în care știm doar că ∢A = 90°." *pentru că* ipoteza ne spune ce avem
2. „∢B și ∢A sunt alăturate laturii AB, deci ∢B = 90°." *pentru că* în paralelogram unghiurile alăturate unei laturi sunt suplementare (Par. 1)
3. „∢C este opus lui ∢A, deci ∢C = 90°." *pentru că* în paralelogram unghiurile opuse sunt egale (Par. 1)
4. „∢D este opus lui ∢B, deci ∢D = 90°." *pentru că* același motiv
5. „Toate cele patru unghiuri sunt drepte: paralelogramul este un dreptunghi." *pentru că* asta spune definiția dreptunghiului

### B. Ca în caiet
Există deja în aplicație (aceeași demonstrație, trei pași). Rămâne cum e.

### C. Varianta academică
**Teoremă.** Un paralelogram cu un unghi drept are toate unghiurile drepte (este dreptunghi).
**Ipoteză.** ABCD paralelogram, m(∢A) = 90°.
**Concluzie.** m(∢B) = m(∢C) = m(∢D) = 90°.

1. AD ∥ BC, secanta AB: ∢A și ∢B sunt interne de aceeași parte, deci m(∢A) + m(∢B) = 180° (Par. 1). Rezultă m(∢B) = 90°.
2. Unghiurile opuse ale paralelogramului sunt congruente (Par. 1): m(∢C) = m(∢A) = 90° și m(∢D) = m(∢B) = 90°.
3. Cele patru unghiuri ale lui ABCD sunt drepte, deci ABCD este dreptunghi. ∎

---

## 1. Dreptunghiul (lecția „Dreptunghiul")

### A. Demonstrația animată
**Ipoteză:** dreptunghiul ABCD; AC ∩ BD = {O}.
**Concluzie:** AC = BD și OA = OB = OC = OD.

1. „Dreptunghiul e un paralelogram cu un unghi drept…" *pentru că* un paralelogram cu un unghi drept are toate unghiurile drepte (lecția „Ce sunt dreptunghiul și pătratul")
2. „Ducem diagonalele și comparăm triunghiurile ABC și BAD…" *pentru că* AB e comună, BC = AD (laturi opuse în paralelogram, Par. 1), iar unghiurile B și A sunt drepte
3. „Deci ΔABC ≡ ΔBAD (cazul catetă-catetă)." *pentru că* două catete egale, două câte două, dau triunghiuri dreptunghice congruente; oglindirea din animație e doar ilustrare
4. „Din congruență: AC = BD." *pentru că* AC și BD sunt ipotenuzele triunghiurilor congruente
5. „Diagonalele se și înjumătățesc…" *pentru că* diagonalele oricărui paralelogram se înjumătățesc (Par. 2): OA = OC = AC : 2 și OB = OD = BD : 2, iar AC = BD

### B. Ca în caiet (nou)
**Ipoteză:** dreptunghiul ABCD, AC ∩ BD = {O}.
**Concluzie:** AC = BD și OA = OB = OC = OD.
1. ΔABC ≡ ΔBAD (catetă-catetă): AB comună, BC = AD, ∢B = ∢A = 90°.
2. Deci AC = BD (ipotenuze).
3. Diagonalele se înjumătățesc: OA = OC = AC : 2, OB = OD = BD : 2.
4. Cum AC = BD, rezultă OA = OB = OC = OD.

### C. Varianta academică
**Teoremă.** Diagonalele unui dreptunghi sunt congruente și, împreună cu mijlocul lor comun, determină patru segmente congruente.
**Ipoteză.** ABCD dreptunghi; AC ∩ BD = {O}.
**Concluzie.** AC = BD; OA = OB = OC = OD.

1. ABCD este paralelogram, deci AD = BC (Par. 1) și diagonalele se înjumătățesc: O este mijlocul lui [AC] și al lui [BD] (Par. 2).
2. În ΔABC și ΔBAD: [AB] comună, BC = AD, ∢ABC ≡ ∢BAD (ambele drepte). Rezultă ΔABC ≡ ΔBAD (C.C.).
3. Din congruență: AC = BD.
4. OA = OC = AC : 2 și OB = OD = BD : 2. Cum AC = BD, avem OA = OB = OC = OD. ∎

---

## 2. Pătratul (lecția „Pătratul")

### A. Demonstrația animată
**Ipoteză:** pătratul ABCD (laturi egale, unghiuri drepte); AC ∩ BD = {O}.
**Concluzie:** AC = BD, AC ⊥ BD, ∢OAB = ∢OAD = 45° și 𝒜 = d² : 2 (d = AC).

1. „Pătratul are toate laturile egale și toate unghiurile drepte…" *pentru că* așa e definit; laturile egale îl fac romb, unghiurile drepte îl fac dreptunghi
2. „Fiind dreptunghi, diagonalele lui sunt egale și se înjumătățesc în O." *pentru că* aceasta e proprietatea diagonalelor dreptunghiului (lecția 1)
3. „ΔAOB ≡ ΔAOD (cazul LLL)…" *pentru că* AB = AD (laturi ale pătratului), OB = OD (diagonalele se înjumătățesc), AO comună; oglindirea e doar ilustrare
4. „Deci ∢AOB = ∢AOD. Împreună fac 180°…" *pentru că* ∢AOB și ∢AOD sunt adiacente: B, O, D sunt coliniare, cu O între B și D
5. „Tot din congruență, ∢OAB = ∢OAD = 45°… aria = d² : 2." *pentru că* ∢OAB ≡ ∢OAD (unghiuri corespondente), iar [AC] e în interiorul unghiului A (pătratul e convex), deci suma lor e 90°. Pentru arie: OA = OB = d : 2 (diagonale egale, înjumătățite), deci ΔAOB e dreptunghic în O, cu ambele catete d : 2; aria lui e (d : 2) · (d : 2) : 2, iar cele 4 triunghiuri sunt congruente (același raționament)

⚠ Pasul 5 are două afirmații (45° și aria). N-o schimb, dar o spun: dacă vrei, le despart în doi pași (atunci apare un pas în plus și se mută cele „De ce?" existente).

### B. Ca în caiet (nou)
**Ipoteză:** pătratul ABCD, AC ∩ BD = {O}.
**Concluzie:** AC = BD, AC ⊥ BD, ∢OAB = 45°, 𝒜 = d² : 2.
1. Pătratul e dreptunghi: AC = BD și se înjumătățesc în O.
2. ΔAOB ≡ ΔAOD (L.L.L.): AB = AD, OB = OD, AO comună.
3. ∢AOB = ∢AOD și ∢AOB + ∢AOD = 180°, deci fiecare e 90°: AC ⊥ BD.
4. ∢OAB = ∢OAD și ∢OAB + ∢OAD = 90°, deci ∢OAB = 45°.
5. OA = OB = d : 2, ΔAOB dreptunghic. 𝒜(ABCD) = 4 · (d : 2) · (d : 2) : 2 = d² : 2.

### C. Varianta academică
**Teoremă.** Diagonalele pătratului sunt congruente, perpendiculare, bisectoare ale unghiurilor pătratului, iar aria lui este d² : 2 (d = lungimea diagonalei).
**Ipoteză.** ABCD pătrat; AC ∩ BD = {O}; d = AC.
**Concluzie.** AC = BD; AC ⊥ BD; m(∢OAB) = m(∢OAD) = 45°; 𝒜(ABCD) = d² : 2.

1. Pătratul este dreptunghi, deci AC = BD și [AC], [BD] se înjumătățesc în O (lecția 1).
2. În ΔAOB și ΔAOD: AB = AD, OB = OD, [AO] comună. Rezultă ΔAOB ≡ ΔAOD (L.L.L.).
3. Deci ∢AOB ≡ ∢AOD. Cum O ∈ (BD), unghiurile sunt adiacente suplementare: m(∢AOB) + m(∢AOD) = 180°, deci fiecare are 90°: AC ⊥ BD.
4. Tot din congruență, ∢OAB ≡ ∢OAD. [AC] se află în interiorul ∢A, deci m(∢OAB) + m(∢OAD) = m(∢A) = 90°. Rezultă m(∢OAB) = 45°. La fel pentru celelalte unghiuri.
5. OA = OB = d : 2 (pasul 1), iar ∢AOB = 90°: 𝒜(AOB) = (d : 2) · (d : 2) : 2 = d² : 8. Cele patru triunghiuri AOB, BOC, COD, DOA sunt congruente (același raționament), deci 𝒜(ABCD) = 4 · d² : 8 = d² : 2. ∎

---

## Rezumat

| Lecția | Ce s-a schimbat | De decis |
|---|---|---|
| 0. Paralelogram cu unghi drept | „pentru că" real; variantă academică nouă | — |
| 1. Dreptunghiul | „pentru că" real; „Ca în caiet" nou; academică nouă | — |
| 2. Pătratul | pasul 5: justificarea 45° și OA = OB; „Ca în caiet" nou; academică nouă | ⚠ despart pasul 5? |

Lacune găsite: nicio contradicție. Singura propoziție care lipsea din text e „OA = OB" la pasul 5 din Pătratul (aria cere ca triunghiul AOB să aibă catetele egale); o pun în „pentru că".

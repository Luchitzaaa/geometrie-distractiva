# Demonstrații: capitolul Rombul (ciornă, pentru verificare)

Aceeași structură ca la capitolele anterioare. Pentru fiecare lecție: **A.** ipoteză, concluzie și „pentru că" la fiecare pas al demonstrației animate (textele pașilor rămân cele din aplicație, le numesc prin primele cuvinte); **B.** „Ca în caiet"; **C.** varianta academică.
Nu intră în cod până nu dai OK. Nicio cifră și niciun rezultat nu se schimbă.

Notații: ∢ unghi, Δ triunghi, ≡ congruent, ∥ paralel, ⊥ perpendicular, [AB] segment, 𝒜 aria, d₁ = AC, d₂ = BD.
**Numerotarea lecțiilor în aplicație:** „Ce este un romb" = fără număr (intro), 1 = Diagonalele rombului, 2 = Aria rombului. „Par. 1" = capitolul Paralelogramul, lecția „Laturile și unghiurile"; „Par. 2" = lecția „Diagonalele paralelogramului".
**Definiția din aplicație:** rombul e un paralelogram cu două laturi alăturate egale. Deci „rombul e paralelogram" e din definiție, nu trebuie demonstrat.
**Legendă:** ⚠ = de decis.

---

## 0. Paralelogram cu două laturi alăturate egale (lecția „Ce este un romb")

### A. Demonstrația animată
**Ipoteză:** paralelogramul ABCD, AB = AD.
**Concluzie:** AB = BC = CD = DA, deci ABCD este romb.

1. „Luăm un paralelogram ABCD în care știm doar că AB = AD." *pentru că* ipoteza ne spune ce avem
2. „Laturile opuse ale paralelogramului sunt egale, deci CD = AB." *pentru că* așa e la orice paralelogram (Par. 1)
3. „La fel, BC = AD." *pentru că* același motiv, pentru cealaltă pereche de laturi opuse
4. „Cum AB = AD, lanțul se închide: CD = AB = AD = BC." *pentru că* două lungimi egale cu a treia sunt egale între ele
5. „Toate cele patru laturi sunt egale: paralelogramul este un romb." *pentru că* asta spune definiția rombului

### B. Ca în caiet
Există deja în aplicație (aceeași demonstrație, trei pași). Rămâne cum e.

### C. Varianta academică
**Teoremă.** Într-un romb, toate laturile sunt congruente.
**Ipoteză.** ABCD paralelogram, AB = AD.
**Concluzie.** AB = BC = CD = DA.

1. Laturile opuse ale paralelogramului sunt congruente (Par. 1): CD = AB și BC = DA.
2. Din ipoteză, AB = AD. Atunci CD = AB = AD = BC. ∎

---

## 1. Diagonalele rombului (lecția „Diagonalele rombului")

### A. Demonstrația animată
**Ipoteză:** rombul ABCD; AC ∩ BD = {O}.
**Concluzie:** AC ⊥ BD și AC este bisectoarea ∢A (la fel pentru celelalte unghiuri).

1. „Rombul ABCD are toate laturile egale. Ducem diagonalele…" *pentru că* rombul e paralelogram, deci diagonalele se înjumătățesc (Par. 2): OB = OD
2. „Comparăm triunghiurile AOB și AOD…" *pentru că* AB = AD (laturi ale rombului), OB = OD (pasul 1), iar AO e comună: cele trei laturi sunt egale două câte două (cazul L.L.L.)
3. „Oglindit față de diagonala AC…" *pentru că* e doar ilustrarea congruenței din pasul 2; nu aduce nimic nou
4. „Din congruență, ∢AOB = ∢AOD… diagonalele sunt perpendiculare." *pentru că* unghiurile corespondente din triunghiuri congruente sunt egale, iar ∢AOB și ∢AOD sunt adiacente suplementare (B, O, D coliniare, O între B și D)
5. „Tot din congruență, ∢OAB = ∢OAD: AC e bisectoarea." *pentru că* unghiurile corespondente sunt egale, iar [AC] e în interiorul ∢A (rombul e convex). Pentru celelalte unghiuri, același raționament cu alte perechi de triunghiuri (de exemplu ΔBOA și ΔBOC)

### B. Ca în caiet (nou)
**Ipoteză:** rombul ABCD, AC ∩ BD = {O}.
**Concluzie:** AC ⊥ BD; AC bisectoarea ∢A.
1. Diagonalele se înjumătățesc: OB = OD.
2. ΔAOB ≡ ΔAOD (L.L.L.): AB = AD, OB = OD, AO comună.
3. ∢AOB = ∢AOD și suma lor e 180°, deci fiecare e 90°: AC ⊥ BD.
4. ∢OAB = ∢OAD, deci AC e bisectoarea ∢A. La fel pentru celelalte unghiuri.

### C. Varianta academică
**Teoremă.** Diagonalele rombului sunt perpendiculare și sunt bisectoarele unghiurilor rombului.
**Ipoteză.** ABCD romb; AC ∩ BD = {O}.
**Concluzie.** AC ⊥ BD; [AC] este bisectoarea ∢A (și, la fel, a ∢C; [BD] a ∢B și ∢D).

1. Rombul este paralelogram, deci diagonalele se înjumătățesc: O este mijlocul lui [AC] și al lui [BD] (Par. 2). În particular OB = OD.
2. În ΔAOB și ΔAOD: AB = AD (laturile rombului), OB = OD, [AO] comună. Rezultă ΔAOB ≡ ΔAOD (L.L.L.).
3. Deci ∢AOB ≡ ∢AOD. Cum O ∈ (BD), sunt adiacente suplementare: m(∢AOB) + m(∢AOD) = 180°, deci fiecare are 90°: AC ⊥ BD.
4. Tot din congruență, ∢OAB ≡ ∢OAD. [AC] e în interiorul ∢A (romb convex), deci [AC] este bisectoarea ∢A.
5. Analog, din ΔBOA ≡ ΔBOC (L.L.L.: BA = BC, OA = OC, [BO] comună) rezultă că [BD] este bisectoarea ∢B; la fel pentru ∢C și ∢D. ∎

---

## 2. Aria rombului (lecția „Aria rombului")

### A. Demonstrația animată
**Ipoteză:** rombul ABCD; AC = d₁, BD = d₂; AC ⊥ BD (lecția 1).
**Concluzie:** 𝒜(ABCD) = d₁ · d₂ : 2.

1. „Ducem diagonalele… Ele sunt perpendiculare și împart rombul în 4 triunghiuri dreptunghice." *pentru că* diagonalele rombului sunt perpendiculare (lecția 1)
2. „Desenăm dreptunghiul care are laturile paralele cu diagonalele…" *pentru că* laturile lui sunt paralele cu două drepte perpendiculare, deci unghiurile lui sunt drepte; distanța dintre paralelele duse prin A și C este chiar AC = d₁, iar dintre cele duse prin B și D este BD = d₂, deci aria lui e d₁ · d₂ (aria dreptunghiului = lungime · lățime)
3. „În colțurile dreptunghiului rămân 4 triunghiuri…" *pentru că* dreptunghiul este rombul plus aceste patru colțuri
4. „Rotim fiecare triunghi de afară cu 180°…" *pentru că* un colț, de exemplu cel de lângă latura AD, împreună cu triunghiul AOD formează un dreptunghi (trei unghiuri drepte) în care AD e diagonală; diagonala trece prin centrul dreptunghiului, iar rotirea de 180° în jurul centrului (mijlocul lui AD) duce un triunghi peste celălalt
5. „Deci rombul și cele 4 triunghiuri de afară au aceeași arie…" *pentru că* cele patru colțuri sunt congruente, pe rând, cu cele patru triunghiuri din interior, care alcătuiesc rombul; dreptunghiul = romb + colțuri = 2 · romb, deci 𝒜 = d₁ · d₂ : 2

⚠ Pasul 4 spune „cade exact peste un triunghi din interior". Adevărat, dar „de ce" (dreptunghiul AOD cu colțul) nu e spus; îl pun doar în „pentru că".

### B. Ca în caiet (nou)
**Ipoteză:** rombul ABCD, AC = d₁, BD = d₂, AC ⊥ BD.
**Concluzie:** 𝒜 = d₁ · d₂ : 2.
1. Prin vârfuri ducem paralele la diagonale: se formează un dreptunghi cu laturile d₁ și d₂, deci aria lui e d₁ · d₂.
2. Colțurile rămase în afara rombului sunt 4 triunghiuri dreptunghice, congruente pe rând cu cele 4 triunghiuri din interior (rotire de 180° în jurul mijlocului laturii).
3. Deci dreptunghiul e de două ori cât rombul: 𝒜(ABCD) = d₁ · d₂ : 2.

### C. Varianta academică
**Teoremă.** Aria unui romb este egală cu semiprodusul diagonalelor.
**Ipoteză.** ABCD romb; AC = d₁, BD = d₂; AC ⊥ BD, AC ∩ BD = {O}.
**Concluzie.** 𝒜(ABCD) = d₁ · d₂ : 2.

1. Prin A și C ducem paralele la BD, iar prin B și D paralele la AC. Ele formează un patrulater EFGH cu laturile paralele cu două drepte perpendiculare, deci cu toate unghiurile drepte: EFGH este dreptunghi.
2. Distanța dintre paralelele duse prin A și C (perpendiculare pe AC) este AC = d₁, iar dintre cele duse prin B și D este BD = d₂. Deci 𝒜(EFGH) = d₁ · d₂.
3. Fie T colțul dreptunghiului din apropierea laturii AD. Patrulaterul AODT are AT ∥ OD și DT ∥ AO, deci e paralelogram cu un unghi drept (∢AOD = 90°): este dreptunghi. Diagonala [AD] îl împarte în ΔAOD ≡ ΔDTA (L.L.L.), deci 𝒜(ΔDTA) = 𝒜(ΔAOD).
4. La fel, celelalte trei colțuri au ariile egale, pe rând, cu 𝒜(ΔAOB), 𝒜(ΔBOC), 𝒜(ΔCOD).
5. Dreptunghiul EFGH este alcătuit din romb și cele patru colțuri, iar aria celor patru colțuri este 𝒜(AOD) + 𝒜(AOB) + 𝒜(BOC) + 𝒜(COD) = 𝒜(ABCD). Deci 𝒜(EFGH) = 2 · 𝒜(ABCD), adică 𝒜(ABCD) = d₁ · d₂ : 2. ∎

---

## Rezumat

| Lecția | Ce s-a schimbat | De decis |
|---|---|---|
| 0. Paralelogram cu laturi egale | „pentru că" real; variantă academică nouă | — |
| 1. Diagonalele | „pentru că" real; „Ca în caiet" nou; academică nouă (inclusiv celelalte unghiuri) | — |
| 2. Aria | justificarea dreptunghiului și a rotirii în „pentru că"; „Ca în caiet" nou; academică nouă | — |

Lacune găsite: nicio greșeală. Trei propoziții nu erau spuse în animație și le pun în „pentru că": „rombul e convex" (bisectoare), că dreptunghiul din jurul rombului are laturile d₁ și d₂, și de ce rotirea cu 180° duce colțul peste triunghiul din interior.

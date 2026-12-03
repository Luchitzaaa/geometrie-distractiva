# Demonstrații: capitolul Paralelogramul (ciornă pentru verificare)

Aceeași structură ca la Triunghi și Trapez. Pentru fiecare lecție: **A.** ipoteză, concluzie și „pentru că" la fiecare pas al demonstrației animate (textele pașilor rămân cele din aplicație, le numesc prin primele cuvinte); **B.** varianta academică.
Nu intră în cod până nu dai OK. Nicio cifră și niciun rezultat nu se schimbă.

Notații: ∢ unghi, Δ triunghi, ≡ congruent, ∥ paralel, ⊥ perpendicular, [AB] segment, 𝒜 aria. Cazuri de congruență: L.L.L., L.U.L., U.L.U., I.C.
**Numerotarea lecțiilor în aplicație** (cum o vede elevul): „Ce este un paralelogram" = fără număr (intro), 1 = laturile și unghiurile, 2 = diagonalele, 3 = linia mijlocie în triunghi, 4 = centrul de greutate, 5 = aria. Referințele de mai jos folosesc aceste numere.
**Legendă:** ⚠ = lacună sau text de decis.

---

## 0. Orice dreptunghi este paralelogram (lecția „Ce este un paralelogram")

### A. Demonstrația animată
**Ipoteză:** dreptunghiul ABCD.
**Concluzie:** ABCD este paralelogram (AB ∥ CD și AD ∥ BC).

1. „Luăm un dreptunghi ABCD…" *pentru că* ipoteza e punctul de plecare: scriem ce se dă
2. „Laturile AD și BC sunt amândouă perpendiculare pe AB." *pentru că* într-un dreptunghi toate unghiurile sunt drepte
3. „Două drepte perpendiculare pe aceeași dreaptă sunt paralele…" *pentru că* două drepte perpendiculare pe aceeași dreaptă sunt paralele
4. „La fel, AB și DC…" *pentru că* același motiv, cu perpendiculara AD
5. „Laturile opuse sunt paralele două câte două…" *pentru că* paralelogramul se definește prin laturi opuse paralele două câte două

### B. Varianta academică
Lecția are deja „Ca în caiet" cu aceeași demonstrație (patru pași). Propun **fără variantă academică separată** (ar fi cuvânt cu cuvânt aceeași). Dacă vrei totuși comutatorul, o pun pe cea din „Ca în caiet".

---

## 1. Laturile și unghiurile paralelogramului (lecția „Laturile și unghiurile")

### A. Demonstrația animată
**Ipoteză:** paralelogram ABCD (AB ∥ CD, AD ∥ BC).
**Concluzie:** AB = CD, BC = AD, ∢B = ∢D, ∢A = ∢C.

1. „Ducem diagonala AC…" *pentru că* ipoteza e punctul de plecare; diagonala împarte paralelogramul în două triunghiuri
2. „∢BAC = ∢DCA: sunt alterne interne…" *pentru că* două drepte paralele tăiate de o secantă formează unghiuri alterne interne congruente
3. „∢DAC = ∢BCA: tot alterne interne…" *pentru că* același motiv, cu AD ∥ BC
4. „Latura AC e comună, deci ΔABC ≡ ΔCDA (cazul ULU)…" *pentru că* două unghiuri egale și latura dintre ele comună înseamnă triunghiuri congruente (cazul ULU); rotirea e doar imaginea
5. „Din congruență: AB = CD, BC = AD…" *pentru că* în triunghiuri congruente, laturile și unghiurile corespunzătoare sunt egale; ∢A = ∢C fiindcă fiecare e suma a două unghiuri egale (∢BAC + ∢CAD = ∢DCA + ∢ACB)

⚠ **Lacună mică:** pasul 2 presupune că B și D sunt de o parte și de alta a diagonalei AC (altfel unghiurile nu ar fi alterne interne). Adevărat într-un paralelogram (e convex), nu e spus. Propun să-l adaug în „pentru că" de la pasul 2.

### B. Varianta academică
**Teoremă.** Într-un paralelogram, laturile opuse sunt congruente și unghiurile opuse sunt congruente.
**Ipoteză.** ABCD paralelogram, AB ∥ CD, AD ∥ BC.
**Concluzie.** AB = CD; BC = AD; ∢B ≡ ∢D; ∢A ≡ ∢C.

1. Diagonala [AC] se află în interiorul paralelogramului (convex): B și D sunt de o parte și de alta a dreptei AC.
2. AB ∥ CD, secanta AC: ∢BAC ≡ ∢DCA (alterne interne). AD ∥ BC, secanta AC: ∢DAC ≡ ∢BCA (alterne interne).
3. În ΔABC și ΔCDA: [AC] comună, ∢BAC ≡ ∢DCA, ∢BCA ≡ ∢DAC. Rezultă ΔABC ≡ ΔCDA (U.L.U.).
4. Din congruență: AB = CD, BC = DA și ∢B ≡ ∢D.
5. [AC se află în interiorul ∢A și al ∢C, deci m(∢A) = m(∢BAC) + m(∢CAD) = m(∢DCA) + m(∢ACB) = m(∢C). ∎

---

## 2. Diagonalele paralelogramului (lecția „Diagonalele paralelogramului")

### A. Demonstrația animată
**Ipoteză:** paralelogram ABCD; AC ∩ BD = {O}.
**Concluzie:** AO = OC și BO = OD.

1. „Ducem diagonalele AC și BD…" *pentru că* ipoteza e punctul de plecare: scriem ce se dă și ce vrem să arătăm
2. „Comparăm triunghiurile AOB și COD. Știm AB = CD…" *pentru că* laturile opuse ale paralelogramului sunt egale (lecția 1)
3. „∢OAB = ∢OCD și ∢OBA = ∢ODC…" *pentru că* două drepte paralele tăiate de o secantă formează unghiuri alterne interne congruente (AB ∥ CD, secantele AC și BD)
4. „Deci ΔAOB ≡ ΔCOD (cazul ULU)…" *pentru că* două unghiuri egale și latura dintre ele egală înseamnă triunghiuri congruente (cazul ULU)
5. „Din congruență: AO = OC și BO = OD…" *pentru că* în triunghiuri congruente, laturile corespunzătoare sunt egale (AO și OC sunt opuse unghiurilor egale ∢OBA și ∢ODC)

### B. Varianta academică
**Teoremă.** Diagonalele unui paralelogram se înjumătățesc.
**Ipoteză.** ABCD paralelogram; AC ∩ BD = {O}.
**Concluzie.** AO = OC; BO = OD.

1. În ΔAOB și ΔCOD: AB = CD (laturi opuse, lecția 1).
2. AB ∥ CD, secanta AC: ∢OAB ≡ ∢OCD; secanta BD: ∢OBA ≡ ∢ODC (alterne interne; O este între A și C, respectiv între B și D, deci perechile de puncte sunt de o parte și de alta a secantelor).
3. Rezultă ΔAOB ≡ ΔCOD (U.L.U.).
4. Din congruență: AO = OC și BO = OD. ∎

*Notă:* lecția are și „Ca în caiet" cu reciproca (diagonale care se înjumătățesc ⇒ paralelogram). Rămâne cum e.

---

## 3. Linia mijlocie în triunghi (lecția „Linia mijlocie în triunghi")

### A. Demonstrația animată
**Ipoteză:** ΔABC; M mijlocul lui AB, N mijlocul lui AC.
**Concluzie:** MN ∥ BC și MN = BC : 2.

1. „M e mijlocul lui AB, iar N e mijlocul lui AC…" *pentru că* ipoteza e punctul de plecare: scriem ce se dă și ce vrem să arătăm
2. „Prelungim MN dincolo de N cu NP = MN." *pentru că* e o construcție ajutătoare: ne dă un triunghi congruent cu ΔAMN
3. „ΔAMN ≡ ΔCPN (cazul LUL)…" *pentru că* două laturi egale și unghiul dintre ele egal înseamnă triunghiuri congruente (cazul LUL); unghiurile opuse la vârf sunt egale
4. „Din congruență, CP = AM = MB…" *pentru că* în triunghiuri congruente, laturile și unghiurile corespunzătoare sunt egale; unghiurile alterne interne egale dau drepte paralele
5. „Patrulaterul MBCP are MB ∥ CP și MB = CP…" *pentru că* un patrulater cu două laturi opuse paralele și egale este paralelogram; laturile opuse ale paralelogramului sunt paralele și egale; MN e jumătate din MP

⚠ **Lacună (pasul 5):** „patrulater cu două laturi opuse paralele și egale ⇒ paralelogram" cere ca laturile MB și CP să aibă sensuri opuse (ca la un paralelogram MBCP, nu ca la un patrulater „încrucișat"). Aici e adevărat: CP e imaginea lui AM prin simetria față de N, deci vectorii CP și MB sunt opuși. Propun să adaug în „pentru că": „(CP e simetricul lui AM față de N, deci are sens opus lui MB)".

### B. Varianta academică
**Teoremă.** Linia mijlocie a unui triunghi este paralelă cu a treia latură și are jumătate din lungimea ei.
**Ipoteză.** ΔABC; M mijlocul lui [AB], N mijlocul lui [AC].
**Concluzie.** MN ∥ BC; MN = BC : 2.

1. Fie P pe semidreapta [MN, cu N între M și P și NP = MN.
2. În ΔAMN și ΔCPN: AN = CN (N mijlocul lui [AC]), MN = PN (construcție), ∢ANM ≡ ∢CNP (opuse la vârf). Rezultă ΔAMN ≡ ΔCPN (L.U.L.).
3. Deci CP = AM = MB și ∢NCP ≡ ∢NAM. M și P sunt de o parte și de alta a dreptei AC (N ∈ AC, între ele), deci aceste unghiuri sunt alterne interne pentru dreptele AB și CP cu secanta AC: CP ∥ AB.
4. Triunghiurile fiind congruente prin simetria față de N, CP este simetricul lui AM față de N, deci CP și MB au sensuri opuse. Cu MB ∥ CP și MB = CP, patrulaterul MBCP este paralelogram.
5. Rezultă MP ∥ BC și MP = BC. Cum MN = MP : 2: MN ∥ BC și MN = BC : 2. ∎

---

## 4. Centrul de greutate (lecția „Centrul de greutate")

### A. Demonstrația animată
**Ipoteză:** ΔABC; medianele BM și CN (M mijlocul lui AC, N mijlocul lui AB), BM ∩ CN = {G}.
**Concluzie:** BG = 2 · GM, CG = 2 · GN și a treia mediană trece prin G.

1. „BM și CN sunt mediane…" *pentru că* ipoteza e punctul de plecare: scriem ce se dă
2. „MN e linie mijlocie în ΔABC…" *pentru că* linia mijlocie a unui triunghi unește mijloacele a două laturi, e paralelă cu a treia și are jumătate din ea (lecția 3)
3. „Luăm P mijlocul lui BG și Q mijlocul lui CG…" *pentru că* același motiv, în ΔGBC
4. „MN și PQ sunt paralele și egale…" *pentru că* un patrulater cu două laturi opuse paralele și egale este paralelogram (MN și PQ au sensuri opuse: NM și PQ au același sens ca BC)
5. „Diagonalele lui, MP și NQ, se înjumătățesc în G…" *pentru că* diagonalele paralelogramului se înjumătățesc (lecția 2); MP e pe dreapta BM și NQ pe dreapta CN, care se taie în G; cum GP = PB (P mijlocul lui BG), BG = 2 · GP = 2 · GM
6. „A treia mediană, AD, taie și ea BM la două treimi…" *pentru că* același raționament pentru medianele BM și AD dă punctul de pe BM aflat la două treimi de B; un singur punct de pe BM are această proprietate, deci AD trece prin G

### B. Varianta academică
**Teoremă.** Medianele unui triunghi sunt concurente, iar punctul lor comun (centrul de greutate) se află pe fiecare mediană la două treimi de vârf.
**Ipoteză.** ΔABC; [BM], [CN], [AD] mediane; BM ∩ CN = {G}.
**Concluzie.** BG = 2 · GM; CG = 2 · GN; G ∈ AD.

1. MN este linie mijlocie în ΔABC (lecția 3): MN ∥ BC, MN = BC : 2.
2. Fie P mijlocul lui [BG], Q mijlocul lui [CG]. În ΔGBC, PQ este linie mijlocie: PQ ∥ BC, PQ = BC : 2.
3. MN ∥ PQ, MN = PQ, iar NM și PQ au același sens (cel al lui BC), deci patrulaterul MNPQ (vârfurile în ordinea M, N, P, Q) este paralelogram.
4. Diagonalele [MP] și [NQ] se înjumătățesc (lecția 2). Ele se află pe dreptele BM și CN, care se taie în G, deci [MP] ∩ [NQ] = {G}: G este mijlocul lui [MP] și al lui [NQ]. Rezultă GM = GP.
5. P este mijlocul lui [BG], deci GP = PB, adică BG = 2 · GP = 2 · GM. La fel, CG = 2 · GN.
6. Aplicând pașii 1–5 medianelor BM și AD (în loc de BM și CN), punctul G′ în care AD taie BM satisface BG′ = 2 · G′M. Pe [BM] există un singur punct cu această proprietate, deci G′ = G, adică G ∈ AD. ∎

---

## 5. Aria paralelogramului (lecția „Aria paralelogramului")

### A. Demonstrația animată
**Ipoteză:** paralelogram ABCD; DH ⊥ AB, H ∈ [AB]; h = DH.
**Concluzie:** 𝒜(ABCD) = AB · h.

1. „Ducem înălțimea DH pe baza AB…" *pentru că* ipoteza e punctul de plecare; înălțimea e perpendiculară pe bază
2. „Tăiem triunghiul dreptunghic AHD." *pentru că* aria rămâne aceeași la tăiere și lipire: o parte mutată nu își schimbă aria
3. „Îl mutăm spre dreapta, cât lungimea lui AB…" *pentru că* AD și BC sunt paralele și egale (lecția 1), deci mutarea lui AD pe BC duce triunghiul exact în colțul rămas liber
4. „Am obținut dreptunghiul HH′CD…" *pentru că* nu am adăugat și nu am pierdut nimic; HH′ = AB și lățimea e h
5. „Așadar aria paralelogramului = AB · h…" *pentru că* aria dreptunghiului este lungime · lățime

⚠ **Lacună:** animația tratează doar cazul în care piciorul H cade pe segmentul AB (∢A ascuțit). Dacă ∢A e obtuz, H cade în afara lui AB; paralelogramul se transformă în dreptunghi tot cu triunghiuri congruente, dar în alt fel (se adaugă un triunghi și se scoate un triunghi congruent). Propun să notăm în „pentru că" de la pasul 1: „Aici H cade pe AB; cazul în care cade în afară se tratează la fel, cu triunghiuri congruente (varianta academică)."

### B. Varianta academică
**Teoremă.** Aria unui paralelogram este produsul dintre o latură și înălțimea corespunzătoare ei.
**Ipoteză.** ABCD paralelogram; DH ⊥ AB, CH′ ⊥ AB, H, H′ ∈ AB; h = DH.
**Concluzie.** 𝒜(ABCD) = AB · h.

1. DH ∥ CH′ (perpendiculare pe AB) și DC ∥ HH′: HH′CD este dreptunghi. Rezultă HH′ = DC = AB și CH′ = DH = h.
2. ΔAHD ≡ ΔBH′C (I.C.: AD = BC, DH = CH′, ∢H = ∢H′ = 90°).
3. *Cazul H între A și B.* 𝒜(ABCD) = 𝒜(HBCD) + 𝒜(AHD) și 𝒜(HH′CD) = 𝒜(HBCD) + 𝒜(BH′C). Cum ΔAHD ≡ ΔBH′C, 𝒜(AHD) = 𝒜(BH′C), deci 𝒜(ABCD) = 𝒜(HH′CD).
4. *Cazul H în afara lui [AB]* (∢A obtuz). 𝒜(ABCD) = 𝒜(HBCD) − 𝒜(HAD) și 𝒜(HH′CD) = 𝒜(HBCD) − 𝒜(H′BC), cu 𝒜(HAD) = 𝒜(H′BC) (aceeași congruență). Din nou 𝒜(ABCD) = 𝒜(HH′CD).
5. Aria dreptunghiului HH′CD este HH′ · CH′ = AB · h. Deci 𝒜(ABCD) = AB · h. ∎

---

## Rezumat

| Lecția | Ce se schimbă | Lacune de decis |
|---|---|---|
| 0. Dreptunghi ⇒ paralelogram | doar „pentru că" | fără variantă academică (identică cu „Ca în caiet")? |
| 1. Laturile și unghiurile | + „pentru că" | ⚠ B și D de o parte și de alta a lui AC |
| 2. Diagonalele | + „pentru că" | niciuna |
| 3. Linia mijlocie în triunghi | + „pentru că" | ⚠ sensul laturilor MB și CP |
| 4. Centrul de greutate | + „pentru că" | pasul 5: MP și NQ pe BM și CN; pasul 6 justificat prin unicitate |
| 5. Aria | + „pentru că" | ⚠ doar cazul H ∈ [AB] în animație |

## De confirmat

1. Lecția 0: fără variantă academică, sau cea din „Ca în caiet"?
2. Adaug cele trei propoziții din lacune (lecțiile 1, 3, 5) în „pentru că"? (Nu schimbă niciun rezultat.)
3. Lecția 4, pasul 3 din varianta academică: am scris „(în ordinea M, N, P, Q)"; textul final îl curăț la punerea în cod.

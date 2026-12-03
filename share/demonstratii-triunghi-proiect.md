# Demonstrații: capitolul Triunghiul (ciornă pentru verificare)

Aceeași structură ca la Cerc. Pentru fiecare lecție: **A.** ipoteză, concluzie și „pentru că” la fiecare pas al demonstrației animate (textele pașilor rămân cele din aplicație, doar le numerotăm). **B.** Varianta academică.
Nu intră în cod până nu dai OK. Notații: ∢ unghi, Δ triunghi, ≡ congruent, ∥ paralel, ⊥ perpendicular. Cazuri de congruență: L.L.L., L.U.L., I.C.

---

## 1. Suma unghiurilor unui triunghi (lecția „Suma unghiurilor unui triunghi")

### A. Demonstrația animată
**Ipoteză:** ΔABC oarecare.
**Concluzie:** ∢A + ∢B + ∢C = 180°.

1. Avem un triunghi oarecare ABC. Vrem să arătăm că ∢A + ∢B + ∢C = 180°.
   *pentru că* ipoteza e punctul de plecare: scriem ce se dă și ce vrem să arătăm
2. Prin vârful C ducem dreapta d, paralelă cu AB.
   *pentru că* printr-un punct exterior unei drepte trece o singură paralelă la ea
3. Rotim unghiul A cu 180° în jurul mijlocului lui AC. Ajunge lângă C, între d și CA. (Sunt alterne interne, deci egale.)
   *pentru că* două drepte paralele tăiate de o secantă formează unghiuri alterne interne congruente
4. La fel cu unghiul B, în jurul mijlocului lui BC.
   *pentru că* același motiv, cu secanta BC
5. Acum, în C, cele trei unghiuri umplu dreapta d: un unghi alungit, de 180°.
   *pentru că* unghiurile așezate unul lângă altul, pe aceeași parte a dreptei, formează un unghi alungit de 180°

### B. Varianta academică
**Teoremă.** Suma măsurilor unghiurilor unui triunghi este 180°.
**Ipoteză.** ΔABC.
**Concluzie.** m(∢A) + m(∢B) + m(∢C) = 180°.

1. Prin C ducem dreapta d ∥ AB (există și este unică, axioma paralelelor).
2. Alegem D, E ∈ d, cu C între D și E, astfel încât D și B sunt de părți diferite ale dreptei AC, iar E și A sunt de părți diferite ale dreptei BC.
3. d ∥ AB, secanta AC: ∢CAB și ∢ACD sunt alterne interne, deci m(∢ACD) = m(∢A).
4. d ∥ AB, secanta BC: ∢CBA și ∢BCE sunt alterne interne, deci m(∢BCE) = m(∢B).
5. D, C, E sunt coliniare, cu C între D și E, deci m(∢DCA) + m(∢ACB) + m(∢BCE) = 180°.
6. Înlocuind: m(∢A) + m(∢C) + m(∢B) = 180°. ∎

---

## 2. Triunghiul isoscel (lecția „Triunghiul isoscel și cel echilateral")

### A. Demonstrația animată
**Ipoteză:** ΔABC cu AB = AC; M mijlocul lui BC.
**Concluzie:** ∢B = ∢C; AM ⊥ BC și AM e bisectoarea ∢BAC.

1. Triunghiul ABC are AB = AC. Fie M mijlocul bazei BC. Ducem mediana AM.
   *pentru că* ipoteza e punctul de plecare: scriem ce se dă
2. Comparăm ΔABM și ΔACM: AB = AC, BM = CM, AM comună. Deci ΔABM ≡ ΔACM (cazul LLL).
   *pentru că* trei laturi egale, câte una din fiecare, înseamnă triunghiuri congruente (cazul LLL)
3. Dacă pliem foaia după AM, triunghiul ABM cade peste ACM.
   *pentru că* triunghiurile congruente se pot suprapune prin mișcare
4. Din congruență: ∢B = ∢C.
   *pentru că* în triunghiuri congruente, unghiurile opuse laturilor egale sunt egale
5. Tot din congruență: ∢AMB = ∢AMC, și împreună fac 180°, deci fiecare are 90°; iar ∢BAM = ∢CAM.
   *pentru că* în triunghiuri congruente, unghiurile corespunzătoare sunt egale; unghiurile ∢AMB și ∢AMC formează un unghi alungit

### B. Varianta academică
**Teoremă.** Într-un triunghi isoscel, unghiurile de la bază sunt congruente, iar mediana din vârf este și înălțime și bisectoare.
**Ipoteză.** ΔABC, AB = AC; M mijlocul lui [BC].
**Concluzie.** ∢B ≡ ∢C; AM ⊥ BC; ∢BAM ≡ ∢CAM.

1. În ΔABM și ΔACM: AB = AC (ipoteză), BM = CM (M mijlocul lui [BC]), [AM] latură comună.
2. Rezultă ΔABM ≡ ΔACM (L.L.L.).
3. Din congruență: ∢B ≡ ∢C (opuse laturilor congruente [AM]), ∢AMB ≡ ∢AMC și ∢BAM ≡ ∢CAM.
4. ∢AMB și ∢AMC sunt adiacente suplementare (B, M, C coliniare), deci m(∢AMB) + m(∢AMC) = 180°. Cum sunt congruente, fiecare are 90°: AM ⊥ BC.
5. ∢BAM ≡ ∢CAM arată că [AM este bisectoarea ∢BAC. ∎

---

## 3. Mediana din unghiul drept (lecția „Triunghiul dreptunghic")

### A. Demonstrația animată
**Ipoteză:** ΔABC cu ∢A = 90°; M mijlocul ipotenuzei BC.
**Concluzie:** AM = BC : 2.

1. Triunghiul ABC are ∢A = 90°. M e mijlocul ipotenuzei BC, iar AM e mediana. Vrem să arătăm că AM = BC : 2.
   *pentru că* ipoteza e punctul de plecare: scriem ce se dă și ce vrem să arătăm
2. Prelungim mediana dincolo de M cu un segment MD = AM.
   *pentru că* e o construcție ajutătoare: ne dă un triunghi congruent cu ΔAMB
3. ΔAMB ≡ ΔDMC (cazul LUL): AM = MD, BM = MC, iar ∢AMB = ∢DMC (unghiuri opuse la vârf).
   *pentru că* două laturi egale și unghiul dintre ele egal înseamnă triunghiuri congruente (cazul LUL); unghiurile opuse la vârf sunt egale
4. Din congruență, DC = AB și ∢MDC = ∢MAB. Sunt alterne interne, deci DC ∥ AB. Cum AB ⊥ AC, avem DC ⊥ AC.
   *pentru că* unghiurile alterne interne egale dau drepte paralele; o dreaptă perpendiculară pe una din două paralele e perpendiculară și pe cealaltă
5. ΔBAC ≡ ΔDCA (catetă-catetă: AB = DC, AC comună). Deci BC = AD = 2 · AM.
   *pentru că* două triunghiuri dreptunghice cu catetele egale două câte două sunt congruente

### B. Varianta academică
**Teoremă.** Într-un triunghi dreptunghic, mediana corespunzătoare ipotenuzei este jumătate din ipotenuză.
**Ipoteză.** ΔABC, m(∢A) = 90°; M mijlocul lui [BC].
**Concluzie.** AM = ½ · BC.

1. Fie D pe semidreapta [AM, cu M între A și D și MD = AM.
2. În ΔAMB și ΔDMC: AM = DM (construcție), BM = CM (M mijlocul lui [BC]), ∢AMB ≡ ∢DMC (opuse la vârf). Rezultă ΔAMB ≡ ΔDMC (L.U.L.).
3. Deci DC = AB și ∢MDC ≡ ∢MAB. Aceste unghiuri sunt alterne interne pentru dreptele AB și DC cu secanta AD, deci AB ∥ DC.
4. AB ⊥ AC și AB ∥ DC, deci DC ⊥ AC: m(∢ACD) = 90°.
5. În ΔBAC și ΔDCA: AB = DC, [AC] comună, m(∢BAC) = m(∢DCA) = 90°. Rezultă ΔBAC ≡ ΔDCA (L.U.L.), deci BC = AD.
6. AD = AM + MD = 2 · AM, deci AM = ½ · BC. ∎

---

## 4. Teorema lui Pitagora (lecția „Teorema lui Pitagora")

### A. Demonstrația animată
**Ipoteză:** ΔABC dreptunghic în A, cu catetele a, b și ipotenuza c. (Demonstrația folosește patru copii ale triunghiului.)
**Concluzie:** c² = a² + b².

1. Luăm patru triunghiuri dreptunghice la fel, cu catetele a, b și ipotenuza c. Le punem în colțurile unui pătrat cu latura a + b.
   *pentru că* ipoteza e punctul de plecare; pătratul mare are latura a + b, oricum am așeza triunghiurile
2. În mijloc rămâne un pătrat cu latura c. Aria lui e c².
   *pentru că* laturile lui sunt ipotenuze, deci egale, iar unghiurile lui au 90° (cele două unghiuri ascuțite ale unui triunghi dreptunghic au împreună 90°)
3. Mutăm trei dintre triunghiuri, fără să le rotim, în altă așezare în același pătrat mare.
   *pentru că* mutarea nu schimbă aria triunghiurilor
4. Acum rămân libere două pătrate: unul cu latura a și unul cu latura b. Aria lor e a² + b².
   *pentru că* aria unui pătrat cu latura x este x²
5. De fiecare dată am scos din același pătrat mare aceleași patru triunghiuri. Deci c² = a² + b².
   *pentru că* din aceeași arie, scăzând aceeași arie, rămân arii egale

### B. Varianta academică
**Teoremă.** Într-un triunghi dreptunghic, pătratul ipotenuzei este egal cu suma pătratelor catetelor.
**Ipoteză.** ΔABC, m(∢A) = 90°; AB = c₁, AC = b₁ (catete), BC = c (ipotenuză). Notăm catetele a și b.
**Concluzie.** c² = a² + b².

1. Construim un pătrat de latură a + b. Aria lui este (a + b)².
2. *Așezarea 1.* Pe fiecare latură a pătratului marcăm, în sensul acelor de ceasornic, un punct la distanța a de colț. Unind punctele obținem patru triunghiuri dreptunghice congruente, cu catetele a și b, și un patrulater interior cu laturile de lungime c (ipotenuzele, congruente).
3. Fiecare unghi al patrulaterului interior are măsura 180° − (m(∢α) + m(∢β)) = 180° − 90° = 90°, unde α, β sunt unghiurile ascuțite ale triunghiului. Deci patrulaterul interior este pătrat de latură c.
4. Calculând aria în *așezarea 1*: (a + b)² = 4 · (ab : 2) + c².
5. *Așezarea 2.* Același pătrat se împarte în două pătrate, de laturi a și b, și două dreptunghiuri a × b. Fiecare dreptunghi se împarte în două triunghiuri dreptunghice congruente cu cele de mai sus: (a + b)² = 4 · (ab : 2) + a² + b².
6. Comparând relațiile din 4 și 5: c² = a² + b². ∎

---

## 5. Aria triunghiului (lecția „Aria triunghiului")

### A. Demonstrația animată
**Ipoteză:** ΔABC; AH ⊥ BC, H ∈ [BC]; h = AH.
**Concluzie:** Aria(ABC) = BC · h : 2.

1. Ducem înălțimea AH pe baza BC. Dacă H cade pe latura BC, ea taie triunghiul în două triunghiuri dreptunghice.
   *pentru că* înălțimea e perpendiculară pe bază, deci formează unghiuri drepte în H
2. Desenăm dreptunghiul BCQP, cu baza BC și înălțimea h. Aria lui e BC · h.
   *pentru că* aria dreptunghiului este lungime · lățime
3. Rotim o copie a triunghiului ABH cu 180° în jurul mijlocului lui AB. Ea umple colțul BPA al dreptunghiului.
   *pentru că* rotirea păstrează lungimile și unghiurile, deci copia se potrivește exact în colț
4. La fel cu o copie a triunghiului AHC, în jurul mijlocului lui AC: umple colțul AQC.
   *pentru că* același motiv
5. Dreptunghiul e format din triunghiul ABC și încă o copie a lui. Deci aria triunghiului e BC · h : 2.
   *pentru că* dreptunghiul acoperit de două triunghiuri congruente cu ABC are aria dublă

### B. Varianta academică
**Teoremă.** Aria unui triunghi este jumătate din produsul dintre o latură și înălțimea corespunzătoare ei.
**Ipoteză.** ΔABC; AH ⊥ BC, H ∈ [BC]; h = AH.
**Concluzie.** 𝒜(ABC) = ½ · BC · h.

1. Înălțimea [AH] împarte ΔABC în ΔABH și ΔAHC, dreptunghice în H; 𝒜(ABC) = 𝒜(ABH) + 𝒜(AHC).
2. Un triunghi dreptunghic are aria jumătate din aria dreptunghiului construit pe catetele lui: 𝒜(ABH) = ½ · BH · h și 𝒜(AHC) = ½ · HC · h.
3. Adunând: 𝒜(ABC) = ½ · h · (BH + HC) = ½ · h · BC, pentru că H ∈ [BC]. ∎

*Cazul „H în afara lui [BC]” (unghi obtuz) rămâne la „Ca în caiet”.*

---

## 6. Inegalitatea triunghiului (lecția „Triunghiul: elemente și clasificare")

### A. Demonstrația animată
**Ipoteză:** ΔABC.
**Concluzie:** BC < AB + AC (și la fel pentru celelalte laturi).

1. Avem un triunghi ABC. Vrem să arătăm că BC < AB + AC.
   *pentru că* ipoteza e punctul de plecare: scriem ce se dă și ce vrem să arătăm
2. Din B în C poți merge drept, pe latura BC.
   *pentru că* segmentul unește direct cele două puncte
3. Sau poți ocoli prin A: mergi întâi pe BA, apoi pe AC.
   *pentru că* A e al treilea vârf: drumul prin A trece prin alt punct
4. Întindem cele două drumuri unul sub altul. Ocolul iese mai lung.
   *pentru că* așa se compară vizual lungimile
5. Segmentul este cel mai scurt drum între două puncte, iar A nu e pe el. Deci BC < AB + AC.
   *pentru că* se admite că segmentul este cel mai scurt drum între două puncte

**Notă (lacună):** aceasta e o justificare intuitivă, nu o demonstrație riguroasă. Propun să o numim așa în text (ca la aria discului).

### B. Varianta academică (propunere)
**Teoremă.** Într-un triunghi, orice latură este mai mică decât suma celorlalte două.
**Ipoteză.** ΔABC.
**Concluzie.** BC < AB + AC.

1. Fie D pe semidreapta opusă lui [AB, cu AD = AC (A între B și D).
2. ΔACD este isoscel, deci ∢ADC ≡ ∢ACD.
3. A este în interiorul ∢BCD, deci m(∢BCD) > m(∢ACD) = m(∢BDC).
4. În ΔBCD, unghiului mai mare îi este opusă latura mai mare: BD > BC.
5. BD = BA + AD = AB + AC, deci BC < AB + AC. ∎

*Depinde de teorema „unghiului mai mare i se opune latura mai mare”. Verifică dacă aceasta e în programă înaintea inegalității triunghiului; dacă nu, această lecție rămâne fără variantă academică.*

---

## De confirmat

- Ți se par bune motivele („pentru că”)? Cele cu „ipoteza e punctul de plecare” le-am păstrat din modelul tău de la Cerc.
- La Pitagora (varianta academică) am notat catetele a și b; în text, textul animat folosește aceleași litere. Vrei și o versiune cu notațiile triunghiului (AB, AC)?
- La inegalitatea triunghiului: păstrăm justificarea intuitivă ca „B”, sau varianta cu unghi mai mare/latură mai mare?
- Lacună notată: la aria triunghiului, animația acoperă doar cazul H ∈ [BC]; celălalt caz e la „Ca în caiet”.

# Demonstrații despre cerc (clasa a VII-a) — versiune corectată

Notații: 𝒞(O, r) = cercul de centru O și rază r. ≡ înseamnă „congruent". Cazurile de congruență folosite: L.L.L. (triunghiuri oarecare) și I.C. (ipotenuză–catetă, triunghiuri dreptunghice).

---

## 1. Coarde congruente, unghiuri la centru congruente, arce congruente (lecția „Elementele cercului")

**Teoremă.** În același cerc, coardelor congruente le corespund unghiuri la centru congruente și arce mici congruente.

**Ipoteză.** 𝒞(O, r); [AB] și [CD] coarde; [AB] ≡ [CD].
**Concluzie.** ∢AOB ≡ ∢COD și ⌒AB ≡ ⌒CD (arcele mici).

**Demonstrație.**

1. [OA] ≡ [OB] ≡ [OC] ≡ [OD] (raze ale aceluiași cerc).
2. Dacă [AB] este diametru, atunci AB = 2r. Cum CD = AB, și [CD] este diametru. Ambele unghiuri la centru au 180°, iar arcele sunt semicercuri. Gata.
3. Dacă [AB] nu este diametru, atunci O ∉ AB, iar ΔAOB și ΔCOD există (O ∉ CD, pentru că CD = AB < 2r).
4. În ΔAOB și ΔCOD: [OA] ≡ [OC], [OB] ≡ [OD], [AB] ≡ [CD] (ipoteză). Rezultă ΔAOB ≡ ΔCOD (L.L.L.).
5. Din congruență, ∢AOB ≡ ∢COD (sunt unghiurile opuse laturilor congruente [AB] și [CD]).
6. Măsura unui arc mic este egală cu măsura unghiului la centru corespunzător. Deci ⌒AB ≡ ⌒CD. ∎

---

## 2. Perpendiculara din centru pe o coardă (lecția „Coardele")

**Teoremă.** Perpendiculara dusă din centrul cercului pe o coardă trece prin mijlocul coardei, deci este mediatoarea coardei.

**Ipoteză.** 𝒞(O, r); [AB] coardă; M piciorul perpendicularei din O pe dreapta AB (OM ⊥ AB, M ∈ AB).
**Concluzie.** M este mijlocul lui [AB], adică AM = MB. Mai mult, OM² + AM² = r².

**Demonstrație.**

1. Dacă [AB] este diametru, O ∈ AB, deci M = O și AM = MB = r. Afirmația e evidentă.
2. Dacă [AB] nu este diametru, ΔOMA și ΔOMB sunt dreptunghice în M.
3. OA = OB = r (ipotenuze congruente) și [OM] este catetă comună.
4. Rezultă ΔOMA ≡ ΔOMB (I.C.), deci AM = MB. Așadar M este mijlocul lui [AB], și în particular M ∈ [AB].
5. Dreapta OM este perpendiculară pe AB și trece prin mijlocul lui [AB]. Deci este mediatoarea lui [AB].
6. În ΔOMA, dreptunghic în M, teorema lui Pitagora dă OM² + AM² = OA² = r². ∎

*Schimbări față de varianta veche:* M nu mai este presupus pe segment (reiese din demonstrație), a dispărut pasul inutil cu „ΔOAB isoscel", și e tratat cazul diametrului.

---

## 3. Coarde la distanțe egale de centru sunt congruente (lecția „Coarde egale și coarde paralele")

**Teoremă.** Într-un cerc, două coarde aflate la distanțe egale de centru sunt congruente.

**Ipoteză.** 𝒞(O, r); [AB], [CD] coarde; OM ⊥ AB, M ∈ AB; ON ⊥ CD, N ∈ CD; OM = ON.
**Concluzie.** AB = CD.

**Demonstrație.**

1. Dacă OM = ON = 0, ambele coarde trec prin O. Sunt diametre, deci AB = CD = 2r.
2. Altfel, OA = OC = r.
3. ΔOMA și ΔONC sunt dreptunghice (în M, respectiv N), cu OA = OC (ipotenuze) și OM = ON (catete).
4. Rezultă ΔOMA ≡ ΔONC (I.C.), deci AM = CN.
5. M și N sunt mijloacele coardelor (teorema din lecția „Coardele"). Deci AB = 2·AM = 2·CN = CD. ∎

---

## 4. Unghiul înscris (lecția „Unghiul înscris")

**Teoremă.** Măsura unui unghi înscris în cerc este jumătate din măsura arcului cuprins între laturile sale.

**Ipoteză.** 𝒞(O, r); A, P, C ∈ 𝒞; O este în interiorul ∢APC.
**Concluzie.** m(∢APC) = ½ · m(⌒AC), unde ⌒AC este arcul care nu conține P.

**Demonstrație.**

1. Fie [PD] diametru. Cum O este în interiorul ∢APC și D se află pe semidreapta [PO, semidreapta [PD este în interiorul ∢APC. Deci m(∢APC) = m(∢APD) + m(∢DPC), iar D se află pe arcul ⌒AC.
2. OA = OP = r, deci ΔAOP este isoscel și ∢OAP ≡ ∢OPA. Notăm m(∢OPA) = x. Aici x < 90°, pentru că x este unghi la baza unui triunghi isoscel.
3. ∢AOD este unghi exterior al ΔAOP, deci m(∢AOD) = x + x = 2x < 180°.
4. ∢AOD este unghi la centru și 2x < 180°, deci arcul ⌒AD este arc mic și m(⌒AD) = 2x. Rezultă m(∢APD) = x = ½ · m(⌒AD).
5. La fel, m(∢DPC) = ½ · m(⌒DC).
6. Adunând: m(∢APC) = ½ · (m(⌒AD) + m(⌒DC)) = ½ · m(⌒AC). ∎

**Notă.** Cazurile „O pe o latură" și „O în exteriorul unghiului" se tratează la „Ca în caiet" (rămân neschimbate). Animația acoperă doar cazul de mai sus.

---

## 5. Tangentele duse dintr-un punct exterior (lecția „Tangenta la cerc")

**Teoremă.** Segmentele tangente duse dintr-un punct exterior la un cerc sunt congruente, iar semidreapta care unește punctul cu centrul este bisectoarea unghiului lor.

**Ipoteză.** 𝒞(O, r); P exterior cercului; PA și PB tangente, A, B ∈ 𝒞 (puncte de contact).
**Concluzie.** PA = PB și ∢APO ≡ ∢BPO.

**Demonstrație.**

1. Tangenta este perpendiculară pe raza dusă în punctul de contact: OA ⊥ PA și OB ⊥ PB.
2. ΔOAP și ΔOBP sunt dreptunghice (în A, respectiv B), cu [OP] ipotenuză comună și OA = OB = r.
3. Rezultă ΔOAP ≡ ΔOBP (I.C.).
4. Deci PA = PB și ∢APO ≡ ∢BPO. Adică [PO este bisectoarea ∢APB. ∎

---

## 6. Latura hexagonului regulat (lecția „Poligoane regulate")

**Teoremă.** Latura hexagonului regulat înscris într-un cerc de rază R este congruentă cu raza: l₆ = R.

**Ipoteză.** Hexagon regulat ABCDEF înscris în 𝒞(O, R).
**Concluzie.** AB = R.

**Demonstrație.**

1. Cele 6 laturi sunt coarde congruente. Din teorema 1, cele 6 unghiuri la centru sunt congruente.
2. Împreună formează un unghi complet, deci fiecare are 360° : 6 = 60°. Așadar m(∢AOB) = 60°.
3. OA = OB = R, deci ΔAOB este isoscel și m(∢OAB) = m(∢OBA) = (180° − 60°) : 2 = 60°.
4. ΔAOB are toate unghiurile de 60°, deci este echilateral.
5. Rezultă AB = OA = R. ∎

---

## 7. Aria discului (lecția „Lungimea și aria cercului")

**Observație pentru autor.** Varianta animată este o justificare intuitivă (rearanjare), nu o demonstrație. La clasa a VII-a formula se admite. Recomand să rămână **fără variantă academică**, cu textul de mai jos, care spune deschis ce se admite.

**Enunț.** Aria discului de rază r este 𝒜 = πr².

**Justificare (admisă, nu demonstrată).**

1. Împărțim discul în n sectoare congruente. Aria lor totală este aria discului.
2. Le așezăm alternat: unul cu vârful în sus, următorul cu vârful în jos.
3. Cu cât n este mai mare, cu atât figura seamănă mai mult cu un paralelogram. Înălțimea lui este r. Baza este jumătate din lungimea cercului, adică πr (lungimea cercului, 2πr, se admite).
4. Aria paralelogramului este bază · înălțime = πr · r = πr².
5. Deci aria discului este πr².

*Aceasta este o justificare intuitivă, nu o demonstrație riguroasă.*

---

## Răspunsuri la întrebările din versiunea veche

- „I.C." și „L.L.L." rămân. Cazurile de congruență pentru triunghiuri dreptunghice (inclusiv I.C.) se predau în clasa a VII-a. L.L.L. vine din clasa a VI-a.
- La lecția 7: varianta de mai sus (fără variantă academică).
- De verificat cu programa OMEN 3393/2017: dacă „unghiul înscris" cu demonstrație completă ține de clasa a VII-a sau e extra. Dacă e extra, se marchează „pentru curioși".

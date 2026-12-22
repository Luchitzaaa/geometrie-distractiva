// „Unde apare asta”: scene reale pentru lecțiile despre triunghi, desenate la scară.
import type { LifeScene } from '../../core/types';
import { line, polygon, text, s, rightAnglePath, arcPath } from '../../core/svg';
import { pt, mid } from '../../core/geometry';
import { num } from '../../core/format';
import { slider, visual } from '../numere-reale/kit';

const approx = (v: number) => `${Math.abs(v * 100 - Math.round(v * 100)) < 1e-7 ? '' : '≈ '}${num(v)}`;

/** Umeraș: două brațe egale și o bară; unghiurile de jos rămân egale. Lungimi în cm. */
export const hangerAngle = (arm: number, bar: number): number => (Math.acos(bar / 2 / arm) * 180) / Math.PI;

export const hanger: LifeScene = {
  title: 'Un umeraș cu brațe egale',
  intro: 'Schimbă lungimea brațelor și a barei de jos. Brațele rămân egale între ele, ca la un triunghi isoscel.',
  mount(host) {
    let arm = 25;
    let bar = 40;
    const draw = visual(host, {
      h: 220,
      label: 'un umeraș în formă de triunghi isoscel',
      hint: 'desen la scară',
      grid: false,
      controls: [
        slider('brațul (cm)', 22, 30, arm, (v) => ((arm = v), draw())),
        slider('bara de jos (cm)', 24, 42, bar, (v) => ((bar = v), draw())),
      ],
      render(bd, info) {
        const k = 6;
        const ht = Math.sqrt(arm * arm - (bar / 2) ** 2);
        const B = pt(200 - (bar * k) / 2, 190);
        const C = pt(200 + (bar * k) / 2, 190);
        const A = pt(200, 190 - ht * k);
        bd.layer('main').appendChild(polygon([A, B, C], 'trap'));
        bd.layer('marks').append(s('path', { d: arcPath(B, C, A, 24), class: 'arc em' }), s('path', { d: arcPath(C, A, B, 24), class: 'arc em' }));
        bd.layer('labels').append(
          text(pt(200, 208), `${bar} cm`, 'lbl val'),
          text(pt(mid(A, B).x - 24, mid(A, B).y), `${arm} cm`, 'lbl val'),
          text(pt(mid(A, C).x + 24, mid(A, C).y), `${arm} cm`, 'lbl val'),
        );
        const u = Math.round(hangerAngle(arm, bar));
        info.innerHTML = `Unghiul din stânga jos: ≈ <b>${u}°</b>. Cel din dreapta jos: ≈ <b>${u}°</b>. Brațe egale înseamnă unghiuri egale la bază.`;
      },
    });
  },
};

/** Distanța de la colțul camerei la mijlocul unei scări de lungime L, cu piciorul la `foot` de perete. */
export const ladderMiddle = (len: number, foot: number): number => Math.hypot(foot / 2, Math.sqrt(len * len - foot * foot) / 2);

export const ladder: LifeScene = {
  title: 'O scară care alunecă pe perete',
  intro: 'O scară de 4 m stă sprijinită de un perete. Trage-i piciorul mai departe și urmărește punctul de la mijlocul ei.',
  mount(host) {
    let foot = 20; // în dm
    const L = 40;
    const draw = visual(host, {
      h: 230,
      label: 'o scară sprijinită de perete, cu mijlocul ei marcat',
      hint: 'peretele și podeaua fac unghi drept',
      grid: false,
      controls: [slider('piciorul scării, de la perete', 8, 38, foot, (v) => ((foot = v), draw()), (v) => `${num(v / 10)} m`)],
      render(bd, info) {
        const k = 4.8;
        const O = pt(100, 210);
        const top = pt(O.x, O.y - Math.sqrt(L * L - foot * foot) * k);
        const base = pt(O.x + foot * k, O.y);
        const M = mid(top, base);
        bd.layer('main').append(line(pt(O.x, 8), O, 'ink-line'), line(O, pt(340, O.y), 'ink-line'), line(top, base, 'em-line'));
        bd.layer('aux').appendChild(line(O, M, 'aux dashed'));
        bd.layer('marks').append(s('path', { d: rightAnglePath(O, top, base, 9), class: 'mark' }), s('circle', { cx: M.x, cy: M.y, r: 4, class: 'pt' }));
        bd.layer('labels').appendChild(text(pt(M.x + 16, M.y - 8), 'M', 'lbl small'));
        info.innerHTML = `Mijlocul scării e la <b>${num(ladderMiddle(L, foot) / 10)} m</b> de colț, oricât ai trage de picior: jumătate din lungimea scării. Segmentul de la colț la mijloc e mediana dusă pe ipotenuză.`;
      },
    });
  },
};

/** Diagonala unui ecran, din lățime și înălțime. */
export const diagonal = (w: number, h: number): number => Math.hypot(w, h);

export const screen: LifeScene = {
  title: 'Diagonala unui ecran',
  intro: 'Schimbă lățimea și înălțimea ecranului. Diagonala îl taie în două triunghiuri dreptunghice.',
  mount(host) {
    let w = 80;
    let ht = 60;
    const draw = visual(host, {
      h: 220,
      label: 'un ecran dreptunghiular cu diagonala desenată',
      hint: 'desen la scară',
      grid: false,
      controls: [
        slider('lățimea (cm)', 40, 120, w, (v) => ((w = v), draw()), num, 4),
        slider('înălțimea (cm)', 21, 75, ht, (v) => ((ht = v), draw()), num, 3),
      ],
      render(bd, info) {
        const k = 2.4;
        const x = 200 - (w * k) / 2;
        const y = 190 - ht * k;
        bd.layer('main').append(s('rect', { x, y, width: w * k, height: ht * k, class: 'box' }), line(pt(x, 190), pt(x + w * k, y), 'em-line'));
        bd.layer('labels').append(text(pt(200, 208), `${w} cm`, 'lbl val'), text(pt(x + w * k + 28, y + (ht * k) / 2), `${ht} cm`, 'lbl val'));
        const d = diagonal(w, ht);
        info.innerHTML = `${w}² + ${ht}² = ${w * w + ht * ht}, deci diagonala are <b>${approx(d)} cm</b>.`;
      },
    });
  },
};

/** Aria unei vele triunghiulare, în m². */
export const sailArea = (base: number, height: number): number => (base * height) / 2;

export const sail: LifeScene = {
  title: 'Câtă pânză are o velă',
  intro: 'Vela e un triunghi dreptunghic: catargul și bara de jos fac unghi drept. Schimbă-le lungimile.',
  mount(host) {
    let b = 3;
    let ht = 5;
    const draw = visual(host, {
      h: 230,
      label: 'o velă triunghiulară în dreptunghiul cu aceeași bază și înălțime',
      hint: 'desen la scară, în metri',
      grid: false,
      controls: [slider('bara de jos (m)', 2, 5, b, (v) => ((b = v), draw())), slider('catargul (m)', 3, 6, ht, (v) => ((ht = v), draw()))],
      render(bd, info) {
        const k = 32;
        const O = pt(200 - (b * k) / 2, 204);
        const top = pt(O.x, O.y - ht * k);
        const end = pt(O.x + b * k, O.y);
        bd.layer('aux').appendChild(s('rect', { x: O.x, y: top.y, width: b * k, height: ht * k, class: 'aux dashed no-fill' }));
        bd.layer('main').appendChild(polygon([O, end, top], 'trap'));
        bd.layer('marks').appendChild(s('path', { d: rightAnglePath(O, top, end, 9), class: 'mark' }));
        bd.layer('labels').append(text(pt((O.x + end.x) / 2, 222), `${b} m`, 'lbl val'), text(pt(O.x - 24, (O.y + top.y) / 2), `${ht} m`, 'lbl val'));
        info.innerHTML = `Pânză: ${b} · ${ht} : 2 = <b>${num(sailArea(b, ht))} m²</b>, jumătate din dreptunghiul punctat (${b * ht} m²).`;
      },
    });
  },
};

// „Unde apare asta”: scene reale pentru lecțiile despre paralelogram, desenate la scară.
import type { LifeScene } from '../../core/types';
import { line, polygon, text, s, rightAnglePath, arcPath } from '../../core/svg';
import { pt, mid } from '../../core/geometry';
import { num } from '../../core/format';
import { slider, visual } from '../numere-reale/kit';

const approx = (v: number) => `${Math.abs(v * 100 - Math.round(v * 100)) < 1e-7 ? '' : '≈ '}${num(v)}`;

/** Braț articulat: barele au 30 cm și 20 cm; unghiul din stânga jos se schimbă. */
export const armAngles = (a: number): [number, number] => [a, 180 - a];

export const arm: LifeScene = {
  title: 'Brațul unei lămpi',
  intro: 'Patru bare prinse la capete: două de 30 cm și două de 20 cm. Schimbă unghiul și urmărește ce rămâne la fel.',
  mount(host) {
    let a = 60;
    const draw = visual(host, {
      h: 220,
      label: 'patru bare articulate care formează un paralelogram',
      hint: 'barele nu se întind, doar se rotesc în jurul prinderilor',
      grid: false,
      controls: [slider('unghiul din stânga jos', 30, 150, a, (v) => ((a = v), draw()), (v) => `${v}°`, 5)],
      render(bd, info) {
        const k = 6;
        const dx = 20 * k * Math.cos((a * Math.PI) / 180);
        const dy = 20 * k * Math.sin((a * Math.PI) / 180);
        const A = pt(200 - (30 * k + dx) / 2, 180);
        const B = pt(A.x + 30 * k, A.y);
        const D = pt(A.x + dx, A.y - dy);
        const C = pt(B.x + dx, D.y);
        bd.layer('main').appendChild(polygon([A, B, C, D], 'trap'));
        bd.layer('marks').append(s('path', { d: arcPath(A, B, D, 22), class: 'arc em' }), ...[A, B, C, D].map((p) => s('circle', { cx: p.x, cy: p.y, r: 4, class: 'pt' })));
        bd.layer('labels').append(text(pt((A.x + B.x) / 2, 200), '30 cm', 'lbl val'), text(pt((D.x + C.x) / 2, D.y - 10), '30 cm', 'lbl val'));
        const [x, y] = armAngles(a);
        info.innerHTML = `Barele opuse rămân paralele. Unghiurile alăturate au <b>${x}°</b> și <b>${y}°</b>, în total 180°.`;
      },
    });
  },
};

/** Lungimea diagonalei unei porți, în metri, din dimensiunile date în decimetri. */
export const gateDiagonal = (wDm: number, hDm: number): number => Math.hypot(wDm, hDm) / 10;

export const gate: LifeScene = {
  title: 'O poartă întărită cu două diagonale',
  intro: 'Schimbă lățimea și înălțimea porții. Cele două stinghii se prind cu un șurub acolo unde se încrucișează.',
  mount(host) {
    let w = 16; // în dm
    let ht = 12;
    const draw = visual(host, {
      h: 230,
      label: 'o poartă dreptunghiulară cu cele două diagonale',
      hint: 'desen la scară',
      grid: false,
      controls: [
        slider('lățimea porții', 10, 20, w, (v) => ((w = v), draw()), (v) => `${num(v / 10)} m`),
        slider('înălțimea porții', 6, 14, ht, (v) => ((ht = v), draw()), (v) => `${num(v / 10)} m`),
      ],
      render(bd, info) {
        const k = 13;
        const x = 200 - (w * k) / 2;
        const y = 200 - ht * k;
        const [A, B, C, D] = [pt(x, 200), pt(x + w * k, 200), pt(x + w * k, y), pt(x, y)];
        const O = mid(A, C);
        bd.layer('main').append(polygon([A, B, C, D], 'trap'), line(A, C, 'em-line'), line(B, D, 'ink-line'));
        bd.layer('marks').appendChild(s('circle', { cx: O.x, cy: O.y, r: 5, class: 'pt' }));
        bd.layer('labels').append(text(pt(200, 220), `${num(w / 10)} m`, 'lbl val'), text(pt(x - 28, (200 + y) / 2), `${num(ht / 10)} m`, 'lbl val'), text(pt(O.x + 14, O.y - 6), 'O', 'lbl small'));
        const d = gateDiagonal(w, ht);
        info.innerHTML = `Fiecare diagonală are <b>${approx(d)} m</b>, iar șurubul O stă la <b>${approx(d / 2)} m</b> de fiecare colț.`;
      },
    });
  },
};

/** Grinda de la jumătatea înălțimii unui acoperiș: jumătate din lățimea casei. */
export const beam = (width: number): number => width / 2;

export const roof: LifeScene = {
  title: 'Grinda din pod',
  intro: 'Schimbă lățimea casei și înălțimea acoperișului. Grinda unește mijloacele celor două pante.',
  mount(host) {
    let w = 8;
    let ht = 3;
    const draw = visual(host, {
      h: 210,
      label: 'un acoperiș triunghiular cu o grindă la jumătatea înălțimii',
      hint: 'desen la scară, în metri',
      grid: false,
      controls: [slider('lățimea casei (m)', 6, 12, w, (v) => ((w = v), draw())), slider('înălțimea acoperișului (m)', 2, 5, ht, (v) => ((ht = v), draw()))],
      render(bd, info) {
        const k = 28;
        const B = pt(200 - (w * k) / 2, 178);
        const C = pt(200 + (w * k) / 2, 178);
        const A = pt(200, 178 - ht * k);
        const M = mid(A, B);
        const N = mid(A, C);
        bd.layer('main').append(polygon([A, B, C], 'trap'), line(M, N, 'em-line'));
        bd.layer('marks').append(...[M, N].map((p) => s('circle', { cx: p.x, cy: p.y, r: 4, class: 'pt' })));
        bd.layer('labels').append(text(pt(200, 198), `${w} m`, 'lbl val'), text(pt(200, M.y + 16), `${num(beam(w))} m`, 'lbl val em'));
        info.innerHTML = `Grinda: ${w} : 2 = <b>${num(beam(w))} m</b>. Înălțimea acoperișului nu schimbă lungimea ei.`;
      },
    });
  },
};

/** Aria unui loc de parcare în formă de paralelogram, în m². */
export const spotArea = (width: number, depth: number): number => width * depth;

export const parking: LifeScene = {
  title: 'Un loc de parcare tras oblic',
  intro: 'Schimbă lățimea, adâncimea și cât de oblic e trasat locul. Dreptunghiul punctat are aceeași bază și aceeași adâncime.',
  mount(host) {
    let w = 25; // în dm
    let depth = 5;
    let slant = 2;
    const draw = visual(host, {
      h: 235,
      label: 'un loc de parcare în formă de paralelogram lângă un dreptunghi punctat',
      hint: 'desen la scară',
      grid: false,
      controls: [
        slider('lățimea locului', 25, 35, w, (v) => ((w = v), draw()), (v) => `${num(v / 10)} m`, 5),
        slider('adâncimea (m)', 4, 6, depth, (v) => ((depth = v), draw())),
        slider('cât e de oblic (m)', 0, 3, slant, (v) => ((slant = v), draw())),
      ],
      render(bd, info) {
        const k = 30;
        const b = (w / 10) * k;
        const dx = slant * k;
        const A = pt(200 - (b + dx) / 2, 200);
        const B = pt(A.x + b, 200);
        const D = pt(A.x + dx, 200 - depth * k);
        const C = pt(B.x + dx, D.y);
        const H = pt(D.x, 200);
        bd.layer('aux').append(s('rect', { x: A.x, y: D.y, width: b, height: depth * k, class: 'aux dashed no-fill' }), line(D, H, 'aux dashed'));
        bd.layer('main').appendChild(polygon([A, B, C, D], 'trap'));
        bd.layer('marks').appendChild(s('path', { d: rightAnglePath(H, D, B.x > H.x + 1 ? B : A, 8), class: 'mark' }));
        bd.layer('labels').append(text(pt((A.x + B.x) / 2, 220), `${num(w / 10)} m`, 'lbl val'), text(pt(A.x - 22, (D.y + 200) / 2), `${depth} m`, 'lbl val'));
        const side = Math.hypot(slant, depth);
        info.innerHTML = `Aria locului: ${num(w / 10)} · ${depth} = <b>${num(spotArea(w, depth) / 10)} m²</b>. Linia oblică are ${approx(side)} m, dar nu intră în calcul.`;
      },
    });
  },
};

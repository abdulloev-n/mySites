/* Floor plans of the four houses, drawn as SVG. Runs before house.js; colours and line weights are in house.css. */
window.PLANS = (() => {
  const tag = (name, attrs) => `<${name} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`;
  const box = (x, y, w, h, cls, rx = 0) => tag('rect', { x, y, width: w, height: h, rx, class: cls });
  const line = (x1, y1, x2, y2, cls = 'thin') => tag('line', { x1, y1, x2, y2, class: cls });
  const circle = (cx, cy, r, cls = 'thin') => tag('circle', { cx, cy, r, class: cls });
  const path = (d, cls = 'thin') => tag('path', { d, class: cls });
  const label = (x, y, text, cls = 'name') => `<text x="${x}" y="${y}" class="${cls}">${text}</text>`;

  /* walls: every room draws its own, the house outline goes over them thicker */
  const room = (x, y, w, h) => box(x, y, w, h, 'room');
  const shell = (x, y, w, h) => box(x, y, w, h, 'shell');
  /* openings: along 'h' the wall runs sideways, along 'v' it runs down */
  const gap = (x, y, along, len) => (along === 'h' ? line(x, y, x + len, y, 'gap') : line(x, y, x, y + len, 'gap'));
  /* side: which way the leaf swings (1 down or right, -1 up or left) */
  const door = (x, y, along, len, side) => gap(x, y, along, len) + (along === 'h'
    ? path(`M${x} ${y}V${y + side * len}A${len} ${len} 0 0 ${side > 0 ? 0 : 1} ${x + len} ${y}`, 'door')
    : path(`M${x} ${y}H${x + side * len}A${len} ${len} 0 0 ${side > 0 ? 1 : 0} ${x} ${y + len}`, 'door'));
  const window_ = (x, y, along, len) => gap(x, y, along, len) + (along === 'h'
    ? line(x, y - 4, x + len, y - 4) + line(x, y + 4, x + len, y + 4)
    : line(x - 4, y, x - 4, y + len) + line(x + 4, y, x + 4, y + len));

  /* furniture */
  const bed = (x, y, w, h) => box(x, y, w, h, 'thin', 6)
    + (w > 80 ? box(x + 8, y + 8, w / 2 - 12, 24, 'thin', 6) + box(x + w / 2 + 4, y + 8, w / 2 - 12, 24, 'thin', 6) : box(x + 8, y + 8, w - 16, 24, 'thin', 6))
    + line(x, y + 44, x + w, y + 44);
  const table = (x, y, w, h, seats) => {
    let out = box(x, y, w, h, 'thin', 8);
    const side = Math.ceil(seats / 2);
    for (let i = 0; i < side; i++) {
      const cx = x + (w / side) * (i + .5);
      out += circle(cx, y - 14, 10) + circle(cx, y + h + 14, 10);
    }
    return out;
  };
  const sofa = (x, y, w, h) => box(x, y, w, h, 'thin', 10) + (w > h ? line(x, y + h - 14, x + w, y + h - 14) : line(x + w - 14, y, x + w - 14, y + h));
  const hob = (x, y) => [0, 1].map(i => [0, 1].map(j => circle(x + i * 18, y + j * 18, 6)).join('')).join('');
  const sink = (x, y) => box(x, y, 34, 24, 'thin', 6);
  const basin = (x, y) => box(x, y, 40, 28, 'thin', 4) + circle(x + 20, y + 14, 8);
  const wc = (x, y) => box(x, y, 30, 12, 'thin', 3) + tag('ellipse', { cx: x + 15, cy: y + 30, rx: 12, ry: 16, class: 'thin' });
  const shower = (x, y, s) => box(x, y, s, s, 'thin') + line(x, y, x + s, y + s) + line(x + s, y, x, y + s);
  const tub = (x, y, w, h) => box(x, y, w, h, 'thin', 8) + box(x + 8, y + 8, w - 16, h - 16, 'thin', Math.min(w, h) / 3);
  const stairs = (x, y, w, h, n) => box(x, y, w, h, 'thin') + Array.from({ length: n - 1 }, (_, i) => line(x, y + (h / n) * (i + 1), x + w, y + (h / n) * (i + 1))).join('');

  /* outside */
  const terrace = (x, y, w, h) => box(x, y, w, h, 'out');
  const pool = (x, y, w, h) => box(x, y, w, h, 'pool', 18);
  const tree = (x, y, r) => circle(x, y, r, 'tree') + circle(x, y, r / 3, 'tree');
  const waves = y => [0, 1].map(i => path(`M60 ${y + i * 16}${'q20 -10 40 0t40 0'.repeat(1)}${'t40 0'.repeat(11)}`)).join('');

  const svg = (w, h, about, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${about}">${body}</svg>`;

  const olive = svg(640, 740, 'Floor plan of The Olive House: two bedrooms and a bathroom at the back, kitchen and living room opening onto the terrace and pool', [
    terrace(40, 486, 560, 88),
    room(40, 40, 210, 200), room(250, 40, 160, 200), room(410, 40, 190, 200), room(40, 240, 230, 240), room(270, 240, 330, 240),
    shell(40, 40, 560, 440),
    window_(90, 40, 'h', 90), window_(300, 40, 'h', 50), window_(460, 40, 'h', 90), window_(600, 300, 'v', 100), window_(120, 480, 'h', 80),
    door(186, 240, 'h', 54, -1), door(336, 240, 'h', 56, -1), door(534, 240, 'h', 56, -1), door(40, 320, 'v', 60, 1),
    gap(270, 300, 'v', 120),
    gap(350, 480, 'h', 160), path('M350 480V560A80 80 0 0 0 430 480M510 480V560A80 80 0 0 1 430 480', 'door'),
    bed(62, 56, 110, 136),
    shower(260, 50, 64), basin(358, 52), wc(364, 116),
    bed(428, 56, 62, 124), bed(520, 56, 62, 124),
    table(120, 310, 84, 56, 4), box(52, 430, 206, 38, 'thin'), hob(70, 440), sink(190, 437),
    sofa(532, 270, 56, 160), box(460, 305, 46, 90, 'thin', 8), sofa(330, 252, 120, 46),
    pool(170, 604, 370, 100), tree(86, 650, 42),
    label(112, 224, 'Bedroom'), label(298, 164, 'Bath'), label(476, 224, 'Bedroom'),
    label(155, 412, 'Kitchen'), label(392, 372, 'Living room'),
    label(180, 544, 'Terrace'), label(355, 663, 'Pool'),
  ].join(''));

  const cliff = svg(640, 660, 'Floor plan of The Cliff House: living room and bedroom facing the water, kitchen and bathroom behind, steps down to the sea', [
    waves(30), label(320, 92, 'Sea', 'note'),
    terrace(40, 110, 470, 70), label(200, 154, 'Terrace'),
    stairs(530, 60, 56, 120, 8), label(558, 214, 'Steps', 'note'),
    room(40, 230, 330, 260), room(370, 230, 230, 260), room(40, 490, 330, 130), room(370, 490, 230, 130),
    shell(40, 230, 560, 390),
    gap(140, 230, 'h', 130), path('M140 226Q205 196 270 226M140 236Q205 206 270 236'),
    window_(420, 230, 'h', 110), window_(600, 300, 'v', 110), window_(40, 300, 'v', 80),
    door(370, 420, 'v', 56, 1), gap(130, 490, 'h', 120), door(384, 490, 'h', 56, 1), door(286, 620, 'h', 56, -1),
    sofa(60, 420, 170, 52), box(100, 360, 90, 40, 'thin', 8), table(282, 300, 56, 44, 2),
    bed(452, 270, 110, 140),
    box(52, 570, 210, 38, 'thin'), hob(72, 580), sink(196, 577),
    shower(528, 502, 62), basin(390, 570), wc(462, 566),
    label(190, 318, 'Living room'), label(490, 456, 'Bedroom'), label(180, 540, 'Kitchen'), label(480, 552, 'Bath'),
  ].join(''));

  const farm = svg(640, 760, 'Floor plan of The Long Farm: living room and kitchen across the top, four bedrooms and three bathrooms in two wings around a courtyard with a pool', [
    terrace(210, 230, 220, 470),
    room(40, 40, 290, 190), room(330, 40, 270, 190),
    room(40, 230, 170, 160), room(40, 390, 170, 130), room(40, 520, 170, 180),
    room(430, 230, 170, 160), room(430, 390, 170, 100), room(430, 490, 170, 80), room(430, 570, 170, 130),
    shell(40, 40, 560, 190), shell(40, 230, 170, 470), shell(430, 230, 170, 470),
    window_(100, 40, 'h', 90), window_(420, 40, 'h', 100), window_(40, 270, 'v', 80), window_(40, 570, 'v', 80), window_(600, 270, 'v', 80), window_(600, 600, 'v', 70), window_(600, 100, 'v', 70),
    gap(330, 90, 'v', 90), door(230, 230, 'h', 60, -1), door(350, 230, 'h', 60, -1),
    door(210, 290, 'v', 54, -1), door(210, 448, 'v', 54, -1), door(210, 560, 'v', 54, -1),
    door(430, 290, 'v', 54, 1), door(430, 436, 'v', 46, 1), door(430, 506, 'v', 46, 1), door(430, 600, 'v', 54, 1),
    sofa(58, 70, 52, 130), box(270, 56, 44, 44, 'thin'), circle(292, 78, 12),
    table(370, 108, 190, 48, 10), box(440, 52, 148, 30, 'thin'), hob(456, 58), sink(540, 55),
    bed(54, 246, 90, 108), shower(52, 402, 56), basin(52, 480), wc(120, 468), bed(54, 560, 90, 108),
    bed(496, 246, 90, 108), tub(540, 400, 50, 80), basin(442, 398), wc(500, 398), shower(544, 500, 46), basin(492, 494), wc(497, 521), bed(496, 578, 90, 86),
    pool(264, 400, 112, 220),
    label(226, 146, 'Living room'), label(465, 214, 'Kitchen'),
    label(125, 378, 'Bedroom'), label(156, 432, 'Bath'), label(125, 688, 'Bedroom'),
    label(515, 378, 'Bedroom'), label(507, 478, 'Bath'), label(515, 690, 'Bedroom'),
    label(320, 322, 'Courtyard'), label(320, 658, 'Pool'),
  ].join(''));

  /* the tower: one room on each floor, the stair in the same corner all the way up */
  const floor = (about, caption, body) => `<figure>${svg(240, 280, about, body)}<figcaption>${caption}</figcaption></figure>`;
  const walls = () => room(20, 20, 200, 240) + shell(20, 20, 200, 240) + stairs(30, 30, 56, 110, 8) + window_(120, 260, 'h', 70) + window_(220, 90, 'v', 70);
  const bath = () => line(130, 20, 130, 100, 'room') + line(130, 100, 220, 100, 'room') + door(130, 46, 'v', 40, 1) + shower(172, 28, 40) + basin(172, 70);
  const tower = `<div class="plan-floors">${[
    floor('Ground floor: living room and kitchen with a long table', 'Ground: living room and kitchen', walls() + door(40, 260, 'h', 50, -1) + box(170, 30, 40, 100, 'thin') + hob(181, 46) + sink(173, 90) + table(100, 168, 90, 40, 6)),
    floor('First floor: bedroom and shower', 'First: bedroom and shower', walls() + bath() + bed(96, 134, 100, 116)),
    floor('Second floor: bedroom with two beds and shower', 'Second: bedroom and shower', walls() + bath() + bed(86, 148, 50, 100) + bed(156, 148, 50, 100)),
    floor('Third floor: bedroom', 'Third: bedroom', walls() + bed(94, 130, 100, 120)),
    floor('Roof terrace with a table', 'Roof terrace', box(20, 20, 200, 240, 'out') + shell(20, 20, 200, 240) + stairs(30, 30, 56, 110, 8) + table(108, 160, 80, 46, 6)),
  ].join('')}</div>`;

  return { olive, cliff, tower, farm };
})();

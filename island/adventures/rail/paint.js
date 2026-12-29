// 松针小铁道 · 像素布景。静态地貌只在换站时画一次。
(() => {
  'use strict';
  const E = window.Echo;
  const { x, y, at } = E.rail;
  const W = 420,
    H = 246,
    DX = 42,
    DY = 36;
  const point = (i) => [84 + x(i) * DX, 51 + y(i) * DY];
  const tile = (u, v) => at(Math.floor((u - 63) / DX), Math.floor((v - 33) / DY));
  const { sin, cos, PI, round, floor, abs, max, min } = Math;
  const ink = '#202537',
    soot = '#352438',
    toast = '#9c4b33',
    cedar = '#ca7540',
    rye = '#f8b956',
    cream = '#fff3c2',
    gold = '#ffc53c',
    mint = '#70ffe1',
    scarlet = '#ec4530';
  const shades = {
    spring: [
      '#214644',
      '#347447',
      '#63943b',
      '#96be48',
      '#c1d759',
      '#e5ec81',
      '#ffe6a4',
      '#f36870',
      '#fff6d1',
    ],
    summer: [
      '#133c44',
      '#17655a',
      '#359057',
      '#60b76a',
      '#8ed971',
      '#c6ef94',
      '#fff2b3',
      '#c88afc',
      '#ffd984',
    ],
    fall: [
      '#422a3d',
      '#754136',
      '#a85b35',
      '#e49135',
      '#efb944',
      '#ffdb68',
      '#fff1ad',
      '#ff5640',
      '#ffeace',
    ],
    snow: [
      '#29456a',
      '#4685a0',
      '#77abcd',
      '#a9d6e1',
      '#d3eff3',
      '#f5ffff',
      '#fffdee',
      '#ef6f69',
      '#9a83be',
    ],
    night: [
      '#181e3a',
      '#1d3956',
      '#245265',
      '#327079',
      '#488c87',
      '#79b594',
      '#bbd692',
      '#ffac5f',
      '#a1f4c0',
    ],
  };
  const trunks = ['#142c39', '#21504b', '#24705b', '#54934c', '#91b844', '#d5d75a'];
  const palettes = {
    spring: ['#682e4c', '#a94056', '#d85460', '#f77b7a', '#ffaf99', '#ffe4ba'],
    summer: ['#173647', '#1d5e59', '#248659', '#51ad58', '#8ecd55', '#ddec75'],
    fall: ['#512742', '#8d3433', '#bf4226', '#e76b28', '#ffa537', '#ffdf5a'],
    snow: ['#152d55', '#235076', '#447da2', '#7fb9cf', '#c3e3eb', '#fffeee'],
    night: ['#121931', '#172947', '#1b435b', '#19606b', '#27927d', '#7ac491'],
  };
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function brush(g) {
    function rect(x, y, w, h, c) {
      g.fillStyle = c;
      g.fillRect(round(x), round(y), round(w), round(h));
    }
    function oval(x, y, w, h, c) {
      for (let i = -h; i <= h; i++) {
        const r = round(w * Math.sqrt(1 - (i * i) / ((h + 0.25) * (h + 0.25))));
        rect(x - r, y + i, 2 * r + 1, 1, c);
      }
    }
    function box(x, y, w, h, r, c) {
      rect(x + r, y, w - 2 * r, h, c);
      rect(x, y + r, w, h - 2 * r, c);
      if (r >= 2) rect(x + 1, y + 1, w - 2, h - 2, c);
      if (r >= 4) {
        rect(x + 2, y + 1, w - 4, h - 2, c);
        rect(x + 1, y + 2, w - 2, h - 4, c);
      }
    }
    return { rect, oval, box };
  }
  function tree(g, x, y, pal, scale = 1, cone = false) {
    const { rect: r, oval: o } = brush(g);
    const rng = random(672 + x * 155 + y);
    g.save();
    g.translate(round(x), round(y));
    g.scale(scale, scale);
    o(1, 0, 12, 3, '#10213550');
    r(-3, -11, 7, 12, soot);
    r(-2, -10, 4, 10, '#924c35');
    r(-1, -8, 1, 7, cedar);
    if (cone) {
      for (let level = 0; level < 3; level++) {
        const base = -4 - level * 8;
        const radius = 12 - 2 * level;
        for (let d = 0; d <= 14; d++) {
          const span = round(radius * (1 - d / 15)) + (d % 4 === 0 ? 1 : 0);
          r(-span, base - d, span * 2 + 1, 1, pal[0]);
          if (d > 1) {
            r(1 - span, base - d, span * 2 - 1, 1, pal[1]);
            r(1 - span, base - d, span + floor(rng() * span), 1, pal[2]);
            r(1 - span, base - d, max(1, span - 1), 1, pal[3]);
            if (d % 3 !== 0) r(1 - span, base - d, max(1, span * 0.5), 1, pal[4]);
          }
        }
        for (let i = 0; i < 16; i++)
          r(rng() * radius - radius * 0.65, base - 2 - rng() * 6, 1, 2, pal[1 + floor(rng() * 4)]);
      }
      r(-1, -35, 2, 4, pal[4]);
    } else {
      for (const [dx, dy, size] of [
        [0, -12, 9],
        [7, -14, 7],
        [-8, -13, 6],
        [1, -20, 10],
        [-6, -20, 7],
        [7, -21, 6],
        [-2, -26, 6],
      ]) {
        o(dx, dy, size, size - 1, pal[0]);
        o(dx, dy - 1, size - 1, size - 2, pal[1]);
        o(dx - 1, dy - 2, size - 2, size - 3, pal[2]);
        o(dx - 2, dy - 3, size - 3, size - 4, pal[3]);
        for (let i = 0; i < 32; i++) {
          const u = rng() * 2 - 1,
            v = rng() * 2 - 1;
          if (u * u + v * v > 0.85) continue;
          r(
            dx + u * size - 1,
            dy + v * (size - 1) - 2,
            1 + floor(rng() * 3),
            1 + floor(rng() * 2),
            pal[min(5, max(1, round(3.4 - v * 2 - u + rng() - 0.5)))],
          );
        }
        r(dx - 3, dy - size + 2, 3, 1, pal[5]);
      }
    }
    g.restore();
  }
  function stone(g, x, y, size = 1, icy = false) {
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    const { rect: r, oval: o, box: b } = brush(g);
    o(1, 0, 14, 3, '#14253555');
    b(-13, -9, 24, 11, 3, ink);
    b(-8, -16, 17, 16, 3, ink);
    b(-12, -9, 21, 9, 2, '#525368');
    b(-7, -15, 15, 13, 2, '#636b7e');
    b(-7, -15, 12, 10, 2, '#9395a0');
    r(-10, -10, 10, 4, '#9395a0');
    r(-5, -15, 9, 3, icy ? '#d3f9ff' : '#cdc9b4');
    r(-7, -13, 4, 3, '#cdc9b4');
    r(-10, -10, 5, 2, '#d9cdc2');
    r(-4, -6, 4, 1, '#a9b3ac');
    r(3, -4, 3, 4, '#383949');
    r(5, -6, 1, 3, '#49435a');
    b(6, -6, 9, 7, 2, '#383949');
    r(7, -5, 5, 4, '#888399');
    r(8, -5, 3, 1, cream);
    if (icy) {
      b(-9, -16, 18, 5, 2, '#fcffff');
      r(-9, -14, 5, 5, '#e5f7ff');
    }
    g.restore();
  }
  function station(g, x, y, night, blue = false) {
    const { rect: r, box: b, oval: o } = brush(g);
    g.save();
    g.translate(x, y);
    o(1, 0, 22, 4, '#11193477');
    r(-18, -20, 37, 21, ink);
    r(-16, -19, 33, 17, '#e0a258');
    r(-15, -18, 31, 12, '#ffdc8a');
    r(-15, -16, 31, 3, '#c0773e');
    r(-5, -14, 11, 14, soot);
    r(-3, -12, 7, 12, '#345656');
    r(-2, -12, 2, 11, '#54857a');
    r(2, -6, 1, 2, cream);
    for (const dx of [-14, 7]) {
      r(dx, -12, 8, 9, soot);
      r(dx + 1, -11, 6, 7, night ? '#ffb635' : '#71bbc2');
      r(dx + 1, -11, 5, 4, night ? '#fff590' : '#b1edf0');
      r(dx + 3, -12, 1, 8, toast);
      r(dx, -8, 7, 1, toast);
      r(dx - 1, -4, 10, 2, toast);
      r(dx - 1, -5, 10, 1, cream);
    }
    r(-22, -18, 45, 3, soot);
    r(-16, -34, 6, 14, ink);
    r(-17, -35, 8, 3, ink);
    r(-15, -32, 3, 6, cedar);
    const p = blue
      ? ['#15485b', '#1e7077', '#2aa193', '#94d4aa']
      : ['#792840', '#c7372c', '#e85831', '#ff9960'];
    for (let i = 0; i < 12; i++) {
      const w = 21 - floor(i * 0.7);
      r(-w, -18 - i, w * 2 + 1, 1, ink);
      r(-w + 1, -18 - i, w * 2 - 1, 1, p[i % 3 === 0 ? 0 : 2]);
      for (let j = -w + 3; j < w - 3; j += 5) r(j, -18 - i, 2, 1, p[i % 3 === 0 ? 1 : 3]);
    }
    r(-15, -31, 31, 2, ink);
    r(-14, -31, 29, 1, p[3]);
    for (let i = 0; i < 11; i++) {
      r(-10 + i, -16 - i, 21 - i * 2, 1, soot);
      if (i < 9) r(-8 + i, -16 - i, 17 - i * 2, 1, rye);
    }
    o(0, -19, 4, 4, soot);
    o(0, -19, 3, 3, cream);
    r(0, -21, 1, 3, ink);
    r(0, -19, 2, 1, ink);
    r(-7, -1, 15, 2, '#854332');
    r(-6, -2, 13, 1, rye);
    g.restore();
  }
  function flag(g, x, y, green) {
    const { rect: r, oval: o } = brush(g);
    const c = green ? '#22bf8d' : scarlet;
    o(x, y + 1, 6, 2, '#21242770');
    r(x - 1, y - 25, 3, 26, ink);
    r(x, y - 24, 1, 23, cream);
    o(x, y - 25, 2, 2, ink);
    r(x - 1, y - 26, 3, 3, gold);
    r(x + 1, y - 23, 16, 12, ink);
    r(x + 2, y - 22, 14, 10, c);
    r(x + 2, y - 22, 14, 2, green ? mint : '#ff8f58');
    r(x + 2, y - 14, 14, 2, green ? '#167266' : '#b3253b');
    r(x + 6, y - 18, 6, 2, cream);
    r(x + 8, y - 20, 2, 6, cream);
  }
  function parcel(g, x, y, star = false) {
    const { rect: r, oval: o, box: b } = brush(g);
    g.save();
    g.translate(round(x), round(y));
    o(0, 7, 9, 2, '#1d1b3440');
    if (star) {
      const layers = [0, 1, 1, 2, 2, 3, 10, 10, 9, 8, 7, 6, 5, 5, 6, 6, 6, 7, 7];
      for (let k = 0; k < layers.length; k++) {
        const n = layers[k],
          yy = k - 11,
          hole = max(0, (k - 14) * 2 - 1);
        for (let a = -n; a <= n; a++)
          if (abs(a) >= hole)
            r(
              a,
              yy,
              1,
              1,
              abs(a) === n || (hole && abs(a) <= hole + 1) || (k === 6 && abs(a) > 3)
                ? '#ad4820'
                : k < 9
                  ? '#fff59b'
                  : '#ffbb15',
            );
      }
      r(-4, -4, 6, 2, cream);
      r(-1, -6, 2, 6, '#fffceb');
      r(-12, -10, 1, 5, cream);
      r(-14, -8, 5, 1, cream);
    } else {
      b(-9, -7, 19, 15, 2, soot);
      r(-8, -6, 17, 12, cedar);
      r(-7, -6, 15, 10, rye);
      b(-10, -9, 21, 7, 1, soot);
      r(-9, -8, 19, 5, '#ffbd50');
      r(-9, -8, 19, 2, '#fff6a5');
      r(-2, -8, 5, 15, '#c83731');
      r(-2, -8, 2, 14, '#ff7352');
      b(-6, -12, 6, 4, 1, soot);
      b(1, -12, 6, 4, 1, soot);
      r(-5, -11, 4, 2, '#ff6e52');
      r(2, -11, 4, 2, '#ff6e52');
      r(-1, -10, 3, 3, scarlet);
      r(4, 1, 3, 2, cream);
    }
    g.restore();
  }
  function bridge(g, x, y, horizontal) {
    g.save();
    g.translate(x, y);
    if (!horizontal) g.rotate(PI / 2);
    const { rect: r } = brush(g);
    const n = horizontal ? 23 : 20;
    r(-n, -11, n * 2, 25, ink);
    for (let i = -n + 1; i < n; i += 5) {
      r(i, -10, 4, 22, '#a15532');
      r(i, -9, 4, 18, cedar);
      r(i, -8, 2, 17, rye);
    }
    for (const a of [-1, 1]) {
      r(-n, a * 10, n * 2, 3, soot);
      r(-n, a * 10, n * 2, 1, rye);
      for (let k = -n; k <= n; k += n) {
        r(k - 2, a * 10 - 3, 5, 6, ink);
        r(k - 1, a * 10 - 2, 3, 3, rye);
        r(k - 1, a * 10 - 2, 3, 1, cream);
      }
    }
    g.restore();
  }
  function landscape(line) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d'),
      { rect: r, oval: o, box: b } = brush(g);
    const season = line.season,
      p = shades[season],
      pal = palettes[season];
    const night = season === 'night',
      snow = season === 'snow';
    const rng = random(line.limit * 195);
    const rand = (n) => floor(n * rng());
    const water = night
      ? ['#0c2141', '#0d3658', '#14506b', '#266888', '#4ab5b5']
      : ['#104a72', '#136697', '#1d97b0', '#3fbdc1', '#8fefdc'];
    const wet = (i) => i >= 0 && '~|-'.includes(line.cells[i]);
    const cells = Array.from(line.cells, (_, i) => i);
    // Signed shore distance. The wave fronts, grass lip, stone and foam all
    // share one coast around both the outside of the island and the channels.
    const ponds = cells.filter(wet).map(point);
    const channels = cells.filter(wet).map((i) => {
      const [a, d] = point(i);
      const side = (du, dv) => at(x(i) + du, y(i) + dv);
      const left = side(-1, 0),
        right = side(1, 0),
        top = side(0, -1),
        bottom = side(0, 1);
      return [
        left < 0 ? 0 : wet(left) ? a - 21 : a,
        right < 0 ? W : wet(right) ? a + 21 : a,
        top < 0 ? 0 : wet(top) ? d - 18 : d,
        bottom < 0 ? H : wet(bottom) ? d + 18 : d,
      ];
    });
    const waves = [];
    for (let v = 0; v < H; v++) {
      for (let u = 0; u < W; u++) {
        const noise =
          sin(u * 0.148) + sin(v * 0.23 + u * 0.152) + 0.6 * sin(u * 0.52 + v * 0.36) + 0.4 * sin(v * 0.96);
        const dx = abs(u - W / 2),
          dy = abs(v - H / 2);
        let dist = min(201 - dx, 113 - dy, 267 - dx * 0.91 - dy);
        for (const [left, right, top, bottom] of channels) {
          const ax = max(0, left - u, u - right),
            ay = max(0, top - v, v - bottom);
          dist = min(dist, max(ax - 22, ay - 19, (ax + ay - 35) * 0.7));
        }
        dist += noise;
        const jump = 0.65 * sin(v * 0.7) + 0.36 * sin((v + u * 0.2) * 1.2);
        let color;
        if (dist < -6) {
          const bands = sin(u * 0.03 + v * 0.18) * 0.4 + sin(v * 1.67 + u * 0.06) * 0.28;
          color = water[min(4, max(0, floor(3.35 + (dist + 7) * 0.12 + bands + rng() * 0.3)))];
          if (rng() < 0.008) waves.push([u, v, rng()]);
        } else if (dist < -4.5) color = (v + u) % 7 === 0 ? water[3] : water[4];
        else if (dist < 0)
          color = ['#343d54', '#675055', '#86664e', '#bb885d'][
            max(0, min(3, floor((dist + 5) * 0.58 + sin(u * 0.7) + jump * 0.3)))
          ];
        else if (dist < 2) color = p[1];
        else if (dist < 3.4) color = p[5];
        else
          color =
            p[
              max(
                1,
                min(
                  4,
                  floor(
                    2.67 +
                      0.5 * sin(v * 0.21) +
                      0.4 * sin(u * 0.12 + v * 0.18) +
                      0.35 * sin(0.066 * u - 0.16 * v) +
                      0.4 * noise +
                      rng() * 0.6,
                  ),
                ),
              )
            ];
        r(u, v, 1, 1, color);
      }
    }
    function flowers(u, v) {
      const col = p[6 + rand(3)];
      r(u, v, 1, 3, p[1]);
      r(u - 1, v + 2, 2, 1, p[1]);
      r(u - 1, v - 1, 3, 2, col);
      r(u, v - 2, 1, 3, col);
      r(u, v - 1, 1, 1, rye);
    }
    for (let i = 0; i < 1200; i++) {
      const u = rand(W - 38) + 19,
        v = rand(H - 34) + 17;
      if (abs(u - 210) * 0.91 + abs(v - 123) > 254) continue;
      if (channels.some(([l, h, t, j]) => u >= l - 23 && u <= h + 23 && v >= t - 20 && v <= j + 20))
        continue;
      r(u, v, 1 + rand(3), 1, p[1 + rand(5)]);
      if (i % 12 === 0) flowers(u, v);
      else if (i % 4 === 0) {
        r(u, v - 1, 1, 2, p[1]);
        r(u + 2, v - 2, 1, 3, p[2]);
      }
    }
    for (const i of cells) {
      const [u, v] = point(i),
        ch = line.cells[i];
      if (ch === '~') continue;
      if (ch === '-' || ch === '|') {
        bridge(g, u, v, ch === '-');
        continue;
      }
      if (ch === '#') {
        tree(g, u - 6, v + 10, trunks, 0.88, true);
        tree(g, u + 6, v + 13, pal, 0.84, season !== 'spring' && season !== 'fall');
        continue;
      }
      if (ch === '^') {
        stone(g, u + 3, v + 5, 1.08, snow);
        stone(g, u - 9, v + 10, 0.57, snow);
        continue;
      }
      b(u - 20, v - 16, 40, 34, 3, p[1] + '9f');
      b(u - 20, v - 17, 40, 33, 3, p[4]);
      b(u - 18, v - 15, 36, 29, 2, p[3]);
      b(u - 19, v - 16, 38, 31, 2, p[4] + 'ab');
      for (let k = 0; k < 26; k++) {
        const a = u + rand(32) - 16,
          d = v + rand(26) - 13;
        r(a, d, rand(3) + 1, 1, p[3 + rand(3)]);
      }
      r(u - 1, v, 3, 1, p[2]);
      r(u, v - 1, 1, 3, p[2]);
      r(u, v + 2, 1, 1, p[5]);
      if (rand(3) === 0) flowers(u - 14, v + 10);
    }
    const sy = point(line.start)[1],
      ey = point(line.end)[1];
    for (let i = 0; i < 39; i++) {
      const u = 30 + i * 10,
        v = 27 + rand(5);
      if (ponds.some(([a, d]) => d === 51 && abs(a - u) < 31)) continue;
      tree(g, u, v, i % 4 === 0 ? pal : night || snow ? pal : trunks, 0.66 + rng() * 0.63, i % 4 !== 0);
    }
    for (const left of [true, false]) {
      const cy = left ? sy : ey,
        cx = left ? 34 : 386;
      for (let v = 41; v < 227; v += 14 + rand(6)) {
        const u = cx + rand(22) - 11;
        if (v >= cy - 34 && v < cy + 37) continue;
        if (ponds.some(([a, d]) => abs(a - u) < 66 && abs(d - v) < 30)) continue;
        tree(g, u, v, snow || night || rand(2) ? pal : trunks, 0.87 + rng() * 0.45, rand(3) !== 0);
        if (rand(3) === 0) stone(g, u - 6, v + 4, 0.5, snow);
      }
      for (let j = 0; j < 4; j++) {
        const u = cx - 23 + j * 14;
        r(u, cy - 5, 13, 17, soot);
        r(u, cy - 5, 12, 14, cedar);
        r(u, cy - 4, 12, 1, rye);
      }
      station(g, cx, cy - 8, night, !left);
      for (const u of [cx - 21, cx + 21]) {
        r(u, cy + 3, 2, 12, soot);
        r(u - 1, cy + 2, 4, 2, rye);
        flowers(u - 3, cy + 12);
        flowers(u + 3, cy + 13);
      }
    }
    for (let i = 0; i < 42; i++) {
      const u = rand(392) + 13,
        v = 229 + rand(13);
      if (ponds.some(([a, d]) => d === 195 && abs(a - u) < 29)) continue;
      if (i % 3) tree(g, u, v, night || snow || i % 5 ? pal : trunks, 0.34 + rand(14) / 100, i % 4 === 0);
      else stone(g, u, v, 0.6, snow);
    }
    return { c, waves };
  }
  // Sample straights and corner fillets at even arc-length intervals. All
  // axles follow the same centre line, including the carriage behind the cab.
  function curve(path, line) {
    const dots = path.map(point);
    const start = dots[0][1];
    dots.unshift([12, start]);
    const arrived = path.at(-1) === line.end;
    if (arrived) dots.push([401, dots.at(-1)[1]]);
    const pts = [[12, start]],
      marks = [];
    function segment(a, b) {
      const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) * 2);
      for (let i = 1; i <= n; i++)
        pts.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
    }
    for (let i = 1; i < dots.length - 1; i++) {
      const [u, v] = dots[i];
      const [ax, ay] = dots[i - 1],
        [bx, by] = dots[i + 1];
      const tx = Math.sign(ax - u),
        ty = Math.sign(ay - v),
        nx = Math.sign(bx - u),
        ny = Math.sign(by - v);
      if (tx === -nx && ty === -ny) {
        segment(pts.at(-1), [u, v]);
        marks.push(pts.length - 1);
      } else {
        const rad = 15;
        segment(pts.at(-1), [u + tx * rad, v + ty * rad]);
        marks.push(pts.length - 1 + 24);
        for (let j = 1; j <= 48; j++) {
          const a = (PI * j) / 96;
          pts.push([
            u + rad * (tx * (1 - sin(a)) + nx * (1 - cos(a))),
            v + rad * (ty * (1 - sin(a)) + ny * (1 - cos(a))),
          ]);
        }
      }
    }
    segment(pts.at(-1), dots.at(-1));
    marks.push(pts.length - 1);
    const get = (d) => pts[max(0, min(pts.length - 1, round(d)))];
    const positions = pts.map(([u, v], i) => {
      const a = get(i - 1),
        b = get(i + 1);
      const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
      return { u, v, angle, dx: -sin(angle), dy: cos(angle) };
    });
    return {
      positions,
      marks,
      arrived,
      loc: (d) => positions[max(0, min(positions.length - 1, round(d)))],
    };
  }
  function rails(g, route) {
    const { rect: r } = brush(g);
    function stripe(width, color, offset = 0, pace = 1) {
      for (let i = 0; i < route.positions.length; i += pace) {
        const { u, v, dx, dy } = route.positions[i];
        r(u + dx * offset - floor(width / 2), v + dy * offset - floor(width / 2), width, width, color);
      }
    }
    stripe(15, '#17253540', 1, 4);
    stripe(12, '#635144', 0, 4);
    stripe(10, '#af8855', 0, 4);
    for (let i = 5; i < route.positions.length; i += 13) {
      const { u, v, dx, dy } = route.positions[i];
      for (let j = -7; j <= 7; j++) {
        r(u + j * dx - 2, v + j * dy - 1, 4, 4, soot);
        r(u + j * dx - 1, v + j * dy - 1, 2, 2, j % 4 === 0 ? cedar : rye);
      }
    }
    for (const side of [-1, 1]) {
      stripe(3, ink, side * 4);
      stripe(1, '#e0e9df', side * 4);
    }
  }
  function engine(g, position, car = false, cargo = 0, night = false) {
    const { u, v, angle } = position;
    const { rect: r, box: b } = brush(g);
    g.save();
    g.translate(round(u), round(v));
    const turn = (Math.round((angle * 16) / PI) * PI) / 16;
    g.rotate(turn);
    b(-15, -8, 30, 20, 3, '#15263977');
    r(-16, -2, 32, 4, ink);
    b(-13, -8, 26, 17, 2, ink);
    for (const w of [-11, 6]) {
      r(w, -9, 6, 19, ink);
      r(w + 1, -8, 4, 17, toast);
    }
    g.rotate(-turn);
    g.translate(0, -4);
    g.rotate(turn);
    if (car) {
      b(-13, -8, 26, 16, 2, ink);
      b(-12, -7, 24, 14, 1, '#996044');
      r(-11, -6, 22, 12, '#462939');
      for (let i = -10; i <= 10; i += 4) r(i, -5, 3, 10, '#734336');
      r(-11, -7, 22, 1, rye);
      r(-11, 6, 22, 1, rye);
      for (let k = 0; k < cargo; k++) {
        const a = -10 + 7 * k;
        r(a, -5, 7, 9, soot);
        r(a + 1, -4, 6, 7, rye);
        r(a + 3, -4, 2, 7, scarlet);
        r(a + 1, -1, 6, 1, cream);
      }
    } else {
      r(10, -8, 4, 17, ink);
      r(11, -7, 2, 14, scarlet);
      b(-10, -7, 20, 15, 2, soot);
      r(-7, -6, 15, 12, '#922d2b');
      r(-6, -5, 15, 8, scarlet);
      r(-6, -4, 15, 2, '#ff9c5d');
      r(1, -6, 2, 12, rye);
      r(6, -6, 2, 12, rye);
      b(-13, -9, 13, 19, 2, ink);
      r(-12, -8, 10, 16, '#ac3132');
      r(-11, -7, 9, 12, '#ee5036');
      r(-11, -7, 9, 2, '#ff9855');
      r(-12, -3, 5, 6, ink);
      r(-11, -2, 3, 4, night ? gold : '#72d5cf');
      b(4, -4, 8, 9, 2, ink);
      b(5, -3, 6, 6, 2, '#5c6472');
      r(6, -2, 4, 4, '#1e2330');
      r(12, -2, 3, 4, gold);
      r(13, -1, 2, 2, cream);
    }
    g.restore();
  }
  function smoke(g, route, pos, t) {
    const { oval: o } = brush(g);
    const now = (t * 1.2) % 1;
    for (let i = 0; i < 5; i++) {
      const life = (now + i) / 5;
      const { u, v, angle } = route.loc(pos - 80 * life);
      const size = round(1 + life * 5);
      g.globalAlpha = 0.9 * (1 - life);
      o(
        u + 8 * cos(angle) - life * 9 + sin(t * 2 + i) * 2,
        v - 7 + 8 * sin(angle) - life * 23,
        size,
        size,
        '#fff7da',
      );
    }
    g.globalAlpha = 1;
  }
  function spark(g, u, v, amount, c) {
    const { rect: r } = brush(g);
    const n = round(amount * 3);
    if (n < 1) return;
    r(u - n, v, 2 * n + 1, 1, c);
    r(u, v - n, 1, 2 * n + 1, c);
  }
  function draw(g, scene, route, line, state, t) {
    const { rect: r, oval: o, box: b } = brush(g);
    g.drawImage(scene.c, 0, 0);
    for (const [u, v, seed] of scene.waves) {
      if (sin(seed * 44 + t * 2) < -0.2) continue;
      r(u + sin(seed * 7 + t) * 3, v, round(seed * 6) + 1, 1, seed > 0.8 ? '#cff9eb' : '#60d3d780');
    }
    if (line.season === 'snow' || line.season === 'night' || line.season === 'fall') {
      for (let i = 0; i < 60; i++) {
        const snow = line.season === 'snow',
          night = line.season === 'night';
        const u = (33 * i + 3 * sin(i + t) + t * 6) % W;
        const v = (117 * i + sin(i + t) * 4 + t * (night ? 2 : snow ? 13 : 9)) % H;
        if (night) spark(g, u, v, 0.45 + 0.35 * cos(t * 3 + i), gold);
        else r(u, v, 2, snow ? 2 : 1, snow ? '#fff9ed' : '#b4402588');
      }
    }
    if (!state.driving) {
      for (const i of state.options) {
        const [u, v] = point(i);
        const selected = state.hint === i;
        const color = selected ? gold : '#fffee1';
        g.globalAlpha = selected ? 1 : 0.8 + 0.15 * cos(t * 3);
        for (const m of [-1, 1]) {
          for (const n of [-1, 1]) {
            const a = u + m * 17,
              d = v + n * 14;
            r(a - (m === 1 ? 6 : 0), d - 1, 7, 3, '#277252');
            r(a - 1, d - (n === 1 ? 6 : 0), 3, 7, '#277252');
            r(a - (m === 1 ? 6 : 0), d - 1, 7, 2, color);
            r(a - 1, d - (n === 1 ? 6 : 0), 2, 7, color);
          }
        }
        g.globalAlpha = 1;
        if (selected) {
          b(u - 15, v - 12, 31, 25, 3, '#ffe03baa');
          spark(g, u, v, 1, ink);
        }
      }
    }
    rails(g, route);
    const [ex, ey] = point(line.end);
    if (!route.arrived)
      rails(g, {
        positions: Array.from({ length: 126 }, (_, i) => ({ u: ex + i / 2, v: ey, dx: 0, dy: 1 })),
      });
    flag(g, ex, ey - 5, state.ready);
    for (const i of [...line.parcels, line.star]) {
      const [u, v] = point(i);
      const idx = state.path.indexOf(i);
      const star = i === line.star;
      if (state.driving && idx >= 0 && route.marks[idx] <= state.pos) {
        const passed = (state.pos - route.marks[idx]) / 95;
        if (passed < 1) {
          for (let k = 0; k < 7; k++)
            spark(
              g,
              u + sin(k * 1.7) * passed * 17,
              v - cos(k * 1.7) * passed * 12 - passed * 20,
              1 - passed,
              cream,
            );
        }
        continue;
      }
      if (idx >= 0) {
        o(u, v - 7, 10, 10, '#1c574e');
        o(u, v - 7, 9, 9, '#4bb983');
        g.save();
        g.translate(u, v - 6);
        g.scale(0.64, 0.64);
        parcel(g, 0, 0, star);
        g.restore();
        r(u + 4, v - 12, 3, 3, cream);
        r(u + 6, v - 10, 3, 3, cream);
        for (let j = 0; j < 3; j++) r(u + 8 + j * 2, v - 12 - j * 2, 3, 3, cream);
      } else {
        g.globalAlpha = 0.26;
        o(u, v - 2, 14, 13, '#fff09f');
        g.globalAlpha = 1;
        parcel(g, u, v - 1 + sin(t * 2 + i) * 1.4, star);
      }
    }
    if (!state.driving) {
      const [u, v] = point(state.path.at(-1));
      o(u, v, 5, 5, ink);
      o(u, v, 4, 4, state.ready ? gold : mint);
      r(u - 1, v - 2, 3, 3, cream);
      if (state.hint >= 0 && state.path.includes(state.hint)) {
        const [a, d] = point(state.hint);
        o(a, d, 9, 9, ink);
        o(a, d, 7, 7, gold);
        o(a, d, 3, 3, cream);
      }
    }
    const { pos } = state;
    const cargo = state.driving
      ? line.parcels.filter((i) => route.marks[state.path.indexOf(i)] <= pos).length
      : 0;
    const front = route.loc(pos),
      tail = route.loc(pos - 60);
    const cab = () => engine(g, front, false, 0, line.season === 'night');
    const wagon = () => engine(g, tail, true, cargo);
    if (front.v < tail.v) {
      cab();
      wagon();
    } else {
      wagon();
      cab();
    }
    smoke(g, route, pos, t);
  }
  Object.assign(E.rail, {
    W,
    H,
    point,
    tile,
    landscape,
    curve,
    draw,
    parcel,
    engine,
    station,
    brush,
    flag,
  });
})();

(() => {
  'use strict';
  const E = window.Echo,
    canvas = E.$('breeze');
  let s = E.state,
    ctx = canvas.getContext('2d');
  const day = () => s.phase === 'sun' && s.scene !== 'sky';
  const W = 1672,
    H = 941,
    TAU = Math.PI * 2;
  const { sin, cos, round, max, min, floor } = Math;
  const catAt = (E.catAt = {
    garden: [553, 809, 3.6],
    home: [874, 575, 2.92],
    attic: [546, 600, 2.7],
    glass: [1270, 778, 3.44],
    cove: [1030, 787, 3.13],
    tower: [582, 798, 3.37],
    sky: [650, 677, 2.88],
    port: [957, 796, 3.28],
    reef: [1065, 535, 2.7],
  });
  const coat = {
    k: '#381f2b',
    o: '#e4833c',
    a: '#ffb052',
    s: '#ac5334',
    w: '#fff2cf',
    d: '#e5b783',
    p: '#ef8178',
    n: '#4e302e',
    g: '#1d6b70',
    t: '#49d6b2',
    j: '#ffda5b',
    b: '#fffef3',
  };
  const head = [
    '...kk...........kk...',
    '..kaok.........kokk..',
    '..kwwok.......koawk..',
    '..kwpaokkkkkkkoapwk..',
    '..kppawwaooaawaaawk..',
    '..koaaaoaosaowwaaak..',
    '.koaaaaoaosaowwaaaok.',
    '.kaaaawwaaawwwwwaaak.',
    'kowwwwwwwwwwwwwwwwaok',
    'kowwwwwwwwwwwwwwwwaok',
    'kdwwwwwwwwwwwwwwwwwdk',
    'kdwppwwwwpppwwwwppwdk',
    '.kwwwwwnwwnwwnwwwwwk.',
    '..kddwwwnnwnnwwwddk..',
    '...kkddwwwwwwwddkk...',
    '.....kkkkkkkkkkk.....',
  ];
  const body = [
    '......kkkkkkkkk......',
    '....koaaaaawwwwkk....',
    '....kgtggttttgtgk....',
    '...koogtttjttggwwk...',
    '...kaaoogjjjgwttwk...',
    '...ksaaowwjwwwwtwok..',
    '..kaaaowwwwwwwwgtwk..',
    '..koooowdwwwwwdwwok..',
    '..koaaowdwwwwwdwaok..',
    '..kddwkwdwwwwwdwkwk..',
    '..kwwwkwwdwwwdwwkwk..',
    '..kkdkkwwdkkkdwwkkk..',
    '...kkkkkkkkkkkkkkk...',
  ];
  for (let f = 0; f < 4; f++) {
    E.sprite(
      'cat' + f,
      ({ box, chain, ball }) => {
        const bits = (rows, top) =>
          rows.forEach((row, y) =>
            [...row].forEach((id, x) => {
              if (id !== '.') box(1 + x, y + top, 1, 1, coat[id]);
            })
          );
        const tip = [13, 16, 18, 16][f];
        const tail = [16, 24, 21, 24, 25, 22, 26, tip + 1, 25, tip];
        chain(tail, coat.k, 5);
        chain(
          tail.map((v) => v + 1),
          coat.o,
          3
        );
        box(27, tip + 4, 3, 2, coat.s);
        box(24, 24, 3, 2, coat.s);
        box(26, tip + 1, 3, 3, coat.w);
        box(27, tip + 3, 3, 1, coat.w);
        bits(body, 16);
        bits(head, 2);
        for (const x of [7, 15]) {
          if (f === 3) {
            box(x - 1, 12, 4, 1, coat.k);
            box(x, 11, 2, 1, coat.k);
          } else {
            box(x, 10, 2, 3, coat.k);
            box(x, 10, 1, 1, coat.b);
          }
        }
      },
      32,
      31
    );
  }
  let seed = 27173;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const points = Array.from({ length: 135 }, () => [rnd(), rnd(), rnd(), rnd() * TAU, rnd()]);
  const square = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(round(x), round(y), round(w), round(h));
  };
  const disc = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, TAU);
    ctx.fill();
  };
  function sprite(name, x, y, size, dy = size) {
    const p = E.pic(name);
    if (p) ctx.drawImage(p, round(x - size / 2), round(y - dy), round(size), round(dy));
  }
  const glowCache = new Map();
  function glow(x, y, r, color, amount = 1) {
    if (amount <= 0.004 || r < 1) return;
    if (!glowCache.has(color)) {
      const b = document.createElement('canvas');
      b.width = b.height = 128;
      const g = b.getContext('2d'),
        v = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      v.addColorStop(0, color);
      v.addColorStop(0.45, color + '77');
      v.addColorStop(1, color + '00');
      g.fillStyle = v;
      g.fillRect(0, 0, 128, 128);
      glowCache.set(color, b);
    }
    const a = ctx.globalAlpha;
    ctx.globalAlpha = a * min(1, amount);
    ctx.drawImage(glowCache.get(color), round(x - r), round(y - r), 2 * r, 2 * r);
    ctx.globalAlpha = a;
  }
  function shine(x, y, scale, alpha, color = '#fff5c9') {
    if (alpha <= 0) return;
    const a = ctx.globalAlpha;
    ctx.globalAlpha = alpha * a;
    square(x - scale, y - 1, scale * 2 + 2, 3, color);
    square(x - 1, y - scale, 3, scale * 2 + 2, color);
    if (scale > 4) square(x - 2, y - 2, 5, 5, color);
    ctx.globalAlpha = a;
  }
  function beam(t, x, y, r) {
    const u = t * 0.65,
      bright = 0.55 + 0.45 * cos(u * 2);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cos(u), 1);
    const g = ctx.createLinearGradient(0, 0, r, 0);
    g.addColorStop(0, '#fffbbda1');
    g.addColorStop(1, '#ffd6a300');
    ctx.fillStyle = g;
    ctx.globalAlpha = day() ? 0.28 : 0.7;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(r, -r * 0.16);
    ctx.lineTo(r, r * 0.12);
    ctx.lineTo(0, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    glow(x, y, r * 0.28, s.beam ? '#ffed8d' : '#ffb348', 0.15 + 0.35 * bright);
    if (!day()) shine(x, y, 4 + 3 * bright, bright);
    if (s.beam && s.scene !== 'glass') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.67);
      const length = { home: 133, attic: 94, sky: 213, cove: 364, garden: 472, reef: 240 }[s.scene] || 180;
      const l = ctx.createLinearGradient(0, 0, 0, -length);
      l.addColorStop(0, day() ? '#fff5a865' : '#fff5a8af');
      l.addColorStop(0.55, '#aaf3ef38');
      l.addColorStop(1, '#77fff300');
      ctx.fillStyle = l;
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.lineTo(-length * 0.08, -length);
      ctx.lineTo(length * 0.08, -length);
      ctx.lineTo(2, 0);
      ctx.fill();
      ctx.restore();
    }
    if (E.tidepath?.unlocked?.() && s.scene !== 'glass') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.46);
      const pLen = { home: 96, attic: 76, sky: 140, cove: 260, garden: 310, reef: 185 }[s.scene] || 140;
      const pg = ctx.createLinearGradient(0, 0, 0, pLen);
      pg.addColorStop(0, day() ? '#82e4ca48' : '#82e4ca98');
      pg.addColorStop(0.6, '#ffe9b628');
      pg.addColorStop(1, '#82e4ca00');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.lineTo(-pLen * 0.07, pLen);
      ctx.lineTo(pLen * 0.07, pLen);
      ctx.lineTo(2, 0);
      ctx.fill();
      ctx.restore();
    }
  }
  function water(t, x, y, w, h, n = 56) {
    for (let i = 0; i < n; i++) {
      const [u, v, b, q, a] = points[i];
      const glow = max(0, sin(t * (0.95 + a * 1.8) + q * 5)) ** 4;
      if (glow < 0.04) continue;
      const xx = x + u * w + sin(q + t * 0.62) * 16,
        yy = y + v * h + sin(q + t) * 2;
      ctx.globalAlpha = glow * (0.3 + b * 0.5);
      square(xx, yy, 3 + 13 * a, 1 + b * 2, i % 3 ? '#f3ffff' : '#ffe7ae');
      if (glow > 0.82 && i % 5 === 0) shine(xx + 4, yy, 4, glow);
    }
    ctx.globalAlpha = 1;
  }
  function sky(t, x, y, w, h, n = 45) {
    for (let i = 0; i < n; i++) {
      const [u, v, b, q] = points[(i + 6) % points.length];
      const intensity = max(0, sin(t * (0.7 + b) + q)) ** 3;
      if (intensity > 0.1) shine(x + u * w, y + v * h, b > 0.93 ? 4 : 1 + b, intensity * 0.86);
    }
  }
  function meteor(t, x, y, size) {
    const v = (t + 3.5) % 14;
    if (v > 1.4) return;
    const a = sin((v / 1.4) * Math.PI);
    for (let k = 0; k < 32; k++) {
      ctx.globalAlpha = a * (1 - k / 32) ** 1.7;
      square(x - (v - k * 0.012) * size, y + (v - k * 0.012) * size * 0.41, 6, 2, '#ffefcc');
    }
    ctx.globalAlpha = 1;
    shine(x - v * size, y + v * size * 0.41, 3, a);
  }
  function specks(t, x, y, w, h, count = 48, firefly = false) {
    for (let i = 0; i < count; i++) {
      const [u, v, b, q, a] = points[i];
      const xx = x + (u * w + sin(t * 0.6 + q) * 25) + sin(q * 2 + t * 0.9) * 6;
      const yy = y + (v * h + cos(t * 0.35 + q) * 22) + 12 * sin(t * (0.3 + b) + q);
      const amt = max(0, sin(q * 7 + t * (0.67 + a))) ** 1.7;
      if (amt < 0.03) continue;
      if (firefly) glow(xx, yy, 10 + 10 * b, '#ffce31', amt * 0.6);
      ctx.globalAlpha = amt * (firefly ? 0.96 : 0.56);
      square(xx - 1, yy - 1, 1.5 + b * 2.8, 1.5 + b * 2.8, firefly ? '#fffb93' : '#ffedb1');
    }
    ctx.globalAlpha = 1;
  }
  function smoke(t, x, y, scale) {
    for (let i = 0; i < 9; i++) {
      const v = (i / 9 + t * 0.19) % 1;
      const xx = x + (sin(1.2 + i * 3.3 + t * 0.6) * 10 + 38 * v * v) * scale;
      const yy = y - v * 111 * scale;
      ctx.globalAlpha = sin(v * 3.14) * 0.12;
      const width = round((10 + 25 * v) * scale);
      square(xx - width / 2, yy, width, width * 0.56, '#f3e1de');
      square(xx - width * 0.3, yy - width * 0.2, width * 0.6, width * 0.91, '#f6e9e1');
    }
    ctx.globalAlpha = 1;
  }
  function gulls(t, x, y, width) {
    for (let i = 0; i < 3; i++) {
      const xx = x + ((t * 0.026 + 0.28) % 1) * width - i * 23,
        yy = y + 8 * sin(t * 0.46 - i) + i * 9;
      if (xx < x + 15 || xx > x + width - 15) continue;
      const speed = sin(4 * t + i);
      for (let j = -4; j <= 4; j++) square(xx + j * 2.1, yy - Math.abs(j) * 1.35 * speed, 3, 2, '#fff3d5');
    }
  }
  function plant(t, x, y, age, c, scale) {
    if (!age) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const tiny = age === 1,
      v = age === 2 ? 0.66 : 1;
    const stem = (base, top, h, out = false) => {
      for (let i = 0; i < h; i += 3) {
        const a = i / h,
          xx = base + (top - base) * a + sin(a * 4) * 4 + a * 3 * sin(t + top);
        square(xx - (out ? 5 : 3), -i, out ? 10 : 6, 5, out ? '#203c38' : '#6eb451');
      }
    };
    function leaf(cx, cy, side) {
      for (let i = 0; i <= 12; i++) {
        const xx = cx + i * 3 * side,
          yy = cy - i * 2,
          w = round(sin(i * 0.26) * 12);
        square(xx, yy - w - 2, 4, 2 * w + 5, '#173f39');
        square(xx, yy - w + 1, 4, w + 1, '#65b54b');
        square(xx, yy, 4, w + 1, '#348f53');
        square(xx, yy - 1, 4, 2, '#a7d859');
      }
    }
    if (tiny) {
      stem(0, 9, 36, true);
      stem(0, 9, 36);
      leaf(8, -26, -1);
      leaf(8, -28, 1);
    } else {
      for (const [b, top, h, sz] of [
        [0, 0, 130, 107],
        [-10, -55, 84, 79],
        [11, 50, 81, 77],
      ]) {
        stem(b, top, h * v, true);
        stem(b, top, h * v);
        leaf((top + b) / 2, -h * 0.34 * v, top > 0 ? 1 : -1);
        const xx = top + sin(t + top) * 3;
        if (age === 2) {
          disc(xx, -h * v, 10, 14, '#286944');
          disc(xx, -h * v - 4, 9, 10, ['#ff918c', '#c590ff', '#ffd26a', '#c5feff'][c]);
        } else {
          glow(xx, -h, sz * 0.7, '#fff0bd', 0.2);
          sprite('flower' + c, xx, -h + sz * 0.64, sz);
        }
      }
      leaf(-2, -17, 1);
      leaf(-5, -8, -1);
    }
    ctx.restore();
  }
  function clockwork(t) {
    const q = sin(t * 1.9) * 0.45 + 0.5,
      blink = t % 4.3 < 0.18 || t % 13.6 < 0.17;
    glow(433, 502, 56, '#2bffce', 0.1 + q * 0.11);
    if (s.neighborhood && E.village.here(s).some((p) => p.id === 'codex')) {
      // When Codex is walking around the room, the desk shows a pair of little walking boots.
      for (let i = 0; i < 2; i++) {
        const x = 410 + 24 * i;
        const y = 498 - round(5 * sin(t * 4 + i * Math.PI));
        square(x, y - 10, 11, 18, '#6becc9');
        square(x + 2, y - 12, 9, 3, '#e5ffe9');
        square(x + 11, y + 1, 5, 7, '#9fffe4');
        square(x, y + 8, 16, 3, '#ffda92');
      }
      return;
    }
    for (const x of [414, 448]) {
      const pos = x + round(sin(t * 0.73) * 2);
      square(pos, blink ? 500 : 488, 8, blink ? 4 : 16, '#83ffdb');
      square(pos, blink ? 500 : 488, 5, blink ? 1 : 4, '#dcffe6');
      square(pos - 4, 506, 13, 3, '#f9868a');
      glow(pos + 3, 497, 12, '#64fcda', 0.32);
    }
    square(427, 508, 4, 4, '#abffe2');
    square(431, 512, 8, 3, '#abffe2');
    square(439, 508, 4, 4, '#abffe2');
  }
  function cat(t, id) {
    const [x, y, k] = catAt[id];
    disc(x, y - 3, k * 14, k * 2.7, '#1b192b67');
    const isHappy = ctx.canvas === canvas && E.petAt && performance.now() - E.petAt < 2300;
    const f = isHappy || (t + 0.6) % 6.1 < 0.25 ? 3 : floor(t * 1.8) % 3;
    const offset = round((sin(t * 2) + 1) * 0.93);
    sprite('cat' + f, x + 2 * k, y, 32 * k, 31 * k + offset);
    if (isHappy) {
      const life = (performance.now() - E.petAt) / 2300;
      ctx.globalAlpha = sin(life * Math.PI);
      sprite('heart', x - k * 3, y - 27 * k - 34 * life, 39);
      ctx.globalAlpha = 1;
    }
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = false;
    const id = s.scene,
      night = !day(),
      q = 0.5 + 0.5 * sin(2.75 * t),
      p = 0.5 + 0.5 * sin(5 * t);
    if (id === 'garden') {
      if (night) {
        sky(t, 849, 2, 691, 192);
        meteor(t, 1407, 45, 215);
        smoke(t, 506, 77, 1.4);
        for (const [x, y, r] of [
          [766, 518, 74],
          [742, 220, 61],
          [343, 617, 73],
          [724, 348, 105],
          [853, 598, 60],
        ])
          glow(x, y, r, '#ffae3e', 0.14 + 0.09 * sin(x + 2 * t));
      } else gulls(t, 976, 298, 492);
      water(t, 945, 542, 412, 123);
      water(t, 1441, 644, 165, 73, 17);
      beam(t, 1476, 442, 197);
      const trains = s.railway?.cleared ?? s.trains;
      if (Number.isInteger(trains)) E.rail?.garden?.(ctx, t, trains, night);
      specks(t, 59, 597, 1031, 281, 62, night);
      if (s.beam) shine(796, 59, 7 + q * 4, 0.86, '#ffdc66');
    }
    if (id === 'home') {
      if (night) {
        sky(t, 730, 220, 241, 113, 19);
        for (const [x, y] of [
          [370, 147],
          [1379, 147],
          [338, 479],
          [935, 664],
          [817, 94],
          [705, 80],
          [938, 92],
        ])
          glow(x, y, 65, '#ffb837', 0.19 + 0.08 * sin(2 * t + y));
      }
      beam(t, 941, 405, 67);
      clockwork(t);
      smoke(t, 595, 555, 0.56);
      water(t, 755, 471, 138, 53, 18);
      glow(1320, 559, 120, '#ff842e', 0.2 + q * 0.16 + p * 0.13);
      for (let i = 0; i < 8; i++) {
        const x = 1289 + i * 9;
        const h = (0.5 + 0.5 * sin(6 * t + 4 * i)) * 22;
        glow(x, 565 - h, 15, '#ffdc4d', 0.48);
        square(x, 570 - h, 5, 9 + h * 0.15, '#fff59d70');
      }
      if (s.found.flower) {
        plant(t, 1247, 341, 3, s.color, 0.38);
        square(1231, 338, 32, 26, '#472d2a');
        square(1234, 338, 26, 25, '#be573b');
        square(1229, 336, 37, 6, '#f09951');
        square(1237, 344, 6, 15, '#de8353');
      }
      if (s.found.shell) sprite('shell', 1322, 370, 57);
      if (s.found.star) {
        glow(1398, 335, 61, '#ffd03f', 0.44 + q * 0.3);
        sprite('star', 1398, 361 + q * 3, 59);
      }
      if (s.postedAt) {
        sprite('mail', 973, 597, 51);
      }
      if (E.tidepath && !E.tidepath.hasLens()) {
        shine(736, 540, 4 + q * 3, 0.55 + q * 0.35, '#82e4ca');
      }
      shine(1210, 560, 3 + q * 2, 0.45 + q * 0.3, '#ffe9b6');
      specks(t, 203, 242, 1159, 415, 56);
    }
    if (id === 'attic') {
      if (night) {
        sky(t, 662, 131, 343, 162, 50);
        meteor(t, 949, 185, 197);
      }
      water(t, 711, 512, 170, 45, 15);
      beam(t, 934, 440, 79);
      glow(1420, 443, 52, '#fd972d', 0.18 + 0.15 * q);
      if (s.radio || (s === E.state && E.has('radio')))
        square(1486, 477, 7, 4, p > 0.4 ? '#93ffba' : '#36ad76');
      specks(t, 211, 157, 1198, 570, 42);
      if (s.found.star) shine(852, 812, 15 + 5 * q, 0.67);
    }
    if (id === 'glass') {
      water(t, 480, 458, 245, 93, 16);
      if (night) {
        sky(t, 592, 128, 197, 90, 7);
        glow(949, 163, 81, '#ffab39', 0.21 + 0.1 * q);
      }
      plant(t, 676, 586, s.garden, s.color, 1);
      specks(t, 77, 273, 1520, 445, 53, night);
      if (s.garden === 3) shine(662, 401, 7, q * 0.8);
    }
    if (id === 'cove') {
      water(t, 704, 390, 467, 164, 77);
      water(t, 1200, 533, 316, 98, 31);
      water(t, 297, 665, 464, 112, 25);
      beam(t, 1280, 289, 177);
      if (night) {
        sky(t, 537, 0, 955, 130);
        meteor(t, 1152, 21, 239);
        glow(583, 780, 104, '#2bfff9', 0.12 + 0.16 * q);
      } else gulls(t, 601, 213, 587);
      for (let i = 0; i < 30; i++) {
        const x = 163 + i * 42 + sin(t + i) * 5,
          y = 492 + 0.203 * x + 8 * sin(i * 0.78 + t) + 10 * q;
        if (x > 600) ctx.globalAlpha = 0.25 + 0.24 * sin(t * 1.1 + i * 0.08);
        else continue;
        square(x, y, 19, 3, '#fff3dc');
        square(x + 18, y + 3, 10, 2, '#c5f4ff');
      }
      ctx.globalAlpha = 1;
      specks(t, 237, 644, 445, 171, 20, night);
    }
    if (id === 'tower') {
      glow(840, 310, s.beam ? 321 : 189, '#fff4bd', (s.beam ? 0.36 : 0.14) + 0.16 * q);
      if (s.beam) {
        glow(840, 310, 111, '#fcfbbb', 0.66);
        shine(839, 314, 37 + q * 4, 0.33);
      }
      water(t, 1066, 379, 296, 170, 28);
      water(t, 401, 382, 173, 131, 25);
      if (night) sky(t, 1077, 61, 458, 73, 21);
      else gulls(t, 1077, 218, 454);
      specks(t, 492, 183, 966, 575, 54);
    }
    if (id === 'sky') {
      sky(t, 356, 13, 1243, 485, 109);
      meteor(t, 920, 16, 230);
      meteor(t + 6, 1616, 298, 171);
      glow(1213, 396, 67, '#ff8d36', 0.37 + 0.15 * q);
      for (const [x, y] of [
        [939, 242],
        [1373, 196],
        [838, 195],
        [1255, 489],
        [780, 215],
        [1569, 117],
        [1112, 257],
        [1155, 473],
      ]) {
        shine(x, y, 4 + q * 3, max(0, sin(x + t * 1.4)), '#c1fffa');
      }
      beam(t, 1506, 674, 184);
      specks(t, 131, 346, 1143, 449, 51, true);
    }
    if (id === 'reef') {
      if (night) {
        sky(t, 30, 12, 1580, 220, 68);
        meteor(t + 2, 1120, 24, 210);
        glow(1026, 376, 86, '#ffae3e', 0.22 + 0.1 * q);
        glow(1140, 740, 112, '#2bfff9', 0.14 + 0.12 * q);
      } else {
        gulls(t, 420, 135, 620);
      }
      water(t, 220, 430, 580, 150, 42);
      water(t, 1020, 660, 440, 145, 36);
      water(t, 1340, 390, 290, 140, 24);
      beam(t, 1492, 286, 195);
      // 周期扫向前景逗号石刻的青金折光与微芒
      const sweep = max(0, cos(t * 0.65 - 0.8)) ** 3;
      if (sweep > 0.08) {
        ctx.save();
        const sg = ctx.createLinearGradient(1492, 286, 468, 704);
        sg.addColorStop(0, '#82e4ca66');
        sg.addColorStop(0.65, '#ffe9b644');
        sg.addColorStop(1, '#82e4ca22');
        ctx.globalAlpha = sweep * (day() ? 0.24 : 0.62);
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(1488, 282);
        ctx.lineTo(506, 742);
        ctx.lineTo(432, 668);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        glow(468, 704, 58, '#82e4ca', sweep * 0.52);
        shine(468, 704, 8 + sweep * 8, sweep * 0.9, '#ffe9b6');
      }
      // 风铃微闪与随风向漂移的星尘
      const windId = E.tidepath?.wind?.() || 'se';
      const wDir = windId === 'nw' ? 1 : windId === 'calm' ? 0 : -1;
      shine(1298, 365, 4 + p * 3, 0.5 + p * 0.35, '#ffe9b6');
      ctx.save();
      for (let i = 0; i < 36; i++) {
        const [u, v, b, q0] = points[i];
        const drift = wDir === 0 ? sin(t * 0.4 + q0) * 14 : ((t * (28 + b * 24) * wDir + u * W) % W + W) % W;
        const px = wDir === 0 ? 120 + u * 1440 + drift : drift;
        const py = 260 + v * 520 + sin(t * 0.7 + q0) * 18;
        ctx.globalAlpha = (0.2 + 0.45 * max(0, sin(t * 1.1 + q0))) * (night ? 0.95 : 0.55);
        square(px, py, 2 + b * 2, 2 + b * 2, i % 2 ? '#82e4ca' : '#fffde0');
      }
      ctx.restore();
    }
    const treasure = E.tidepath?.treasureSpot?.(id);
    if (treasure) {
      shine(treasure.x, treasure.y, 5 + q * 4, 0.58 + q * 0.35, '#82e4ca');
      glow(treasure.x, treasure.y, 26 + q * 12, '#ffd64e', 0.24 + q * 0.14);
    }
    E.atmosphere?.draw?.(ctx, id, t, { day: day(), state: s, live: ctx.canvas === canvas });
    E.village?.draw?.(ctx, t, s);
    if (catAt[id]) cat(t, id);
  }
  let raf = 0,
    last = 0;
  function frame(ts) {
    if (document.hidden || s.quiet) {
      raf = 0;
      return;
    }
    const wait = E.dialog.open ? 90 : 40;
    if (ts - last >= wait - 1) {
      last = ts;
      draw(ts / 1000);
    }
    raf = requestAnimationFrame(frame);
  }
  E.paint = () => {
    draw(s.quiet ? 2.8 : performance.now() / 1000);
    if (!s.quiet && !document.hidden && !raf) raf = requestAnimationFrame(frame);
  };
  // Postcards re-create the same still from the moment's saved props, independent of today's progress.
  E.drawStill = (target, moment) => {
    const old = s,
      active = ctx;
    try {
      ctx = target;
      s = moment;
      draw(3.12);
    } finally {
      ctx = active;
      s = old;
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else E.paint();
  });
})();

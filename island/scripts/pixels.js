(() => {
  'use strict';
  const E = (window.Echo = {});
  const sprites = new Map();
  const ink = '#172039',
    deep = '#26375a',
    gold = '#ffbb48',
    sun = '#ffe384',
    white = '#fff7d7',
    paper = '#ffde9d',
    peach = '#eea35c',
    brown = '#793e35',
    rust = '#b75d39',
    red = '#f45348',
    mint = '#72f9d1',
    teal = '#269290',
    cyan = '#8de6ff',
    cyan2 = '#37aece',
    blue = '#316ba4',
    dark = '#112c43';

  // All the little inhabitants and tools are drawn on their own integer grids.
  function sprite(name, render, width = 32, height = width) {
    const can = document.createElement('canvas');
    can.width = width;
    can.height = height;
    const ctx = can.getContext('2d');
    function box(x, y, w, h, c) {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }
    function dot(x, y, c, size = 1) {
      box(x, y, size, size, c);
    }
    function line(x, y, a, b, c, n = 1) {
      const steps = Math.max(Math.abs(a - x), Math.abs(b - y), 1);
      for (let i = 0; i <= steps; i++) dot(x + ((a - x) * i) / steps, y + ((b - y) * i) / steps, c, n);
    }
    function chain(p, c, n = 1) {
      for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, n);
    }
    function ball(x, y, r, c, ry = r) {
      for (let i = -ry; i <= ry; i++) {
        const w = Math.round(Math.sqrt(1 - (i * i) / (ry + 0.15) ** 2) * r);
        box(x - w, y + i, 2 * w + 1, 1, c);
      }
    }
    function panel(x, y, w, h, c, k = 1) {
      box(x + k, y, w - k * 2, h, c);
      box(x, y + k, w, h - k * 2, c);
    }
    function star(x, y, r, c) {
      for (let i = 0; i < r; i++) {
        const w = Math.floor((r - i) * 0.42);
        box(x - w, y - i, w * 2 + 1, 2 * i + 1, c);
        box(x - i, y - w, 2 * i + 1, 2 * w + 1, c);
      }
    }
    render({ box, line, dot, chain, ball, panel, star, ctx });
    sprites.set(name, { can, src: can.toDataURL() });
    return can;
  }
  E.sprite = sprite;
  E.pic = (name) => sprites.get(name)?.can;
  E.pixel = (name, cls = '') => {
    const a = sprites.get(name);
    return a
      ? '<img alt="" draggable="false" aria-hidden="true" class="pixel ' + cls + '" src="' + a.src + '">'
      : '';
  };
  sprite(
    'wordmark',
    ({ box, star }) => {
      for (const [x, y, w, h] of [
        [0, 1, 17, 2],
        [0, 2, 2, 15],
        [15, 2, 2, 15],
        [2, 15, 13, 2],
        [5, 5, 7, 2],
        [5, 6, 2, 6],
        [10, 6, 2, 6],
        [5, 11, 7, 2],
        [21, 2, 17, 2],
        [28, 0, 3, 6],
        [23, 5, 13, 2],
        [23, 8, 14, 2],
        [23, 10, 2, 5],
        [29, 10, 2, 3],
        [35, 10, 2, 4],
        [25, 12, 11, 2],
        [22, 14, 2, 2],
        [21, 16, 2, 2],
        [42, 5, 2, 10],
        [45, 1, 2, 13],
        [48, 5, 2, 10],
        [42, 13, 7, 2],
        [52, 0, 2, 5],
        [51, 5, 2, 4],
        [53, 2, 7, 2],
        [53, 7, 7, 2],
        [58, 8, 2, 7],
        [57, 15, 2, 2],
        [54, 16, 4, 2],
        [51, 11, 5, 2],
      ])
        box(x + 7, y + 2, w, h, white);
      star(2, 4, 3, gold);
      star(72, 6, 4, sun);
      star(69, 17, 2, gold);
    },
    77,
    22
  );

  for (const m of ['codex', 'wink', 'doze']) {
    sprite(m, ({ box, ball, panel, line, dot }) => {
      line(9, 8, 6, 4, ink, 2);
      ball(6, 4, 2, ink);
      ball(6, 4, 1, red);
      dot(5, 3, sun);
      panel(5, 24, 23, 6, ink, 2);
      box(9, 23, 14, 3, ink);
      box(10, 23, 12, 3, brown);
      panel(2, 6, 28, 19, ink, 2);
      panel(3, 7, 26, 17, peach, 2);
      panel(3, 7, 25, 16, paper, 2);
      box(5, 7, 20, 1, white);
      box(3, 9, 1, 12, white);
      panel(5, 9, 21, 12, brown);
      panel(6, 10, 19, 11, dark);
      box(7, 11, 16, 1, '#174259');
      dot(7, 12, '#174259');
      for (const x of [10, 19]) {
        if (m === 'doze' || (m === 'wink' && x === 19)) box(x - 1, 15, 4, 1, mint);
        else {
          box(x, 13, 2, 4, mint);
          dot(x, 13, white);
        }
      }
      box(8, 17, 3, 1, '#ff857a');
      box(20, 17, 3, 1, '#ff857a');
      box(14, 18, 3, 1, mint);
      dot(13, 17, mint);
      dot(17, 17, mint);
      dot(26, 21, '#46b69e');
      panel(6, 26, 21, 3, peach);
      box(7, 26, 18, 2, white);
      for (let x = 9; x <= 23; x += 3) box(x, 26, 2, 1, brown);
      box(11, 28, 8, 1, rust);
      box(7, 22, 9, 1, white);
    });
  }
  sprite('map', ({ box, chain, line, ball, dot }) => {
    for (let x = 2; x <= 28; x++) {
      const y =
        x <= 10
          ? 8 - Math.floor((x - 2) * 0.5)
          : x <= 19
            ? 4 + Math.floor((x - 10) * 0.44)
            : 8 - Math.floor((x - 19) * 0.44);
      box(x, y, 1, 20, ink);
      if (x > 3 && x < 28) {
        box(x, y + 2, 1, 16, x < 11 ? paper : x < 20 ? '#eaaa65' : white);
        if (x === 10 || x === 19) box(x, y + 2, 1, 16, '#d68953');
        if (x <= 9 || x >= 21) box(x, y + 2, 1, 1, white);
        box(x, y + 17, 1, 1, peach);
      }
    }
    chain([5, 17, 7, 15, 9, 15, 10, 11], teal, 2);
    box(6, 13, 2, 3, '#92bc64');
    box(13, 19, 6, 2, cyan2);
    box(19, 18, 3, 2, teal);
    for (const [x, y] of [
      [6, 21],
      [8, 20],
      [10, 18],
      [12, 16],
      [15, 15],
      [18, 15],
      [21, 14],
    ])
      dot(x, y, brown);
    ball(22, 8, 5, brown);
    chain([18, 10, 22, 16, 26, 10], brown);
    for (let k = 0; k < 5; k++) box(18 + k, 9 + k, 9 - 2 * k, 2, red);
    ball(22, 8, 4, red);
    ball(22, 8, 2, white);
    dot(19, 6, white);
  });
  sprite('bag', ({ box, line, ball, panel, dot }) => {
    panel(10, 2, 12, 9, ink, 2);
    panel(12, 4, 8, 5, paper);
    box(14, 5, 4, 4, brown);
    panel(2, 14, 28, 14, ink, 2);
    panel(3, 16, 26, 10, rust, 2);
    panel(5, 6, 22, 24, ink, 3);
    panel(6, 7, 20, 21, brown, 2);
    panel(7, 8, 18, 18, '#b55b32', 2);
    panel(5, 6, 22, 12, brown, 2);
    panel(6, 7, 20, 10, '#e48337', 2);
    box(8, 7, 16, 2, peach);
    box(9, 7, 12, 1, paper);
    box(6, 10, 1, 5, gold);
    for (const x of [9, 20]) {
      box(x, 8, 3, 11, brown);
      box(x + 1, 8, 1, 7, rust);
      box(x - 1, 13, 5, 4, gold);
      box(x, 14, 3, 2, brown);
      dot(x - 1, 13, white);
    }
    panel(8, 19, 16, 9, brown);
    panel(9, 20, 14, 7, '#d37635');
    box(9, 20, 13, 2, peach);
    box(10, 22, 12, 1, brown);
    box(15, 21, 3, 3, gold);
    dot(15, 21, white);
    box(4, 17, 2, 2, peach);
    box(26, 17, 2, 2, peach);
    box(10, 26, 12, 1, rust);
  });
  sprite('book', ({ box, line, panel, star, chain, dot }) => {
    panel(4, 4, 24, 26, ink, 2);
    panel(5, 5, 22, 23, '#773b38', 2);
    panel(6, 20, 20, 7, white);
    box(7, 25, 17, 1, peach);
    box(9, 27, 15, 1, '#dfa363');
    panel(4, 2, 24, 22, ink, 2);
    panel(5, 3, 22, 20, rust, 2);
    panel(7, 3, 19, 19, '#ca533b');
    box(8, 4, 1, 18, brown);
    box(6, 5, 1, 15, peach);
    box(10, 3, 14, 1, '#f68e53');
    for (const y of [6, 18]) box(12, y, 11, 1, gold);
    for (const x of [11, 23]) box(x, 7, 1, 11, gold);
    star(17, 12, 5, sun);
    dot(17, 12, white);
    box(18, 23, 4, 7, teal);
    box(18, 23, 2, 6, mint);
    dot(20, 29, ink);
    for (const y of [6, 18]) box(5, y, 3, 1, gold);
  });
  sprite('camera', ({ box, line, ball, dot, panel }) => {
    box(5, 5, 6, 4, ink);
    box(6, 6, 4, 2, red);
    panel(12, 3, 11, 8, ink, 2);
    box(14, 5, 7, 4, paper);
    box(16, 6, 4, 2, deep);
    panel(1, 8, 30, 20, ink, 2);
    panel(2, 9, 28, 17, peach, 2);
    panel(3, 9, 26, 16, white, 1);
    box(2, 13, 28, 10, '#78433a');
    box(2, 14, 27, 8, '#b66442');
    box(4, 14, 2, 8, '#d78042');
    ball(17, 17, 9, ink);
    ball(17, 17, 8, peach);
    ball(17, 17, 7, white);
    ball(17, 17, 6, deep);
    ball(17, 17, 5, blue);
    ball(17, 17, 4, dark);
    dot(14, 14, cyan, 3);
    dot(15, 14, white, 2);
    box(18, 20, 2, 1, cyan2);
    box(20, 18, 1, 2, teal);
    box(4, 10, 4, 2, gold);
    box(25, 10, 3, 2, teal);
  });
  sprite('mail', ({ box, panel, line, ball, dot, chain }) => {
    panel(2, 6, 28, 21, ink, 2);
    panel(3, 7, 26, 18, peach);
    box(4, 8, 24, 16, paper);
    line(4, 23, 12, 16, rust);
    line(27, 23, 19, 16, rust);
    for (let k = 0; k <= 10; k++) box(4 + k, 8, 24 - k * 2, 1 + k, white);
    chain([3, 8, 14, 18, 17, 18, 28, 8], brown);
    box(4, 8, 24, 1, '#fffef2');
    ball(16, 18, 4, brown);
    ball(16, 18, 3, red);
    dot(15, 16, paper, 2);
  });
  for (const name of ['sun', 'dusk']) {
    sprite(name, ({ box, ball, star, dot, ctx }) => {
      if (name === 'dusk') {
        ball(14, 15, 11, '#ffb442');
        ball(14, 14, 10, sun);
        ctx.globalCompositeOperation = 'destination-out';
        ball(18, 10, 9, white);
        ctx.globalCompositeOperation = 'source-over';
        star(22, 9, 4, sun);
        star(28, 14, 2, gold);
        dot(12, 2, white);
      } else {
        star(15, 15, 14, gold);
        box(5, 5, 21, 21, gold);
        ctx.clearRect(9, 5, 12, 3);
        ctx.clearRect(5, 9, 3, 12);
        ctx.clearRect(9, 23, 12, 3);
        ctx.clearRect(23, 9, 3, 12);
        ball(15, 15, 10, '#ff913b');
        ball(15, 15, 8, sun);
      }
      ball(21, 21, 5, '#94a2e3');
      ball(16, 23, 4, '#94a2e3');
      ball(26, 23, 3, '#94a2e3');
      box(13, 23, 16, 3, '#94a2e3');
      ball(21, 20, 4, '#ffeacc');
      ball(16, 22, 3, white);
      ball(26, 23, 2, paper);
      box(14, 22, 12, 3, paper);
      box(18, 18, 5, 1, white);
    });
  }

  sprite('shell', ({ box, ball, line, chain, dot }) => {
    for (let i = 0; i < 2; i++) {
      const c = i === 0 ? ink : '#ff9584';
      for (let k = -3; k <= 3; k++) {
        const x = 16 + k * 4,
          y = 8 + Math.round(k * k * 0.8);
        ball(x, y, 4 - i, c);
        line(x - 3, y, 12, 23, c, 7 - i);
      }
    }
    for (let k = -3; k <= 3; k++) {
      const x = 16 + k * 4,
        y = 8 + Math.round(k * k * 0.8);
      ball(x, y, 2, '#ffcf9f');
      line(x - 1, y, 15, 25, '#ffcf9f', 2);
      dot(x - 1, y - 2, white, 2);
      line(x + 2, y + 2, 16, 25, '#d86369');
    }
    box(10, 24, 13, 4, brown);
    box(11, 24, 11, 3, peach);
    ball(16, 22, 4, '#bc6571');
    ball(16, 22, 3, white);
    dot(17, 23, '#81d5e7', 2);
  });
  const blossoms = ['#f87282', '#af86ff', '#ffb13d', '#75d1ff'];
  const highlights = ['#ffcbc2', '#f4bcff', '#ffeba3', '#f6fcff'];
  blossoms.forEach((col, i) => {
    sprite('flower' + i, ({ box, dot, ball, line, panel, star }) => {
      line(15, 13, 15, 29, ink, 3);
      box(16, 14, 1, 16, '#8ed963');
      for (let j = 0; j < 2; j++) {
        for (let k = 0; k < 7; k++) {
          const x = j ? 17 + k : 13 - k,
            y = 24 - k + j;
          box(x - 1, y - 1, 5, 5, ink);
        }
        for (let k = 0; k < 7; k++) {
          const x = j ? 17 + k : 13 - k,
            y = 24 - k + j;
          box(x, y, 3, 3, '#469d59');
          box(x, y, 2, 1, '#a5df65');
        }
      }
      for (const radius of [5, 4, 3]) {
        for (let k = 0; k < 6; k++) {
          const x = Math.round(16 + Math.sin((k * Math.PI) / 3) * 6),
            y = Math.round(11 - Math.cos((k * Math.PI) / 3) * 6);
          ball(x, y, radius, radius === 5 ? ink : radius === 4 ? col : highlights[i]);
          dot(x - 2, y - 2, white);
        }
      }
      ball(16, 11, 4, rust);
      ball(16, 11, 3, gold);
      dot(15, 9, sun, 2);
      dot(16, 10, white, 1);
    });
  });
  sprite('star', ({ star, ball, dot }) => {
    star(16, 16, 16, ink);
    star(16, 16, 14, '#fb852f');
    star(16, 16, 12, sun);
    star(16, 15, 8, white);
    star(6, 6, 4, '#ffdc67');
    star(25, 24, 4, paper);
    dot(25, 7, white, 2);
  });
  sprite('whale', ({ box, line, dot, ball, panel, star }) => {
    for (let k = 0; k < 2; k++) {
      const c = k ? blue : ink;
      ball(13, 16, 12 - k, c, 10 - k);
      box(19 + k, 12 + k, 10 - 2 * k, 10 - 2 * k, c);
      line(20, 16, 26, 10, c, 5 - 2 * k);
      line(26, 9, 22, 6, c, 4 - k);
      line(27, 9, 29, 4, c, 3 - k);
    }
    ball(12, 19, 9, white, 5);
    ball(12, 14, 10, blue, 6);
    line(3, 18, 7, 20, dark);
    dot(7, 14, ink, 3);
    dot(7, 14, white);
    dot(6, 17, '#ef898c', 2);
    line(16, 18, 21, 22, cyan2, 3);
    star(15, 11, 3, cyan);
    dot(10, 10, mint);
    dot(21, 14, white);
    box(7, 8, 5, 1, cyan2);
  });
  sprite('heart', ({ box }) => {
    [
      '..pp...pp..',
      '.pwwp.pffp.',
      'pwwffpffffp',
      'pwffffffffp',
      'pfffffffffp',
      '.pfffffffp.',
      '..pfffffp..',
      '...pfffp...',
      '....pfp....',
      '.....p.....',
    ].forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (c !== '.') box(5 + x * 2, 6 + y * 2, 2, 2, { p: '#8c343e', w: '#ffe1b7', f: '#ff6470' }[c]);
      })
    );
  });
})();

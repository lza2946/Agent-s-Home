(() => {
  'use strict';
  const E = window.Echo,
    { village: V, state: s, btn, icon, actions } = E;
  const { sin, cos, round } = Math;
  const W = 960,
    H = 426;
  const skyColors = [
    ['#137cd3', '#76d7f5', '#fff8c0'],
    ['#132351', '#63599f', '#f18b83', '#ffd290'],
  ];
  const waterColors = [
    ['#0d84b1', '#38c8ca', '#086491'],
    ['#4c5482', '#164366', '#092646'],
  ];
  function gradient(g, y, h, colors) {
    const a = g.createLinearGradient(0, y, 0, y + h);
    colors.forEach((color, i) => a.addColorStop(i / (colors.length - 1), color));
    g.fillStyle = a;
    g.fillRect(0, y, W, h);
  }
  function sky(g, t, isDay) {
    const kind = isDay ? 0 : 1;
    gradient(g, 0, 225, skyColors[kind]);
    const c = isDay ? '#fff8cf' : '#ffbd9a';
    V.glow(g, 705, 134, 106, c, 0.58);
    V.stage(g, 705, 134, 2, ({ oval: o }) => o(0, 0, 17, 17, isDay ? '#ffffe4' : '#fff3b0'));
    if (!isDay)
      for (let i = 0; i < 68; i++) {
        g.fillStyle = i % 4 ? '#fffed787' : '#ffe3af';
        const px = (i * 91) % 958,
          py = (i * i * 83) % 115;
        g.fillRect(px, py, 2, 2);
        if (i % 14 === 3) V.sparkle(g, px, py, 1.3, t + i);
      }
    for (let i = 0; i < 10; i++) {
      const x = ((((i * 371 + 90 - t * 2) % 1420) + 1420) % 1420) - 160,
        y = 49 + ((i * 87) % 139);
      V.stage(g, x, y, 3, ({ oval: o, rect: r }) => {
        const light = isDay ? '#fffadf' : '#ffc48e',
          shade = isDay ? '#cbefff' : '#b46c93';
        o(0, 0, 25, 3, light);
        o(3, -3, 14, 5, light);
        o(5, -5, 8, 6, light);
        o(-6, -6, 9, 3, light);
        o(-4, -3, 18, 3, shade);
        o(4, -6, 7, 3, shade);
        o(0, 0, 21, 3, shade);
        r(-34, 2, 53, 1, light);
        r(29, -1, 10, 1, light);
      });
    }
    for (let layer = 0; layer < 2; layer++) {
      for (let x = 0; x < W; x += 4) {
        const a = x / 95 + layer * 2 + t * 0.006;
        const h = round((1.25 + sin(a * 2.4) + 0.27 * sin(a * 5) + 0.12 * cos(a * 16)) * (22 - layer * 8));
        g.fillStyle = layer ? '#28486d' : '#796e99';
        if (isDay) g.fillStyle = layer ? '#378098' : '#65a5c4';
        g.fillRect(x, 225 - h, 4, h);
      }
    }
    gradient(g, 225, 201, waterColors[kind]);
    for (let i = 0; i < 330; i++) {
      const depth = ((i * i * 67 + i * 23) % 201) / 201;
      const x = ((((i * 113 - t * (9 + depth * 43)) % 1020) + 1020) % 1020) - 28;
      const y = 225 + depth * 202 + sin(t * 2 + i) * 2;
      g.fillStyle = i % 4 ? (isDay ? '#8bffef63' : '#82b8d64f') : '#15396a55';
      g.fillRect(round(x), round(y), 4 + round((i % 21) * (depth + 0.2)), depth < 0.6 ? 2 : 3);
    }
    for (let i = 0; i < 66; i++) {
      const x = 716 + sin(i * 79 + t * 1.4) * (i + 8);
      g.fillStyle = i % 2 ? '#ffd27571' : '#ffefa4ad';
      g.fillRect(round(x), 226 + i * 3, round(7 + 6 * cos(i * 3 + t * 2)), 2);
    }
  }
  function shore(g, x, left, isDay, t) {
    const y = 220;
    V.stage(g, x, y, 2.6, ({ rect: r, box: b, oval: o }) => {
      o(0, 1, 94, 8, isDay ? '#82ebe7' : '#676da1');
      o(0, -1, 88, 7, '#202944');
      o(-6, -6, 69, 11, '#233f55');
      o(-2, -12, 45, 14, isDay ? '#247769' : '#365162');
      for (let i = 0; i < 26; i++) {
        const a = -72 + i * 6,
          h = round((72 - Math.abs(a)) * 0.28 + 3);
        o(
          a,
          -h,
          5 + (i % 4),
          6 + (i % 3),
          isDay ? (i % 2 ? '#206853' : '#44895b') : i % 2 ? '#233b57' : '#2f4a5b',
        );
      }
      const cottages = left ? [-26, 15] : [-51, -31, -9, 14, 32, 51];
      cottages.forEach((u, j) => {
        const h = left ? 16 : 13 + ((j * 8) % 15);
        b(u - 9, -h - 11, 18, h, isDay ? 'l' : 'a');
        for (let z = 0; z < 9; z++) {
          r(u - z - 2, -h - 19 + z, 4 + 2 * z, 1, 'b');
          r(u - z - 1, -h - 19 + z, 1 + 2 * z, 1, 'r');
        }
        for (let j = 0; j < 3; j++) {
          r(u - 7 + j * 5, -h - 8, 3, 5, 'k');
          r(u - 7 + j * 5, -h - 8, 2, 4, isDay ? 'g' : 'y');
        }
        r(u - 2, -18, 4, 7, 'k');
        r(u - 1, -17, 3, 6, isDay ? 'b' : 'o');
      });
      if (left) {
        b(23, -58, 10, 49, 'w');
        r(29, -56, 3, 42, 'l');
        r(23, -33, 10, 8, 'r');
        b(21, -66, 14, 11, 'b');
        r(24, -64, 8, 6, 'y');
        r(27, -65, 2, 8, 'w');
        for (let i = 0; i < 7; i++) r(27 - i, -73 + i, 2 + i * 2, 1, 'R');
        r(28, -78, 1, 5, 'k');
      }
      for (let i = 0; i < 16; i++)
        r(-69 + i * 8, 2 + (i % 3) * 3, 4 + (i % 4), 1, isDay ? '#bde8de' : '#ffc78a7f');
    });
    if (left) V.glow(g, x + 73, y - 160, 49, '#ffe27c', 0.6 + 0.35 * sin(t * 2));
    if (!isDay) for (let i = 0; i < 9; i++) V.glow(g, x - 145 + i * 36, 171, 29, '#ffac5f', 0.22);
  }
  function passing(g, t, wave) {
    const x = 686 + 68 * cos(0.31 * t),
      y = 280 + 4 * sin(t * 2.3);
    V.stage(g, x, y, 3.5, ({ rect: r, oval: o, box: b }) => {
      o(0, 2, 36, 2, '#9bdbee90');
      o(0, 4, 23, 2, '#172a4a88');
      r(-8, -54, 1, 50, 'b');
      for (let i = 0; i < 37; i++) {
        const w = round(i * 0.72);
        r(-5, -50 + i, w, 1, i < 34 ? 'w' : 's');
        r(-10 - round(w * 0.8), -50 + i, round(w * 0.8), 1, 'l');
      }
      r(-4, -19, 20, 2, 'o');
      r(-29, -19, 18, 2, 'h');
      r(-8, -55, 11, 5, 'o');
      r(-7, -55, 10, 3, 'Y');
      for (const a of [-19, 3, 19]) {
        b(a - 3, -13, 7, 9, a === 3 ? 'g' : 'r');
        o(a, -15, 3, 3, 'l');
        r(a - 3, -18, 6, 1, 'k');
        r(a - 2, -19, 4, 1, 'B');
        if (wave) {
          const k = round(sin(t * 9 + a) * 2);
          r(a + 2, -14, 4, 2, 'l');
          r(a + 4, -18 + k, 2, 5 - k, 'l');
          r(a + 4, -20 + k, 6, 4, 'w');
          r(a + 6, -19 + k, 5, 2, 'U');
        }
      }
      for (let j = 0; j < 9; j++) {
        const w = round(32 - j * 1.65);
        r(-w, j - 9, 2 * w, 1, ['k', 'o', 'b', 'w', 'l', 't', 'g', 'j', 'k'][j]);
      }
      for (let a = -14; a <= 17; a += 10) {
        o(a, -5, 2, 2, 'k');
        r(a - 1, -6, 2, 2, 'u');
      }
    });
    if (wave) g.drawImage(E.pic('heart'), x + 77, y - 123 + round(7 * sin(t * 4)), 40, 40);
  }
  function deck(g, t, friend, wave, isDay) {
    const x = 311,
      y = 389 + 6 * sin(t * 2.3);
    V.stage(g, x, y, 4, ({ rect: r, box: b, oval: o }) => {
      o(0, 1, 69, 5, '#7ce5df81');
      o(0, 5, 56, 3, '#112e4f88');
      for (let i = 0; i < 3; i++) r(-81 - i * 9, 1 + i * 3, 24 + round(9 * cos(t * 4 + i)), 1, '#c3fff1');
      b(-54, -23, 108, 14, 'b');
      r(-53, -21, 106, 2, 'o');
      for (let a = -46; a <= 46; a += 23) {
        b(a, -26, 3, 11, 'c');
        r(a + 1, -25, 1, 8, 'o');
      }
      for (const a of [-48, 43]) {
        b(a, -62, 4, 48, 'b');
        r(a + 1, -61, 1, 45, 'o');
      }
      for (let i = 0; i < 10; i++) {
        r(-43 - i, -73 + i, 86 + i * 2, 1, 'b');
        for (let j = 0; j < 10; j++) {
          const a = round(((84 + i * 2) / 10) * j),
            w = round(((84 + i * 2) / 10) * (j + 1)) - a;
          r(-42 - i + a, -73 + i, w, 1, j % 2 ? (i < 7 ? 'T' : 'l') : i < 7 ? 'g' : 'j');
        }
      }
      b(-54, -64, 108, 3, 'c');
      for (let i = 0; i < 10; i++) {
        b(-53 + i * 10, -63, 10, 5, i % 2 ? 'l' : 'g');
        r(-52 + i * 10, -62, 8, 2, i % 2 ? 'w' : 't');
      }
      b(-4, -82, 2, 9, 'b');
      r(-2, -82, 17, 7, 'r');
      r(-2, -82, 15, 4, 'R');
      r(2, -81, 4, 3, 'Y');
    });
    for (const off of [-157, 147]) V.lantern(g, x + off, y - 202, 4.2, t, !isDay);
    g.drawImage(E.pic(t % 4.1 < 0.2 ? 'cat1' : 'cat0'), x - 155, y - 214, 168, 168);
    V.actor(g, friend, x + 64, y - 58, 5.95, t, { wave, noShadow: true });
    V.stage(g, x, y, 4, ({ rect: r, oval: o, box: b }) => {
      for (let j = 0; j < 18; j++) {
        const w = 64 - round(1.09 * j);
        r(-w, j - 18, w * 2, 1, 'k');
        if (j > 0 && j < 17)
          r(
            -w + 2,
            j - 18,
            w * 2 - 4,
            1,
            j === 1 ? 'o' : j < 5 ? 'c' : j < 8 ? 'w' : j < 10 ? 'l' : j < 12 ? 'r' : j < 15 ? 'g' : 'j',
          );
      }
      for (const a of [-43, -15, 15, 43]) {
        o(a, -10, 5, 5, 'k');
        o(a, -10, 4, 4, 'o');
        o(a, -10, 3, 3, 'j');
        r(a - 2, -12, 2, 2, 'U');
      }
      for (const a of [-31, 31]) {
        r(a, -18, 1, 9, 'b');
        o(a, -9, 6, 6, 'K');
        o(a, -9, 5, 5, 'n');
        o(a, -9, 3, 3, 'c');
        r(a - 3, -13, 4, 1, 'u');
      }
      for (let i = 0; i < 6; i++) r(47 + i * 2, -1 - i, 5, 1, i % 2 ? 'w' : 'U');
    });
  }

  const crossingLines = {
    'aki-l': '看，那艘船在晒床单。咱们朝他们挥挥手吧。',
    grok: '白帆号的信我送过。那三个孩子一眼就能认出我的斗篷。',
    brine: '我把帽子摘下来挥一挥。他们总说远看像一大朵花。',
    codex: '瞧那边！他们在用床单打旗语。要不要回个招呼？',
    mori: '从岛上吹来的风里有股薄荷味。那艘船也闻到了吧？',
    lumen: '你挥手，我把灯举高一点。这样白帆号就能看清咱们啦。',
    nagi: '这艘叫白帆号，跟咱们顺一段路。看，甲板上有人。',
    quill: '最大的那面白帆，像不像一封还没写完的信？',
    gemini: '那边有人冲我们眨眼。要不咱们也亮一下？',
  };
  let deckScene;
  function view(t) {
    const { g, friend, wave, to } = deckScene,
      day = E.day();
    g.save();
    if (to === 'cove') {
      g.translate(W, 0);
      g.scale(-1, 1);
    }
    g.imageSmoothingEnabled = false;
    sky(g, t, day);
    const dx = sin(t * 0.14) * 24;
    shore(g, 33 - dx, true, day, t);
    shore(g, 904 + dx, false, day, t);
    for (let i = 0; i < 4; i++) {
      const x = 398 + i * 41 + cos(t * 0.3) * 52,
        y = 61 + sin(i * 4 + t) * 12 + i * 8;
      V.stage(g, x, y, 2.5, ({ rect: r }) => {
        const k = sin(t * 4 + i);
        for (let z = -6; z <= 6; z++) r(z, -Math.abs(z) * k * 0.6, 1, 1, '#fff2d3');
      });
    }
    passing(g, t, wave);
    deck(g, t, friend, wave, day);
    g.restore();
  }
  function crossing(to) {
    if (!((s.scene === 'cove' && to === 'port') || (s.scene === 'port' && to === 'cove'))) return;
    const friend = s.neighborhood.friend || V.here(s)[0].id;
    const destination = E.places[to].name;
    E.open(
      '绿篷渡船',
      `<div class="v-table-head"><strong>绿篷渡船</strong><span>${E.here()}　→　${destination}</span></div>
    <canvas class="v-ferry" width="${W}" height="${H}" role="img" aria-label="${V.names[friend]} 和逗号陪你过海，旁边有一艘白帆船。"></canvas>
    <div class="v-table-bottom"><div class="v-dialogue" id="onDeck" aria-live="polite"><b>${V.names[friend]}</b>${crossingLines[friend]}</div>` +
        actions(
          btn('waveBack', icon('breeze', 17) + '向白帆号挥手', 'chip'),
          btn('go:' + to, '靠岸 · ' + destination, 'pill'),
        ) +
        '</div>',
      { cls: 'v-crossing', noHead: true },
    );
    const scene = (deckScene = {
      to,
      friend,
      wave: false,
      g: E.dialog.querySelector('.v-ferry').getContext('2d'),
    });
    let raf = 0,
      last = -100;
    function tick(ts) {
      if (scene !== deckScene) return;
      if (ts - last >= 55 && !document.hidden) {
        view(s.quiet ? 2.2 : ts / 1000);
        last = ts;
      }
      if (!s.quiet) raf = requestAnimationFrame(tick);
    }
    E.beforeClose(() => {
      deckScene = null;
      cancelAnimationFrame(raf);
    });
    tick(performance.now());
  }
  function waveBack(_, el) {
    if (!deckScene || deckScene.wave) return;
    const seen = s.neighborhood.waved;
    deckScene.wave = true;
    s.neighborhood.waved = true;
    E.save();
    E.render();
    view(s.quiet ? 2.2 : performance.now() / 1000);
    E.$('onDeck').innerHTML =
      '<b>白帆号</b>' +
      (seen
        ? '「又是你们！回头见！」甲板上三个小家伙一起朝你挥起了床单。'
        : '甲板上的孩子们挥起了床单。一只海鸥衔着他们的回信，正往前院的红信箱飞。');
    if (el) {
      el.disabled = true;
      el.textContent = '他们看见啦';
    }
  }
  E.on({ crossing, waveBack });
})();

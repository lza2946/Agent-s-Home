(() => {
  'use strict';
  const E = window.Echo,
    { rail: R, state: s, btn, icon, $, pixel } = E;
  const game = () => s.railway;
  // Short, non-pitched sounds from filtered air. No audio on a quiet island.
  let audio, noise;
  function sound(steam = false) {
    if (!s.sound || !s.fx || document.hidden || !window.AudioContext) return;
    try {
      if (!audio) {
        audio = new AudioContext();
        noise = audio.createBuffer(1, Math.round(audio.sampleRate * 0.42), audio.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
      }
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const now = audio.currentTime;
      const src = audio.createBufferSource(),
        filter = audio.createBiquadFilter(),
        gain = audio.createGain();
      src.buffer = noise;
      filter.type = 'bandpass';
      filter.frequency.value = steam ? 1600 : 850;
      filter.Q.value = steam ? 0.65 : 3;
      const length = steam ? 0.38 : 0.065;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(
        ((steam ? 0.12 : 0.46) * s.fx) / 100,
        now + (steam ? 0.035 : 0.002),
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
      src.connect(filter).connect(gain).connect(audio.destination);
      src.start(now);
      src.stop(now + length);
    } catch {
      // The visual signals are sufficient when Web Audio is unavailable.
    }
  }
  const number = (i) => String(i + 1).padStart(2, '0');
  const hasStar = (i) => game().tickets[i]?.path.includes(R.lines[i].star);
  const lineName = (i) => number(i) + '　' + R.lines[i].name;
  const miniTrain =
    '<svg width="23" height="19" viewBox="0 0 23 19" aria-hidden="true" fill="currentColor">' +
    '<path d="M1 2h10v2h-1v4h5V5h-1V3h5v2h-1v3h2v4h2v2H1v-2h1V4H1zM4 5v4h4V5z" fill-rule="evenodd"/>' +
    '<circle cx="5" cy="16" r="2"/><circle cx="11" cy="16" r="2"/><circle cx="18" cy="16" r="2"/></svg>';
  // The chart records each completed stretch, even if a player later rebuilds the line.
  R.mapLink = () => {
    const segments = [
      'M201 283 Q114 256 138 201',
      'Q159 155 220 185',
      'Q273 203 295 261',
      'Q316 310 358 270',
      'Q403 224 433 218',
    ];
    const n = game().cleared;
    return (
      (n
        ? '<svg class="rail-trace" viewBox="0 0 1000 563" aria-hidden="true"><path d="' +
          segments.slice(0, n).join(' ') +
          '"/></svg>'
        : '') +
      btn(
        'rail',
        '<span class="map-pin">' + miniTrain + '松针小铁道</span>',
        'map-target rail-pin',
        'style="--x:14%;--y:28%"',
      )
    );
  };
  // The miniature in the real front garden shares the timetable with the album.
  R.garden = (g, t, cleared, night) => {
    g.save();
    g.translate(1118, 790);
    g.scale(1.75, 1.75);
    const { rect: r, oval: o } = R.brush(g);
    o(0, 2, 31, 6, '#19243980');
    R.station(g, 0, 0, night);
    if (cleared) {
      const left = -77,
        right = 69 + cleared * 16;
      for (let i = left; i < right; i += 5) {
        r(i, 7, 4, 8, '#482637');
        r(i, 8, 3, 6, '#d18c4a');
      }
      for (const v of [8, 13]) {
        r(left, v, right - left, 2, '#27203c');
        r(left, v, right - left, 1, '#ffda86');
      }
      const f = (t / 9 + 0.8) % 1;
      const u = left + 17 + (right - left - 34) * (0.5 - 0.5 * Math.cos(f * 2 * Math.PI));
      R.engine(g, { u, v: 10, angle: f < 0.5 ? 0 : Math.PI }, false, 0, night);
      for (let j = 0; j < 4; j++) {
        const q = (t * 0.44 + j / 4) % 1;
        g.globalAlpha = 0.65 * (1 - q);
        const d = Math.round(1 + q * 3);
        o(u + (f < 0.5 ? 1 : -1) * (8 - q * 18), 2 - 20 * q, d, d, '#fff2c6');
      }
      g.globalAlpha = 1;
      for (let i = 0; i < cleared * 3; i++) {
        const x = 33 + 7 * i,
          y = 17 + Math.round(2 * Math.sin(i * 13));
        r(x, y, 1, 4, '#3c7e3f');
        o(x, y, 2, 2, ['#fff0b6', '#f78296', '#ed9744'][i % 3]);
        r(x, y, 1, 1, '#fcab28');
      }
      if (cleared === R.lines.length) {
        r(25, -22, 2, 27, '#372237');
        r(22, -23, 8, 8, '#38283c');
        r(23, -22, 6, 6, '#ffba3d');
        r(24, -21, 4, 4, '#fff8ab');
        if (night) {
          const glow = g.createRadialGradient(26, -19, 1, 26, -19, 24);
          glow.addColorStop(0, '#ffe280bf');
          glow.addColorStop(1, '#ffaf3000');
          r(2, -43, 48, 48, glow);
        }
      }
    }
    g.restore();
  };

  const control = (id, label, img, cls = '') =>
    '<button type="button" class="rail-key ' +
    cls +
    '" id="rail-' +
    id +
    '">' +
    (img ? icon(img, 17) : '') +
    label +
    '</button>';
  function play(which) {
    const data = game();
    const custom = which === 'studio';
    const k = which === '' ? data.active : Number(which);
    if (!custom && (!R.lines[k] || k > data.cleared)) return;
    const line = custom ? R.decode(data.studio?.code) : R.lines[k];
    if (!line) return;
    if (!custom) data.active = k;
    E.save();
    const path = custom ? data.studio.path : data.tracks[k];
    E.open(
      '松针小铁道 · ' + line.name,
      '<header class="rail-head">' +
        btn(
          custom ? 'railStudio' : 'railBook',
          miniTrain + '<span>' + (custom ? '造景室' : '车票夹') + '</span>',
          'rail-book',
        ) +
        '<div class="rail-title"><small>松针小铁道　/　' +
        (custom ? '试车' : number(k) + ' · 05') +
        '</small><b>' +
        line.name +
        '</b></div>' +
        '<div class="rail-tally"><span id="rail-stock"></span><span id="rail-load"></span><span id="rail-star"></span></div></header>' +
        '<div class="rail-field"><canvas id="rail-land" width="' +
        R.W +
        '" height="' +
        R.H +
        '" role="img" aria-label="从左侧小火车沿格子铺轨，收齐包裹，到达右侧旗子。"></canvas>' +
        '<div id="rail-grid" role="group" aria-label="上下左右铺轨，退格撤回，按回车发车"></div></div>' +
        '<div class="rail-desk"><div class="rail-guide">' +
        pixel('cat0') +
        '<div><b id="rail-note" aria-live="polite"></b><p id="rail-extra"></p></div></div>' +
        '<div class="rail-keys">' +
        control('undo', '撤回', 'back') +
        control('clear', '重铺', 'replay') +
        control('hint', '提示', 'help') +
        control('go', '发车', '', 'rail-go') +
        '</div></div>',
      { noHead: true, cls: 'rail-view' },
    );
    const g = $('rail-land').getContext('2d');
    const grid = $('rail-grid'),
      help = $('rail-note'),
      extra = $('rail-extra'),
      go = $('rail-go');
    const render = R.landscape(line);
    const state = { path, driving: false, hint: -1, options: [], ready: false, pos: 68 };
    let route,
      raf,
      previous = 0,
      trip = 0,
      arrived = false,
      drag = null,
      selected = path.at(-1),
      seekStar = false;
    const nodes = Array.from(line.cells, (ch, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.tabIndex = i === selected ? 0 : -1;
      b.addEventListener('click', (ev) => {
        if (!ev.detail) move(i);
      });
      grid.append(b);
      return b;
    });
    function draw(t) {
      R.draw(g, render, route, line, state, s.quiet ? 1.7 : t);
    }
    function tick(t) {
      if (t - previous >= 33) {
        previous = t;
        if (state.driving && !arrived) {
          const seconds = (t - trip) / 1000;
          const span = route.positions.length - 37 - 68;
          const time = span / 230 + 0.55;
          const f = Math.min(1, Math.max(0, seconds / time));
          // Ease into and out of the station, cruise through the intervening bends.
          const a = 0.14;
          const progress =
            (f < a ? (f * f) / (2 * a) : f > 1 - a ? 1 - a - ((1 - f) * (1 - f)) / (2 * a) : f - a / 2) /
            (1 - a);
          const prev = state.pos;
          state.pos = 68 + span * progress;
          if (Math.floor(prev / 84) !== Math.floor(state.pos / 84)) sound();
          if (f === 1) finish();
        }
        draw(t / 1000);
      }
      if (!s.quiet) raf = requestAnimationFrame(tick);
    }
    function message(head, body = '') {
      help.textContent = head;
      extra.textContent = body;
    }
    function update() {
      const tip = path.at(-1);
      const left = line.limit + 1 - path.length;
      const count = line.parcels.filter((i) => path.includes(i)).length;
      const star = path.includes(line.star);
      state.options = line.links[tip].filter((i) => R.canAdd(line, path, i));
      state.ready = R.ready(line, path);
      state.hint = -1;
      route = R.curve(path, line);
      $('rail-stock').textContent = '轨道余 ' + left;
      $('rail-load').textContent = '包裹 ' + count + '/' + line.parcels.length;
      $('rail-star').textContent = star ? '★' : '☆';
      $('rail-star').title = star ? '途经星星' : '可选挑战，绕路收集星星';
      $('rail-undo').disabled = $('rail-clear').disabled = path.length === 1;
      $('rail-hint').lastChild.textContent = state.ready && !star ? '摘星提示' : '提示';
      go.disabled = !state.ready;
      go.textContent = '发车';
      const labels = {
        '#': '树木',
        '^': '山石',
        '~': '水面',
        P: '包裹',
        S: '出发',
        E: '终点',
        '*': '星星',
        '-': '横桥',
        '|': '竖桥',
        '.': '草地',
      };
      nodes.forEach((b, i) => {
        const [u, v] = [R.x(i) + 1, R.y(i) + 1];
        b.setAttribute(
          'aria-label',
          v +
            ' 行 ' +
            u +
            ' 列，' +
            labels[line.cells[i]] +
            (i === tip
              ? '，轨道末端'
              : path.includes(i)
                ? '，已铺轨'
                : state.options.includes(i)
                  ? '，可铺轨'
                  : ''),
        );
      });
      if (state.ready)
        message(
          '绿旗升起来了，可以发车！',
          star ? '这班车会带回一颗星星。' : '星星是额外挑战，可以下次再摘。',
        );
      else if (tip === line.end) message('还有包裹没捎上。', '点旧轨道退回去，经过每个包裹后再到终点。');
      else if (!left) message('轨道用完啦。', '点旧轨道退回，或看提示找一条短路。');
      else if (!state.options.length) message('这边走不通。', '点旧轨道退到转弯处，再换个方向。');
      else if (path.length === 1)
        message(
          k === 0 ? '从亮格出发，经过包裹，铺到红旗。' : line.letter,
          k === 0
            ? '点击或拖动铺轨，点旧轨退回。星星可以下次再摘。'
            : '沿相邻格铺轨，木桥只能直行。星星可以下次再摘。',
        );
      else
        message(
          count === line.parcels.length
            ? '包裹齐了，把轨道接到红旗。'
            : '路上还有 ' + (line.parcels.length - count) + ' 个包裹。',
          '上下左右接着铺。点旧轨道可以退回那一格。',
        );
      draw(performance.now() / 1000);
      E.save();
    }
    function select(i) {
      nodes[selected].tabIndex = -1;
      selected = i;
      nodes[i].tabIndex = 0;
    }
    function move(i) {
      if (i < 0 || state.driving || path.at(-1) === i) return;
      const earlier = path.indexOf(i);
      if (earlier !== -1) path.length = earlier + 1;
      else {
        const tip = path.at(-1);
        const dx = R.x(i) - R.x(tip),
          dy = R.y(i) - R.y(tip);
        const n = Math.abs(dx) + Math.abs(dy);
        const step = Math.sign(dx) + Math.sign(dy) * R.width;
        const added = path.slice();
        if (!dx || !dy)
          for (let j = 1; j <= n; j++) {
            const index = tip + j * step;
            if (!R.canAdd(line, added, index)) break;
            added.push(index);
          }
        if (added.at(-1) !== i) {
          if (drag === null && state.options.length)
            message('从轨道末端的亮格开始。', '沿直线铺轨，不穿过山石、树木和水面。');
          return;
        }
        path.push(...added.slice(path.length));
      }
      select(i);
      sound();
      update();
    }
    function cell(ev) {
      const rect = $('rail-land').getBoundingClientRect();
      return R.tile(
        ((ev.clientX - rect.left) * R.W) / rect.width,
        ((ev.clientY - rect.top) * R.H) / rect.height,
      );
    }
    grid.onpointerdown = (ev) => {
      if (!ev.isPrimary || ev.button !== 0 || state.driving) return;
      const i = cell(ev);
      if (i < 0) return;
      ev.preventDefault();
      grid.setPointerCapture(ev.pointerId);
      move(i);
      drag = ev.pointerId;
    };
    grid.onpointermove = (ev) => {
      if (drag === ev.pointerId) move(cell(ev));
    };
    grid.onlostpointercapture = () => {
      drag = null;
    };
    function undo() {
      if (!state.driving && path.length > 1) move(path.at(-2));
    }
    $('rail-undo').onclick = undo;
    $('rail-clear').onclick = () => {
      seekStar = false;
      move(line.start);
    };
    $('rail-hint').onclick = () => {
      if (state.driving) return;
      if (state.ready) {
        if (path.includes(line.star)) message('已经是满星路线了。', '按发车看小火车出发。');
        else {
          seekStar = true;
          hint(true);
        }
      } else hint(seekStar);
    };
    function hint(star) {
      for (let n = path.length; n > 0; n--) {
        const route = R.solve(line, path.slice(0, n), star);
        if (!route) continue;
        const back = n !== path.length;
        const index = back ? path[n - 1] : route[n];
        if (index === undefined) return;
        state.hint = index;
        const diff = index - path.at(-1);
        message(
          (star ? '摘星 · ' : '') +
            (back
              ? '先退回到第 ' + (R.y(index) + 1) + ' 行第 ' + (R.x(index) + 1) + ' 列。'
              : '下一段向' + { 1: '右', '-1': '左', 7: '下', '-7': '上' }[diff] + '铺一格。'),
          back ? '点这格旧轨道，或撤回 ' + (path.length - n) + ' 段。' : '想自己试试的话，随时可以换条路。',
        );
        draw(performance.now() / 1000);
        return;
      }
    }
    function drive() {
      if (arrived) {
        if (custom) E.run('railStudio');
        else if (k === R.lines.length - 1) book();
        else play(k + 1);
        return;
      }
      if (state.driving) {
        finish();
        return;
      }
      if (!state.ready) return;
      state.driving = true;
      trip = performance.now();
      sound(true);
      grid.inert = true;
      for (const id of ['undo', 'clear', 'hint']) $('rail-' + id).disabled = true;
      message(line.from + ' → ' + line.name, '包裹正在装车。');
      go.textContent = '直接到站';
      if (s.quiet) finish();
    }
    function finish() {
      if (arrived) return;
      arrived = true;
      state.pos = route.positions.length - 37;
      const first = !custom && data.cleared === k;
      if (!custom) {
        if (first) data.cleared++;
        if (!hasStar(k) || path.includes(line.star)) data.tickets[k] = { path: [...path], at: Date.now() };
        data.active = Math.min(R.lines.length - 1, k + 1);
        E.save();
        E.render();
      }
      draw(performance.now() / 1000);
      message((path.includes(line.star) ? '★ ' : '') + line.name + ' · 已到站', line.arrival);
      const keys = go.parentElement;
      keys.querySelectorAll('button:not(.rail-go)').forEach((b) => b.remove());
      keys.insertAdjacentHTML(
        'afterbegin',
        custom
          ? btn('rail:studio', '再铺一次', 'rail-key') + btn('railBook', '车票夹', 'rail-key')
          : btn('rail:' + k, '再铺一次', 'rail-key') +
              btn('railTicket:' + k, '看车票', 'rail-key') +
              btn('go:garden', '看前院', 'rail-key'),
      );
      go.textContent = custom ? '回造景室' : k === R.lines.length - 1 ? '看车票夹' : '下一站';
      if (first) E.pulse(0.5, 0.4, 'star');
    }
    go.onclick = drive;
    function keys(ev) {
      if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.isComposing || state.driving) return;
      const dir = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[ev.key];
      if (dir) {
        const tip = path.at(-1);
        move(R.at(R.x(tip) + dir[0], R.y(tip) + dir[1]));
      } else if (ev.key === 'Backspace') undo();
      else if (ev.key === 'Enter' && (grid.contains(ev.target) || ev.target === E.dialog) && state.ready) {
        ev.preventDefault();
        drive();
        return;
      } else return;
      ev.preventDefault();
      nodes[selected].focus({ preventScroll: true });
    }
    E.dialog.addEventListener('keydown', keys);
    E.beforeClose(() => {
      E.dialog.removeEventListener('keydown', keys);
      cancelAnimationFrame(raf);
    });
    update();
    if (!s.quiet) raf = requestAnimationFrame(tick);
  }
  function book() {
    const { cleared, active } = game();
    E.open(
      '松针小铁道',
      '<p class="leadtext">从前院的篱笆口发车。沿途收齐包裹，再把车开进终点站。每通一段，院里的铁道也会长一点。</p>' +
        '<div class="group">' +
        R.lines
          .map((line, k) =>
            k > cleared
              ? '<div class="rail-lock">' + icon('lock', 17) + lineName(k) + '</div>'
              : E.row(
                  'rail:' + k,
                  lineName(k),
                  k < cleared ? (hasStar(k) ? '已通车 · 摘到星星' : '已通车 · 可再去摘星') : line.letter,
                  hasStar(k) ? 'star' : k < cleared ? 'mail' : 'cat0',
                ),
          )
          .join('') +
        E.row('railStudio', '造景室', '画一条自己的线路，或读入朋友的图纸。', 'map') +
        '</div>' +
        '<p class="small">点击或拖动铺轨，点旧轨道退回。也可用方向键铺轨、退格键撤回、回车发车。</p>' +
        E.actions(
          btn('map', '航海图', 'link'),
          cleared ? btn('railTicket', '看车票', 'chip') : '',
          btn('rail:' + active, '去铺轨', 'pill'),
        ),
      {
        sub:
          '车票夹　 /　 已通车 ' +
          cleared +
          ' 段　·　' +
          R.lines.filter((_, i) => hasStar(i)).length +
          ' 颗星',
        cls: 'rail-album',
      },
    );
  }
  function ticket(which) {
    const k = which === '' ? game().cleared - 1 : Number(which);
    const record = game().tickets[k];
    if (!record) return;
    const line = R.lines[k],
      star = hasStar(k);
    const title = '松针小铁道 · ' + line.name;
    const tabs = game()
      .tickets.map((_, i) =>
        btn(
          'railTicket:' + i,
          number(i),
          'chip',
          'aria-label="' + R.lines[i].name + '车票" aria-pressed="' + (k === i) + '"',
        ),
      )
      .join('');
    E.open(
      title,
      '<div class="rail-tabs">' +
        tabs +
        '</div><canvas width="1456" height="714" id="rail-pass" role="img" aria-label="' +
        line.from +
        '至' +
        line.name +
        '，' +
        (record.path.length - 1) +
        ' 段轨道' +
        (star ? '，已摘星' : '') +
        '"></canvas>' +
        '<p>' +
        line.arrival +
        '</p>' +
        E.actions(
          btn('go:garden', '看前院', 'link'),
          btn('rail:' + k, '再铺一次', 'chip'),
          btn('railPrint', icon('down', 16) + '保存车票', 'pill'),
        ),
      { back: 'railBook', sub: '通车纪念　 /　 ' + number(k), cls: 'rail-souvenir' },
    );
    const card = $('rail-pass'),
      g = card.getContext('2d');
    const paper = '#fff1c8',
      ink = '#203834',
      rust = '#b34429';
    const tone = ['#235d53', '#1a5268', '#863a28', '#355378', '#2c365f'][k];
    const { rect: r, oval: o } = R.brush(g);
    const text = (str, x, y, size, c = ink, font = '"Microsoft YaHei UI",sans-serif') => {
      g.font = 'bold ' + size + 'px ' + font;
      g.fillStyle = c;
      g.fillText(str, x, y);
    };
    // Use a clean, origin-safe canvas so a ticket can also be printed on file://.
    const scene = document.createElement('canvas');
    scene.width = R.W;
    scene.height = R.H;
    const route = R.curve(record.path, line);
    R.draw(
      scene.getContext('2d'),
      R.landscape(line),
      route,
      line,
      { driving: true, ready: true, options: [], path: record.path, pos: route.positions.length * 0.54 },
      2,
    );
    r(0, 0, 1456, 714, paper);
    r(0, 0, 1456, 106, tone);
    text('回声屿　/　松针小铁道', 50, 70, 40, paper);
    text('PINE NEEDLE RAILWAY', 558, 68, 27, paper, 'Consolas,monospace');
    text('乘 车 券', 1150, 70, 39, paper);
    r(46, 143, 852, 504, tone);
    g.imageSmoothingEnabled = false;
    g.drawImage(scene, 52, 149, 840, 492);
    r(46, 665, 852, 3, tone);
    text('NO. 00' + number(k), 996, 188, 38, rust, 'Consolas,monospace');
    text(line.from, 994, 263, 46);
    text('↓', 994, 316, 42, tone);
    text(line.name, 994, 382, 53);
    text(
      '铺轨 ' + (record.path.length - 1) + ' 段    ·    包裹 ' + line.parcels.length + ' 件',
      997,
      449,
      29,
    );
    r(998, 485, 398, 3, tone);
    text(E.formatted(record.at), 997, 547, 31, tone, 'Consolas,monospace');
    text(star ? '摘星纪念' : '沿途通行', 997, 621, 32, rust);
    g.save();
    g.translate(1302, 589);
    g.scale(3.1, 3.1);
    R.engine(g, { u: -3, v: 0, angle: 0 });
    if (star) R.parcel(g, 21, -14, true);
    g.restore();
    for (let j = 22; j < 704; j += 21) r(946, j, 3, 10, j < 106 ? paper : tone);
    g.globalCompositeOperation = 'destination-out';
    for (let j = 16; j < 714; j += 31) {
      o(0, j, 8, 8, ink);
      o(1455, j, 8, 8, ink);
    }
    o(947, 0, 20, 20, ink);
    o(947, 713, 20, 20, ink);
    card.dataset.filename = '回声屿-松针小铁道-' + number(k) + '-' + line.name + '.png';
  }
  function printTicket() {
    const card = $('rail-pass');
    card?.toBlob((blob) =>
      blob ? E.download(blob, card.dataset.filename) : E.toast('车票没印好，请再试一次。'),
    );
  }
  E.on({ rail: play, railBook: book, railTicket: ticket, railPrint: printTicket });
})();

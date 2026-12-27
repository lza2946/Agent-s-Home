(() => {
  'use strict';
  const E = window.Echo,
    { $, state: s, pixel, icon, btn, goBtn, esc, actions } = E;
  const seeds = ['蔷薇粉', '藤萝紫', '琥珀黄', '月光白'];
  function win(key) {
    const first = !s.found[key],
      a = E.echoes.find((item) => item.key === key);
    s.found[key] = true;
    E.save();
    E.render();
    if (!first) {
      E.close();
      E.toast('熟悉的回声，又听见了。', E.echoArt(key));
      return;
    }
    const total = E.nFound(),
      next = E.echoes.find((o) => !s.found[o.key]);
    const phrase = total === 3 ? '三种回声都齐了。灯塔正等着你。' : '它也出现在小屋的壁炉架上了。';
    E.open(
      '收到了' + a.title,
      '<div class="reward"><span>' +
        pixel(E.echoArt(key)) +
        '</span><p>' +
        esc(a.info) +
        '</p><p class="small">' +
        phrase +
        '</p></div>' +
        actions(
          btn('close', '再逛逛', 'link'),
          total === 3 ? goBtn('tower', '去望归灯塔') : goBtn(next.place, '去' + E.places[next.place].name)
        ),
      { cls: 'prize', sub: '回声收藏   /   ' + total + ' · 3' }
    );
  }
  function garden() {
    if (s.garden === 0) return choose();
    const [title, info, choices] = {
      1: [
        '陶盆里的小芽',
        '种子开了一条缝，伸出两片嫩叶。摸摸土，还很干。',
        [
          ['water', '拿左边的水壶浇水'],
          ['seeds', '重新选种子'],
        ],
      ],
      2: ['风铃花要开了', '花苞在等一阵风。摇一下花房左边的风铃试试。', [['chime', '摇响风铃']]],
      3: [
        seeds[s.color] + '的风铃花',
        '风一吹，花瓣就发出清脆的响声。小屋里的那一枝，也会跟着这枝一起变颜色。',
        [
          ['seeds', '换一种花色'],
          ['go:home', '去看看壁炉架'],
        ],
      ],
    }[s.garden];
    E.speak(title, [info], choices, 'flower' + s.color, '玻璃花房  ·  陶盆');
  }
  function choose() {
    const growing = s.garden === 3;
    E.open(
      growing ? '想换成哪种颜色？' : '种一株风铃花',
      '<p class="leadtext">' +
        (growing
          ? '选好花色，小屋里那枝也会换上新颜色。'
          : '我把春天收进了四只纸袋。选一袋，给小屋种一株花吧。') +
        '</p>' +
        '<div class="packets">' +
        seeds
          .map((c, i) =>
            btn(
              'sow:' + i,
              '<span>' + pixel('flower' + i) + '</span><b>' + c + '</b>',
              'packet c' + i,
              'aria-label="' + c + '"'
            )
          )
          .join('') +
        '</div>' +
        '<p class="small">' +
        (growing ? '现在是' + seeds[s.color] + '。' : '小芽喜欢水，花苞喜欢风。') +
        '</p>',
      { sub: '玻璃花房  /  种子抽屉' }
    );
  }
  function sow(num) {
    const grown = s.garden === 3;
    s.color = Number(num);
    s.garden = grown ? 3 : 1;
    E.save();
    E.close();
    E.render();
    E.panTo(0.3);
    E.toast(grown ? '换好了，回家看看吧。' : '发芽了！拿左边的小水壶浇点水吧。', 'flower' + s.color, 3250);
  }
  function water() {
    if (s.garden === 0) {
      choose();
      return;
    }
    E.close();
    if (s.garden === 1) {
      s.garden = 2;
      E.save();
      E.render();
      E.panTo(0.235);
      E.toast('花苞露头了，摇一摇左上方的风铃。', 'flower' + s.color, 3200);
    } else if (s.garden === 2) E.toast('水够啦。现在它想听风铃。');
    else E.toast('一滴水沿着叶尖，滑进了泥土里。');
    E.pulse(...E.toScreen(0.4, 0.58));
  }
  function chime() {
    if (s.garden === 2) {
      s.garden = 3;
      E.panTo(0.405);
      win('flower');
      return;
    }
    E.close();
    E.pulse(...E.toScreen(0.159, 0.32));
    E.toast(
      ['叮。把种子种进陶盆，就能留住风。', '先给小芽浇点水吧。', '', '花瓣和风铃一起晃。'][s.garden],
      'flower' + s.color
    );
  }
  // A loop of four waves. The visual rhythm, labels and optional hint all carry the clue.
  const wave = [1, 3, 2, 3],
    shape = ['', '小', '中', '大'];
  let echo = [],
    timers = [];
  function stop() {
    timers.forEach(clearTimeout);
    timers = [];
  }
  function rhythm(message = '') {
    if (!$('waveTrack')) return;
    $('waveTrack').innerHTML = wave
      .map(
        (n, i) =>
          '<span class="beat ' +
          (echo[i] === n ? 'heard' : '') +
          '"><i class="wave-size z' +
          n +
          '"></i><small>' +
          (echo[i] === n ? icon('check', 17) : shape[n] + '浪') +
          '</small></span>'
      )
      .join('');
    $('rhythmText').textContent = message || '照着浪花的大小，从左到右轻点贝壳。';
  }
  function playback() {
    stop();
    echo = [];
    rhythm('看一看海浪的顺序，也可以直接点贝壳。');
    if (s.quiet) {
      rhythm();
      return;
    }
    wave.forEach((n, i) => {
      timers.push(
        setTimeout(
          () => {
            if (!$('waveTrack')) return;
            $('waveTrack')
              .querySelectorAll('.beat')
              .forEach((el, k) => el.classList.toggle('playing', i === k));
            document
              .querySelectorAll('.shell-key')
              .forEach((el, k) => el.classList.toggle('playing', n === k + 1));
          },
          140 + i * 620
        )
      );
    });
    timers.push(
      setTimeout(() => {
        rhythm();
        document.querySelectorAll('.shell-key').forEach((el) => el.classList.remove('playing'));
      }, 2640)
    );
  }
  function tide(replay) {
    if (s.found.shell && replay !== 'again') {
      E.speak(
        '潮声一直在',
        ['听潮贝知道你住在哪里了。它正把今晚的浪声装进口袋。'],
        [
          ['tide:again', '再和海浪玩一次'],
          ['bottle', '读漂流瓶里的信'],
          ['go:tower', '坐船去灯塔'],
        ],
        'shell',
        '拾潮湾  ·  粉红海螺'
      );
      return;
    }
    E.open(
      '给海浪一个回声',
      '<div class="rhythm-field"><div id="waveTrack"></div><div class="shells">' +
        [1, 2, 3]
          .map((n) =>
            btn(
              'tap:' + n,
              '<span>' + pixel('shell') + '</span><b>' + shape[n] + '贝壳</b>',
              'shell-key n' + n
            )
          )
          .join('') +
        '</div></div><p id="rhythmText" class="small" role="status"></p>' +
        actions(btn('playback', icon('replay', 16) + '重看顺序', 'link'), btn('oceanHint', '看提示', 'chip')),
      { sub: '拾潮湾   /   听潮贝', cls: 'shell-puzzle' }
    );
    E.beforeClose(stop);
    playback();
  }
  function tap(value) {
    stop();
    const n = Number(value);
    document.querySelectorAll('.shell-key').forEach((el) => el.classList.remove('playing'));
    if (wave[echo.length] === n) {
      echo.push(n);
      if (echo.length === wave.length) {
        win('shell');
        return;
      }
      rhythm('对上了 ' + echo.length + ' 朵浪花。接下来轮到哪一只？');
    } else rhythm('这朵浪花' + (wave[echo.length] < n ? '再小一点' : '再大一点') + '。已经对上的都还在。');
  }
  // One continuous stroke draws a house. A path search gives hints even for alternate routes.
  const coords = [
    [26, 85],
    [26, 39],
    [50, 12],
    [74, 39],
    [74, 85],
  ];
  const names = ['左下', '左上', '屋顶', '右上', '右下'];
  const roads = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 1],
    [1, 4],
    [4, 0],
    [0, 3],
    [3, 4],
  ];
  let drawing = [],
    guided = false;
  const id = (a, b) => roads.findIndex(([x, y]) => (a === x && b === y) || (a === y && b === x));
  const marks = (p) => p.slice(1).map((point, i) => id(p[i], point));
  function solution(path) {
    if (!path.length) return solution([0]);
    if (path.length === 9) return path;
    const drawn = marks(path);
    for (const [a, b] of roads) {
      const v = path.at(-1),
        k = v === a ? b : v === b ? a : null;
      if (k === null || drawn.includes(id(v, k))) continue;
      const next = solution([...path, k]);
      if (next) return next;
    }
    return null;
  }
  function plot(text = '') {
    const edges = marks(drawing),
      next = solution(drawing);
    const pick = next?.[drawing.length];
    $('lines').innerHTML = roads
      .map(
        ([a, b], i) =>
          '<line class="' +
          (edges.includes(i) ? 'lit' : '') +
          '" x1="' +
          coords[a][0] +
          '%" y1="' +
          coords[a][1] +
          '%" x2="' +
          coords[b][0] +
          '%" y2="' +
          coords[b][1] +
          '%"/>'
      )
      .join('');
    const buttons = $('constellation').querySelectorAll('button');
    buttons.forEach((el, k) => {
      const lit = drawing.includes(k),
        now = k === drawing.at(-1),
        hint = (!drawing.length || guided) && k === pick;
      el.className = 'pole' + (lit ? ' bright' : '') + (now ? ' current' : '') + (hint ? ' guided' : '');
      el.setAttribute('aria-label', names[k] + '的星' + (now ? '，当前' : hint ? '，下一颗' : ''));
    });
    $('progress').textContent = edges.length + ' / 8';
    $('astroHint').textContent =
      text ||
      (!next
        ? '这里走不下去了，退一笔试试。'
        : !drawing.length
          ? '从左下角开始，一笔描亮所有虚线。'
          : guided
            ? '下一颗是' + names[pick] + '的星。'
            : '沿虚线点下一颗星。星星可以重复，线不能重复。');
    $('undo').disabled = drawing.length === 0;
  }
  function stars(replay) {
    if (s.found.star && replay !== 'again') {
      E.speak(
        '一座会发光的小屋',
        ['你把八条星光连成了我家的样子。那颗最亮的星星，现在住在壁炉上面。'],
        [
          ['stars:again', '重新连一次星星'],
          ['go:home', '去看引路星'],
        ],
        'star',
        '观星阁楼  ·  望远镜'
      );
      return;
    }
    drawing = [];
    guided = false;
    E.open(
      '夜空里的一笔画',
      '<div id="constellation"><svg id="lines" preserveAspectRatio="none" aria-hidden="true"></svg>' +
        coords
          .map(([x, y], i) =>
            btn(
              'pole:' + i,
              '<span></span>',
              'pole',
              'style="left:' + x + '%;top:' + y + '%" aria-label="' + names[i] + '的星"'
            )
          )
          .join('') +
        '<span id="progress"></span></div><p id="astroHint" role="status" class="small"></p>' +
        '<div class="puzzle-controls">' +
        btn('astroUndo', icon('back', 16) + '退一笔', 'link', 'id="undo"') +
        btn('astroReset', icon('replay', 16) + '重来', 'link') +
        btn('astroGuide', '提示下一颗', 'chip', 'id="guide"') +
        '</div>',
      { sub: '观星阁楼   /   引路星', cls: 'asterism' }
    );
    plot();
  }
  function pole(v) {
    const n = Number(v);
    if (!drawing.length && n !== 0 && n !== 4) {
      plot('从下方的两颗星里，选一颗开始。');
      return;
    }
    if (drawing.length) {
      const k = id(n, drawing.at(-1));
      if (k === -1 || marks(drawing).includes(k)) {
        plot('选一条还没亮的虚线。');
        return;
      }
    }
    drawing.push(n);
    plot();
    if (drawing.length === 9) win('star');
  }
  function guide() {
    guided = !guided;
    $('guide').textContent = guided ? '收起提示' : '提示下一颗';
    plot();
  }
  function lamp() {
    if (s.scene !== 'tower') {
      E.travel('tower');
      return;
    }
    if (s.beam) {
      E.speak(
        '邮路已开通',
        ['云层后面有个小小的邮局，星鲸每天会在这里靠岸。'],
        [
          ['go:sky', '沿着光去云上邮局'],
          ['go:garden', '回到前院'],
        ],
        'whale',
        '望归灯塔'
      );
      return;
    }
    const ready = E.nFound() === 3;
    const sockets = E.echoes
      .map((a) =>
        btn(
          'go:' + a.place,
          '<i>' +
            pixel(E.echoArt(a.key)) +
            '</i><b>' +
            a.title +
            '</b><small>' +
            (s.found[a.key] ? '已就位' : '去' + E.places[a.place].name) +
            '</small>',
          'socket ' + (s.found[a.key] ? 'active' : '')
        )
      )
      .join('');
    E.open(
      '回声灯的控制台',
      '<div class="sockets">' +
        sockets +
        '</div>' +
        '<p class="small">' +
        (ready
          ? '风、海潮和星光都准备好了。拉下拉杆，让灯照向天空。'
          : '回声灯还少 ' + (3 - E.nFound()) + ' 种回声。点上面空着的位置，就能出发去找。') +
        '</p>' +
        actions(
          btn('log', '守塔日志', 'link'),
          ready ? btn('launch', icon('star', 17) + '拉下拉杆', 'pill') : btn('journal', '查看手记', 'pill')
        ),
      { sub: '望归灯塔    /    ' + E.nFound() + ' · 3' }
    );
  }
  function launch() {
    if (s.scene !== 'tower' || E.nFound() !== 3) return;
    s.beam = true;
    E.save();
    E.close();
    E.render();
    if (s.quiet) {
      E.travel('sky');
      return;
    }
    const flash = $('splash');
    flash.hidden = false;
    $('game').inert = true;
    setTimeout(() => {
      E.travel('sky');
    }, 760);
    setTimeout(() => {
      flash.hidden = true;
      $('game').inert = false;
      E.pulse(0.6, 0.31);
    }, 2200);
  }
  E.on({
    pot: garden,
    seeds: choose,
    sow,
    water,
    chime,
    tide,
    tap,
    playback,
    oceanHint: () => {
      stop();
      rhythm('小贝壳 → 大贝壳 → 中贝壳 → 大贝壳。');
      document.querySelectorAll('.shell-key').forEach((el) => el.classList.remove('playing'));
    },
    stars,
    pole,
    astroUndo: () => {
      drawing.pop();
      plot();
    },
    astroReset: () => {
      drawing = [];
      plot();
    },
    astroGuide: guide,
    lamp,
    launch,
  });
})();

(() => {
  'use strict';
  const E = window.Echo,
    { $, state: s, btn, pixel, icon, esc } = E;
  const game = $('game'),
    stage = $('stage'),
    world = $('world'),
    pic = $('landscape'),
    points = $('points');
  let w = 0,
    h = 0,
    ox = 0,
    oy = 0,
    focus = E.places[s.scene].center,
    pan = false,
    drag = null,
    serial = 0,
    viewOnly = false;
  let dismiss,
    travelQueue = 0,
    touchTarget = null;
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  const ar = 1672 / 941;
  E.panTo = (f, smooth = true) => {
    if (!pan) return;
    focus = clamp(f, 0, 1);
    ox = clamp(innerWidth / 2 - w * focus, innerWidth - w, 0);
    focus = (innerWidth / 2 - ox) / w;
    world.style.transition = smooth && !s.quiet ? 'left .38s ease' : 'none';
    world.style.left = ox + 'px';
    E.village?.fitVoices?.();
    const thumb = $('panning').firstElementChild;
    thumb.style.width = (innerWidth / w) * 100 + '%';
    thumb.style.left = (-ox / w) * 100 + '%';
  };
  function layout() {
    const W = stage.clientWidth,
      H = stage.clientHeight,
      r = W / H;
    pan = r <= 1.2;
    if (pan) {
      const pocket = W <= 680 && r <= 1 && !viewOnly;
      // Leave room below the lawn for a two-line remark and the inventory on short phones.
      const inset = Math.min(H * 0.355, clamp(H * 0.226, 192, 206));
      h = pocket ? H - inset : H;
      w = h * ar;
      oy = pocket ? Math.round((H - h) * 0.34) : 0;
      E.panTo(focus, false);
    } else {
      w = clamp(ar * H, W, W * 1.146);
      h = w / ar;
      if (h > H * 1.142) {
        h = H * 1.142;
        w = h * ar;
      }
      ox = (W - w) / 2;
      oy = (H - h) / 2;
      world.style.transition = 'none';
      world.style.left = ox + 'px';
    }
    world.style.top = oy + 'px';
    world.style.width = w + 'px';
    world.style.height = h + 'px';
    game.classList.toggle('panmode', pan);
    game.classList.toggle('topmargin', oy > 1);
    game.classList.toggle('sidemargin', ox > 1);
  }
  E.toScreen = (x, y) => [(ox + x * w) / innerWidth, (oy + y * h) / innerHeight];
  window.addEventListener('resize', layout);
  stage.addEventListener('pointerdown', (ev) => {
    touchTarget = null;
    if (!pan || !ev.isPrimary || ev.button !== 0) return;
    drag = {
      x: ev.clientX,
      y: ev.clientY,
      id: ev.pointerId,
      origin: ox,
      active: false,
      button: ev.target.closest('.spot'),
    };
  });
  stage.addEventListener('pointermove', (ev) => {
    if (!drag || drag.id !== ev.pointerId) return;
    if (!drag.active && Math.abs(ev.clientX - drag.x) < 7) return;
    if (!drag.active) {
      drag.active = true;
      stage.setPointerCapture(drag.id);
      stage.classList.add('dragging');
    }
    E.panTo((innerWidth / 2 - drag.origin - ev.clientX + drag.x) / w, false);
  });
  function release(ev) {
    if (!drag || drag.id !== ev.pointerId) return;
    if (drag.active) {
      stage.classList.remove('dragging');
    }
    if (
      ev.type === 'pointerup' &&
      ev.pointerType === 'touch' &&
      !drag.active &&
      Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 9
    ) {
      touchTarget = drag.button;
    }
    drag = null;
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  // Some mobile browsers consume the first synthetic click just after a swipe.
  // Complete a short single-finger tap here and suppress the delayed duplicate.
  stage.addEventListener(
    'touchend',
    (ev) => {
      const target = touchTarget;
      touchTarget = null;
      if (!pan || !ev.cancelable || ev.touches.length || !target?.isConnected) return;
      ev.preventDefault();
      target.click();
    },
    { passive: false }
  );
  stage.addEventListener(
    'wheel',
    (ev) => {
      if (!pan || ev.ctrlKey) return;
      ev.preventDefault();
      E.panTo(focus + (ev.deltaX || ev.deltaY) / w, false);
    },
    { passive: false }
  );
  points.addEventListener('focusin', (ev) => {
    if (!pan || !ev.target.matches(':focus-visible')) return;
    E.panTo(+ev.target.dataset.x);
  });
  $('panning').addEventListener('click', (ev) => {
    const rect = $('panning').getBoundingClientRect();
    E.panTo((ev.clientX - rect.left) / rect.width);
  });
  function sideLinks() {
    const pair = {
      garden: [
        ['glass', '花房'],
        ['cove', '海湾'],
      ],
      home: [
        ['garden', '前院'],
        ['attic', '阁楼'],
      ],
      attic: [
        ['home', '下楼'],
        ['tower', '灯塔'],
      ],
      cove: [
        ['garden', '前院'],
        E.tidepath?.unlocked?.() ? ['reef', '退潮礁'] : ['tower', '灯塔'],
      ],
      glass: [
        ['cove', '海湾'],
        ['garden', '前院'],
      ],
      port: [
        ['cove', '回渡'],
        ['garden', '前院'],
      ],
      tower: [['cove', '海湾'], s.beam ? ['sky', '邮局'] : ['garden', '前院']],
      sky: [
        ['tower', '灯塔'],
        ['home', '回家'],
      ],
      reef: [
        ['cove', '海湾'],
        ['tower', '灯塔'],
      ],
    }[s.scene];
    $('sides').innerHTML = pair
      .map(([where, label], i) =>
        btn('go:' + where, (i ? '' : icon('left', 18)) + label + (i ? icon('right', 18) : ''), 'side')
      )
      .join('');
  }
  function sceneObjects() {
    const entries = [];
    // All hit boxes are in original illustration pixels and share the art's pan transform.
    const put = (command, title, x, y, width, height, kind = '', mx = 50, my = 28, sign = '') =>
      entries.push({ command, title, x, y, width, height, kind, mx, my, sign });
    const main = (on) => (on ? 'lead' : '');
    if (s.scene === 'garden') {
      if (E.rail) put('rail', '松针小铁道', 1138, 790, 185, 96, '', 20, 24);
      put('go:home', '进屋', 703, 614, 182, 265, 'lead', 50, 16, 'home');
      put('mailbox', '信箱', 990, 651, 126, 196, E.unread() ? 'post' : '', 50, 14);
      put('go:tower', '望归灯塔', 1476, 464, 195, 147, '', 50, 15);
      put('go:attic', '观星阁楼', 738, 222, 134, 133, 'minor', 50, 36);
      put('go:glass', '玻璃花房', 173, 671, 183, 173, 'minor', 50, 38);
      put('go:cove', '拾潮湾', 1299, 681, 334, 143, 'minor', 48, 38);
      put('go:home', '窗里的灯', 379, 574, 241, 185, 'silent');
      put('moon', '抬头看看', 1502, 124, 138, 133, 'silent');
    }
    if (s.scene === 'home') {
      put('talk', '和我聊聊', 424, 507, 190, 177, 'lead', 50, 10);
      put('go:attic', '上阁楼', 1564, 296, 181, 290, '', 49, 30);
      put('go:garden', '去前院', 1511, 507, 125, 241, 'minor', 45, 46);
      put('mailbox', '拆信', 323, 599, 106, 66, E.unread() ? 'post' : 'minor', 50, 5);
      put('tea', '喝杯茶', 589, 571, 116, 119, 'minor', 50, 21);
      put('rest', '坐到窗边', 842, 562, 385, 123, 'minor', 54, 48);
      if (s.postedAt) put('inbox', '窗边的明信片', 973, 571, 75, 67, 'silent');
      put('shelf', '壁炉架', 1329, 358, 255, 165, 'minor', 44, 28);
      put('fire', '烤火', 1330, 575, 206, 177, 'minor', 52, 42);
      put('books', '翻开藏书', 149, 345, 243, 331, '', 53, 40);
      put('residents', '住户名册', 828, 684, 155, 107, '', 42, 29);
      put('sofaSeam', '沙发缝', 735, 525, 96, 72, E.tidepath && !E.tidepath.hasLens() ? 'minor' : 'silent', 50, 22);
      put('hearthBook', '壁炉小册子', 1210, 568, 92, 86, 'minor', 50, 20);
      put('go:tower', '望归灯塔', 933, 424, 115, 124, 'silent');
    }
    if (s.scene === 'attic') {
      put('stars', '观星', 1015, 406, 343, 283, main(!s.found.star), 48, 8);
      put('radio', '听收音机', 1423, 458, 219, 149, '', 54, 17);
      put('plush', '小鲸鱼', 380, 546, 190, 125, 'minor', 44, 12);
      put('sleep', '睡一觉', 418, 731, 539, 163, 'minor', 53, 33);
      put('go:home', '下楼', 1460, 700, 302, 163, '', 57, 18);
      put('stars', '圆窗', 706, 360, 267, 419, 'silent');
      put('journal', '星图', 1408, 548, 264, 59, 'silent');
    }
    if (s.scene === 'glass') {
      put(
        'pot',
        s.garden === 3 ? '风铃花' : s.garden === 2 ? '看花苞' : s.garden === 1 ? '看幼苗' : '种一粒种子',
        682,
        559,
        286,
        233,
        main(s.garden === 0),
        50,
        s.garden === 0 ? 40 : 8
      );
      put('seeds', '选种子', 376, 663, 202, 83, 'minor', 50, 28);
      put('water', '浇水', 311, 555, 261, 152, main(s.garden === 1), 46, 8);
      put('chime', '摇响风铃', 241, 273, 262, 269, main(s.garden === 2), 54, 35);
      put('go:garden', '回前院', 1423, 491, 308, 442, '', 55, 24);
      put('go:tower', '望归灯塔', 802, 416, 99, 123, 'silent');
    }
    if (s.scene === 'cove') {
      put('tide', '听海螺', 357, 792, 234, 143, main(!s.found.shell), 50, 5);
      put('bottle', '漂流瓶', 1212, 784, 251, 121, '', 44, 8);
      put('go:tower', '乘船去灯塔', 1290, 486, 254, 138, '', 51, 12);
      put('go:garden', '走回家', 331, 397, 210, 277, 'minor', 56, 49);
      put('go:garden', '小屋前院', 333, 166, 222, 180, 'silent');
      put('go:tower', '望归灯塔', 1280, 302, 146, 143, 'silent');
      put('pool', '潮池', 630, 739, 302, 162, 'minor', 60, 34);
      put('starfish', '小海星', 881, 726, 101, 73, 'silent');
      if (E.tidepath?.unlocked?.()) put('go:reef', '退潮礁小径', 1020, 565, 160, 96, 'minor', 50, 24);
    }
    if (s.scene === 'tower') {
      put('lamp', s.beam ? '再上云端' : '点亮回声灯', 838, 303, 414, 408, 'lead', 50, 59);
      put(
        'prismLens',
        E.tidepath?.unlocked?.() ? '折光镜片' : '神秘卡槽',
        1040,
        420,
        116,
        116,
        E.tidepath?.hasLens?.() && !E.tidepath.unlocked() ? 'lead' : 'minor',
        50,
        24
      );
      put('lamp', '拉杆', 1496, 675, 133, 191, '', 56, 7);
      put('log', '守塔日志', 1313, 704, 211, 124, 'minor', 48, 20);
      put('go:cove', '下塔乘船', 212, 727, 336, 194, '', 47, 21);
      put('go:garden', '回前院', 199, 341, 188, 173, 'minor', 47, 9);
      put('go:glass', '去花房', 306, 361, 94, 89, 'silent');
    }
    if (s.scene === 'sky') {
      put('whale', '和星鲸说话', 1050, 289, 674, 353, main(!E.has('whale')), 45, 11);
      put('postcard', '寄明信片', 324, 563, 311, 176, main(E.has('whale') && !s.postedAt), 58, 13);
      put('mailbox', '信箱', 182, 603, 141, 227, 'minor', 44, 19);
      put('go:home', '飞回家', 1291, 728, 202, 147, '', 47, 15);
      put('go:tower', '去灯塔', 1509, 716, 133, 158, 'minor', 53, 9);
      put('flight', '纸飞机', 643, 415, 198, 157, 'minor', 45, 29);
    }
    if (s.scene === 'reef') {
      put('reefBench', '晃腿看台', 1050, 505, 380, 145, '', 50, 22);
      put('reefVane', '海风风标', 1298, 365, 130, 165, '', 50, 16);
      put(
        'reefComma',
        E.tidepath?.commaFound?.() ? '逗号石刻' : '奇怪的石刻',
        462,
        725,
        230,
        155,
        E.tidepath?.commaFound?.() ? 'minor' : 'lead',
        50,
        14
      );
      put('hearthBook', '壁炉小册子', 1026, 378, 108, 118, 'minor', 50, 16);
      put('go:cove', '回拾潮湾', 840, 815, 230, 110, 'minor', 50, 28);
      put('go:tower', '望归灯塔', 1492, 315, 130, 120, 'silent');
      put('go:garden', '小屋前院', 225, 300, 210, 145, 'silent');
    }
    E.village?.spots?.(s, put);
    E.tidepath?.appendTreasureSpot?.(s.scene, put);
    const pet = E.catAt[s.scene];
    if (pet) put('cat', '摸摸逗号', pet[0], pet[1] - 48, 132, 111, 'silent', 40, 23);
    return entries;
  }
  function drawSpots() {
    const entries = sceneObjects();
    E.entries = entries;
    points.innerHTML = entries
      .map(({ command, title, x, y, width, height, kind, mx, my, sign }, i) => {
        const pos =
          'left:' +
          x / 16.72 +
          '%;top:' +
          y / 9.41 +
          '%;width:' +
          width / 16.72 +
          '%;height:' +
          height / 9.41 +
          '%;--my:' +
          my +
          '%;--mx:' +
          mx +
          '%;--delay:-' +
          ((i * 0.83) % 3).toFixed(2) +
          's';
        const badge = kind === 'post' ? pixel('mail') + '<i class="unread"></i>' : '<i class="spark"></i>';
        return btn(
          command,
          '<span class="target">' +
            badge +
            '<span class="tag">' +
            (sign ? icon(sign, 18) : '') +
            esc(title) +
            '</span></span>',
          'spot ' + kind,
          'style="' + pos + '" aria-label="' + esc(title) + '" data-x="' + x / 1672 + '"'
        );
      })
      .join('');
    sideLinks();
    E.village?.voices?.(points, s);
  }
  function speech() {
    const tall = pan && innerWidth < 680;
    const counts = E.nFound();
    const local = E.village?.greeting?.(s);
    if (local) return local;
    const before = {
      garden: '门没锁，进来坐坐吧。',
      home: '嗨，我就住在这台小电脑里。',
      attic: '把天上的星星连成一间小屋吧。',
      glass: [
        '陶盆空着呢，想种什么花？',
        '小芽想喝水了，水壶就在左边。',
        '摇摇风铃，花就醒啦。',
        '你种的花，在家里也开了。',
      ][s.garden],
      cove: '听，海螺在重复浪花的声音。',
      port: '闻见面包香了吗？左右走走，逛逛摊子吧。',
      tower: '这盏灯还在等三种回声。',
      sky: '抬头，它送了好远的一路信。',
      reef: '海水刚退下去，石板还湿着。找找看那块光滑的大礁石？',
    }[s.scene];
    if (s.scene === 'reef' && E.tidepath?.commaFound?.())
      return '青金的光一扫过来，小逗号就亮一下。风标也挺好听的。';
    if (s.scene === 'tower' && E.tidepath?.hasLens?.() && !E.tidepath.unlocked())
      return '口袋里的折光镜片，好像刚好能卡在透镜底座旁边。';
    if (tall && s.scene === 'garden' && !s.visited.includes('home'))
      return '进来坐坐吧。左右滑动也能看风景。';
    if (s.scene === 'sky' && E.has('whale'))
      return s.postedAt ? '前院的信箱里，有一封回信。' : '给地上的小屋寄张明信片吧。';
    if (s.scene === 'garden' && s.postedAt && !s.mail.includes('return')) return '快看，红信箱又鼓起来了。';
    if (s.scene === 'garden' && s.mail.includes('return')) return (s.name || '老朋友') + '，欢迎回家。';
    if (s.scene === 'attic' && s.found.star) return '窗台的星光，咱们带回家了。';
    if (s.scene === 'cove' && s.found.shell) return '海螺里，藏着退潮后的海。';
    if (s.scene === 'tower')
      return s.beam
        ? '通往云上的灯，一直亮着。'
        : counts === 3
          ? '拉下拉杆，把回声送上去！'
          : counts
            ? '还差 ' + (3 - counts) + ' 种回声，翻翻手记吧。'
            : before;
    if (s.scene === 'home' && counts > 0) return '壁炉架上，有你带回来的宝贝。';
    if (s.scene === 'garden' && counts === 3 && !s.beam) return '都找齐啦，去灯塔试试吧！';
    if (s.scene === 'garden' && s.visited.includes('home'))
      return E.day() ? '早上好，花房里有露水的味道。' : '海风正好，去散散步吧。';
    return before;
  }
  function setPill(id, txt, name) {
    const b = $(id);
    b.dataset.tip = txt;
    b.setAttribute('aria-label', txt);
    b.innerHTML = icon(name, 23);
  }
  E.toolbar = () => {
    const sky = s.scene === 'sky';
    const tag = sky ? '星夜' : E.day() ? '清晨' : '黄昏';
    $('time').innerHTML = pixel(E.day() ? 'sun' : 'dusk') + '<span>' + tag + '</span>';
    const what = sky ? '云上时光' : E.day() ? '切换到黄昏' : '切换到清晨';
    $('time').setAttribute('aria-label', what);
    $('time').dataset.tip = what;
    setPill('sound', s.sound ? '关闭声音' : '开启声音', s.sound ? 'volume' : 'muted');
    $('sound').setAttribute('aria-pressed', s.sound);
    setPill(
      'expand',
      document.fullscreenElement ? '退出全屏' : '全屏',
      document.fullscreenElement ? 'shrink' : 'expand'
    );
    document.documentElement.classList.toggle('quiet', s.quiet);
    $('phrase').textContent = speech();
    E.village?.guide?.();
  };
  E.render = () => {
    game.dataset.scene = s.scene;
    E.toolbar();
    drawSpots();
    E.paint();
    const newBadge = E.nFound() === 3 && !s.beam;
    $('dock').innerHTML = [
      ['map', '地图', 'M'],
      ['bag', '背包', 'B'],
      ['book', '手记', 'J'],
      ['camera', '相机', 'P'],
    ]
      .map(([id, title, key]) =>
        btn(
          id === 'book' ? 'journal' : id,
          pixel(id) +
            '<span>' +
            title +
            '</span>' +
            (newBadge && id === 'book' ? '<i class="badge"></i>' : ''),
          '',
          'aria-label="' + title + '" aria-keyshortcuts="' + key + '" data-tip="' + title + ' · ' + key + '"'
        )
      )
      .join('');
  };
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  function display(id, phase, src, keep) {
    s.scene = id;
    s.phase = phase;
    if (!s.visited.includes(id)) s.visited.push(id);
    if (!keep) focus = E.places[id].center;
    pic.src = src;
    pic.alt = E.places[id].alt;
    $('backdrop').style.backgroundImage = 'url("' + src + '")';
    document.title = E.here() + ' · 回声屿';
    $('place-title').textContent = '当前在' + E.here();
    layout();
    if (pan && !keep && s.neighborhood?.friend) {
      const friend = E.village.where(s.neighborhood.friend);
      const room = Math.max(0, innerWidth / 2 - 42) / w;
      E.panTo(clamp(focus, friend.x / 1672 - room, friend.x / 1672 + room), false);
    }
    E.render();
    E.save();
  }
  async function enter(id, phase = s.phase, keep = false) {
    if (!Object.hasOwn(E.places, id)) return;
    if (id === 'sky' && !s.beam) {
      E.run('lamp');
      return;
    }
    if (id === 'reef' && !E.tidepath?.unlocked?.()) {
      E.run('reefRoute');
      return;
    }
    E.close();
    if (id === s.scene && phase === s.phase) {
      E.panTo(E.places[id].center);
      E.toast('这里是' + E.here());
      return;
    }
    const ref = ++serial;
    const src = E.source(id, phase);
    const load = new Image();
    load.src = src;
    game.classList.add('changing');
    const cut = s.quiet ? 0 : 220;
    try {
      await Promise.all([load.decode(), wait(cut)]);
      if (ref !== serial) return;
      if (phase === 'sun' && s.phase === 'dusk') E.village?.morning(s.neighborhood);
      if (id === 'port' && s.neighborhood) s.neighborhood.guest = '';
      display(id, phase, src, keep);
      E.soundscape.mix();
      if (!s.quiet) await wait(30);
      if (ref !== serial) return;
      if (!keep && !viewOnly) E.toast(E.here(), '', 1450);
    } catch {
      E.toast('这条小路暂时走不通，检查一下场景文件吧。');
    } finally {
      if (ref === serial) game.classList.remove('changing');
    }
  }
  E.travel = (id, phase) => enter(id, phase);
  E.reloadScene = () => {
    serial++;
    game.classList.remove('changing');
    display(s.scene, s.phase, E.source(s.scene), false);
  };
  function toggleTime() {
    if (s.scene === 'sky') {
      E.toast('云层之上，一直都是星夜。', 'dusk');
      return;
    }
    E.close();
    enter(s.scene, E.day() ? 'dusk' : 'sun', true);
  }
  function toggleSound() {
    s.sound = !s.sound;
    E.save();
    E.toolbar();
    E.soundscape.mix(true);
    if (s.sound && s.volume + s.fx === 0) E.toast('音量为零，可以在设置里调高。');
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      E.toast('当前窗口不支持全屏，可用浏览器的全屏功能。');
    }
  }
  function showReturn() {
    if (!viewOnly) return;
    $('showHud').classList.remove('dim');
    clearTimeout(dismiss);
    dismiss = setTimeout(() => $('showHud').classList.add('dim'), 2600);
  }
  function view() {
    E.close();
    viewOnly = !viewOnly;
    game.classList.toggle('cinema', viewOnly);
    $('showHud').hidden = !viewOnly;
    if (viewOnly) {
      showReturn();
      $('showHud').focus({ preventScroll: true });
    }
    layout();
  }
  E.on({ sound: toggleSound, time: toggleTime, expand: fullscreen, view });
  game.addEventListener('pointermove', showReturn);
  game.addEventListener('pointerdown', showReturn);
  document.addEventListener('fullscreenchange', () => {
    E.toolbar();
    layout();
  });
  window.addEventListener('resize', () => {
    clearTimeout(travelQueue);
    travelQueue = setTimeout(E.toolbar, 150);
  });
  document.addEventListener('keydown', (ev) => {
    if (
      ev.altKey ||
      ev.ctrlKey ||
      ev.metaKey ||
      ev.isComposing ||
      ev.repeat ||
      E.dialog.open ||
      game.inert ||
      game.classList.contains('changing')
    )
      return;
    if (viewOnly) {
      if (ev.key === 'Escape' || ev.key.toLowerCase() === 'v') {
        ev.preventDefault();
        view();
      }
      if (pan && ev.key.startsWith('Arrow')) E.panTo(focus + (ev.key === 'ArrowLeft' ? -0.15 : 0.15));
      return;
    }
    if (ev.key === ' ' && ev.target.tagName !== 'BUTTON') {
      ev.preventDefault();
      game.classList.add('hints');
      return;
    }
    if (pan && ['ArrowLeft', 'ArrowRight'].includes(ev.key)) {
      ev.preventDefault();
      E.panTo(focus + (ev.key === 'ArrowLeft' ? -0.2 : 0.2));
      return;
    }
    const command = {
      m: 'map',
      b: 'bag',
      j: 'journal',
      p: 'camera',
      h: 'go:home',
      v: 'view',
      t: 'time',
      s: 'sound',
      f: 'expand',
      '?': 'settings',
      e: 'explore',
      r: 'residents',
    }[ev.key.toLowerCase()];
    if (command) {
      ev.preventDefault();
      E.run(command);
    }
  });
  window.addEventListener('keyup', (ev) => {
    if (ev.key === ' ') game.classList.remove('hints');
  });
  window.addEventListener('blur', () => game.classList.remove('hints'));
  $('wordmark').innerHTML = pixel('wordmark');
  $('settings').innerHTML = icon('settings', 24);
  $('companion').querySelector('.avatar').innerHTML = pixel('codex') + pixel('doze');
  const first = location.hash.slice(1);
  const initial = Object.hasOwn(E.places, first) && (first !== 'sky' || s.beam) ? first : s.scene;
  display(initial, s.phase, E.source(initial), false);
  if (first === 'map') E.run('map');
  if (first === 'rail') E.run('rail');
  window.addEventListener('hashchange', () => {
    if (location.hash === '#rail' && !(E.dialog.open && E.dialog.classList.contains('rail-view'))) E.run('rail');
  });
  if (!E.canSave) E.toast('浏览器关闭了本地存储，临走前可在设置里导出存档。');
})();

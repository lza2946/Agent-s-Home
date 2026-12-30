(() => {
  'use strict';
  const E = window.Echo;
  const $ = (E.$ = (id) => document.getElementById(id));
  E.esc = (input) =>
    String(input).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  const paths = {
    volume: '<path d="M11 4 6 8H3v8h3l5 4zM15 8q4 4 0 8M18 5q7 7 0 14"/>',
    muted: '<path d="M11 4 6 8H3v8h3l5 4zM16 10l5 5m0-5-5 5"/>',
    expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
    shrink: '<path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>',
    settings:
      '<path d="m10.2 2-.5 2.3-2 .9-2.1-1.1L3 7l1 2.1-.7 1.7-2.1.6v2.7l2.2.5.9 1.9-1 2 2.6 2.5 2-1 1.9.7.6 2h3.2l.6-2.2 2-.8 2 1.1 2.5-2.6-1.1-2.2.8-1.7 2.3-.7v-3l-2.2-.5-.9-2 1-2.1-2.5-2.4-2.1 1-2-.7-.6-2.1z" transform="translate(1 0) scale(.92)"/><circle cx="12" cy="12" r="3.5"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    left: '<path d="m15 5-7 7 7 7"/>',
    exit: '<path d="M10 5h9v14h-9M3 12h11M7 8l-4 4 4 4"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    back: '<path d="M20 12H4m6-6-6 6 6 6"/>',
    next: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    home: '<path d="m2 11 10-8 10 8m-17-2v12h5v-7h4v7h5V9"/>',
    pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    down: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    stamp: '<path d="M8 12c0-3-2-3-2-6a6 6 0 0 1 12 0c0 3-2 4-2 6l5 3v3H3v-3zM5 21h14"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
    replay: '<path d="M3 5v6h6M3 11a9 9 0 1 1 2 7"/>',
    edit: '<path d="m15 5 4 4M4 20l2-6L17 3l4 4-11 11z"/>',
    star: '<path d="m12 2 2.5 7 7.5 3-7.5 2.5L12 22l-3-7.5L2 12l7-3Z"/>',
    drop: '<path d="M12 2C10 6 5 10 5 14a7 7 0 1 0 14 0c0-4-5-8-7-12ZM8 14q0 3 3 3"/>',
    breeze: '<path d="M3 8h10a3 3 0 1 0-3-3M2 12h16a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01"/>',
    sound: '<path d="M4 10v5m4-9v12m4-15v18m4-15v12m4-8v5"/>',
    trash: '<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15m-5 4v7m-3-7v7"/>',
    send: '<path d="m3 10 18-7-7 18-3-8zM11 13 21 3"/>',
  };
  const icon = (E.icon = (name, size = 20) =>
    '<svg aria-hidden="true" class="icon" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    (paths[name] || '') +
    '</svg>');
  const esc = E.esc;
  E.btn = (act, label, cls = '', props = '') =>
    '<button type="button" data-do="' +
    esc(act) +
    '" class="' +
    cls +
    '" ' +
    props +
    '>' +
    label +
    '</button>';
  E.goBtn = (id, name, cls = 'pill') => E.btn('go:' + id, esc(name) + icon('next', 17), cls);
  E.commands = Object.create(null);
  E.on = (object) => Object.assign(E.commands, object);
  E.run = (action, el) => {
    if (!action) return;
    const [id, ...parts] = action.split(':');
    const handle = E.commands[id];
    if (handle) return handle(parts.join(':'), el);
  };
  E.places = {
    garden: {
      name: '小屋前院',
      center: 0.457,
      alt: '红瓦小屋坐落在海崖花园里。石径通向蓝绿色拱门，路旁有个红信箱。',
    },
    home: {
      name: '海边小屋',
      center: 0.294,
      alt: '书桌上住着一台小电脑。窗边有软垫，壁炉上有一块空木架，楼梯通往阁楼。',
    },
    attic: { name: '观星阁楼', center: 0.55, alt: '卧室的鲸鱼玩偶守着床，黄铜望远镜正对着圆窗。' },
    glass: {
      name: '玻璃花房',
      center: 0.38,
      alt: '盛满泥土的陶盆、种子和水壶摆在花房长桌上，左边挂着风铃。',
    },
    cove: {
      name: '拾潮湾',
      center: 0.284,
      alt: '海湾浅滩有潮池、粉红色海螺和一只漂流瓶。栈桥边系着一只去灯塔的小船。',
    },
    tower: { name: '望归灯塔', center: 0.56, alt: '灯塔透镜旁的控制台有一根红色拉杆，玻璃窗外望得见家。' },
    sky: {
      name: '云上邮局',
      center: 0.556,
      alt: '云间邮局旁游来一头驮着信件的星鲸，俯瞰云下，可以望见整座小岛。',
    },
    reef: {
      name: '退潮礁',
      center: 0.58,
      alt: '退潮后露出的青石小径通向海风木看台，风标挂着小铜铃，平滑的大礁石上刻着一枚小小的逗号。',
    },
  };
  const scenes = Object.keys(E.places);
  const KEY = 'echo-isle.house.v1';
  const cleared = { star: false, flower: false, shell: false };
  const blank = (E.blank = () => ({
    v: 1,
    scene: 'garden',
    phase: 'dusk',
    visited: ['garden'],
    name: '',
    garden: 0,
    color: 0,
    found: { ...cleared },
    flags: [],
    cats: [],
    mail: [],
    sent: [],
    stamps: [],
    beam: false,
    volume: 50,
    fx: 65,
    quiet: matchMedia('(prefers-reduced-motion: reduce)').matches,
    sound: false,
    draft: '',
    draftAuthor: '',
    returnAddress: '',
    postedAt: 0,
    shots: {},
    gifts: [],
    activeStamp: '',
    tideRadio: { heard: [], relays: [], node: 'dock', tide: 0, steps: 0, lit: false, message: '' },
  }));
  const int = (v, a, b, otherwise = 0) => (Number.isInteger(v) && v >= a && v <= b ? v : otherwise);
  const validString = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  const subset = (v, options) => (Array.isArray(v) ? options.filter((k) => v.includes(k)) : []);
  const safe = (E.safeState = (obj) => {
    if (!obj || obj.v !== 1 || !Array.isArray(obj.visited) || !obj.found) throw new Error('不是回声屿的存档');
    const s = blank();
    const flagKeys = [
      'first',
      'bottle',
      'tea',
      'radio',
      'whale',
      'books',
      'toast',
      'comet',
      'bed',
      'pet',
      'journal',
      'sparkle',
    ];
    s.flags = subset(obj.flags, flagKeys);
    s.visited = subset(obj.visited, scenes);
    s.cats = subset(obj.cats, scenes);
    s.stamps = subset(obj.stamps, scenes);
    s.mail = subset(obj.mail, ['greeting', 'drift', 'dream', 'return']);
    for (const key of Object.keys(cleared)) s.found[key] = obj.found[key] === true;
    s.beam = !!obj.beam && Object.values(s.found).every(Boolean);
    s.scene = scenes.includes(obj.scene) && (s.beam || obj.scene !== 'sky') ? obj.scene : 'garden';
    if (!s.visited.includes(s.scene)) s.visited.push(s.scene);
    s.phase = obj.phase === 'sun' ? 'sun' : 'dusk';
    s.name = validString(obj.name, 16).trim();
    s.color = int(obj.color, 0, 3);
    s.garden = s.found.flower ? 3 : int(obj.garden, 0, 2);
    s.sound = obj.sound === true;
    s.volume = int(obj.volume, 0, 100, 50);
    s.fx = int(obj.fx, 0, 100, 65);
    s.quiet = typeof obj.quiet === 'boolean' ? obj.quiet : s.quiet;
    s.draft = validString(obj.draft, 80);
    s.returnAddress = validString(obj.returnAddress, 16);
    s.draftAuthor = validString(obj.draftAuthor, 16);
    s.postedAt = s.beam ? int(obj.postedAt, 0, 4102444800000) : 0;
    const validId = (v) => typeof v === 'string' && /^[a-z][a-z0-9-]{0,35}$/.test(v);
    if (Array.isArray(obj.gifts)) s.gifts = [...new Set(obj.gifts.filter(validId))].slice(0, 1000);
    s.activeStamp = s.gifts.includes(obj.activeStamp) ? obj.activeStamp : '';
    // The optional tide-radio adventure shares the v1 save, but old saves need no migration.
    const radio = obj.tideRadio;
    if (radio && typeof radio === 'object') {
      s.tideRadio.heard = subset(radio.heard, ['glass', 'cove', 'attic']);
      if (s.tideRadio.heard.length === 3) {
        s.tideRadio.relays = subset(radio.relays, ['fog', 'buoy']);
        s.tideRadio.node = ['dock', 'reed', 'reef', 'fog', 'buoy', 'lantern'].includes(radio.node) ? radio.node : 'dock';
        s.tideRadio.tide = int(radio.tide, 0, 1);
        s.tideRadio.steps = int(radio.steps, 0, 999);
        s.tideRadio.lit = radio.lit === true && s.tideRadio.node === 'lantern' && s.tideRadio.relays.length === 2;
        if (s.tideRadio.node === 'lantern' && !s.tideRadio.lit) s.tideRadio.node = 'dock';
        if (s.tideRadio.lit) s.tideRadio.message = validString(radio.message, 48).trim();
      }
    }
    const moment = (p) => ({
      scene: p.scene,
      at: int(p.at, 0, 4102444800000),
      phase: p.phase === 'sun' ? 'sun' : 'dusk',
      color: int(p.color, 0, 3),
      garden: int(p.garden, 0, 3),
      beam: p.beam === true,
      postedAt: int(p.postedAt, 0, 4102444800000),
      radio: p.radio === true,
      found: { flower: !!p.found?.flower, shell: !!p.found?.shell, star: !!p.found?.star },
    });
    s.stamps = s.stamps.filter((key) => obj.shots?.[key]?.scene === key);
    for (const key of s.stamps) s.shots[key] = moment(obj.shots[key]);
    if (Array.isArray(obj.sent))
      s.sent = obj.sent
        .filter((p) => p && scenes.includes(p.scene) && typeof p.body === 'string')
        .slice(0, 100)
        .map((p) => ({
          body: validString(p.body, 80),
          to: validString(p.to, 16),
          author: validString(p.author, 16),
          scene: p.scene,
          ...moment(p),
          delivered: !!p.delivered,
          sticker:
            Array.isArray(p.sticker) &&
            p.sticker.length === 16 &&
            p.sticker.every((v) => typeof v === 'string' && /^[0-9a-f.]{16}$/.test(v))
              ? p.sticker
              : null,
        }));
    return s;
  });
  E.canSave = true;
  let s = blank();
  try {
    const data = localStorage.getItem(KEY);
    if (data) s = safe(JSON.parse(data));
  } catch {
    E.canSave = false;
  }
  E.state = s;
  E.save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
      E.canSave = true;
    } catch {
      E.canSave = false;
    }
  };
  E.has = (key) => s.flags.includes(key);
  E.add = (key, list = 'flags') => {
    if (!s[list].includes(key)) {
      s[list].push(key);
      E.save();
      return true;
    }
    return false;
  };
  E.nFound = () => Object.values(s.found).filter(Boolean).length;
  E.here = () => E.places[s.scene].name;
  E.day = () => s.phase === 'sun' && s.scene !== 'sky';
  E.source = (id, phase = s.phase) =>
    'island/scenes/' + id + (phase === 'sun' && id !== 'sky' && id !== 'chart' ? '-sun' : '') + '.png';
  E.formatted = (time = Date.now()) => {
    const d = new Date(time);
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('.');
  };
  E.download = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  const panel = $('panel'),
    notification = $('toast');
  E.dialog = panel;
  let cleanup, focusBack;
  E.beforeClose = (fn) => {
    cleanup = fn;
  };
  const tidy = () => {
    notification.hidden = true;
    if (notification.parentElement !== document.body) document.body.append(notification);
    if (cleanup) {
      const fn = cleanup;
      cleanup = null;
      fn();
    }
  };
  E.open = (title, body, opts = {}) => {
    const opened = panel.open;
    if (!opened) focusBack = document.activeElement;
    tidy();
    const { cls = '', back = '', sub = '', noHead = false } = opts;
    panel.className = cls;
    const content = noHead
      ? '<h2 id="panelTitle" class="sr">' + esc(title) + '</h2>'
      : '<div class="page-head">' +
        (back ? E.btn(back, icon('back', 22), 'plain back', 'aria-label="返回"') : '') +
        '<div>' +
        (sub ? '<div class="overline">' + esc(sub) + '</div>' : '') +
        '<h2 id="panelTitle">' +
        esc(title) +
        '</h2></div></div>';
    panel.innerHTML =
      '<div class="paper">' +
      content +
      E.btn('close', icon('close', 22), 'plain close', 'aria-label="关闭"') +
      '<div class="page-body">' +
      body +
      '</div></div>';
    if (!opened) panel.showModal();
    panel.focus({ preventScroll: true });
    panel.scrollTop = 0;
  };
  E.close = () => {
    if (!panel.open) return;
    tidy();
    panel.close();
    panel.textContent = '';
    if (focusBack && focusBack.isConnected) focusBack.focus({ preventScroll: true });
    focusBack = null;
  };
  panel.addEventListener('cancel', (event) => {
    event.preventDefault();
    E.close();
  });
  let out = false;
  panel.addEventListener('pointerdown', (ev) => {
    out = ev.target === panel;
  });
  panel.addEventListener('click', (ev) => {
    if (ev.target === panel && out) E.close();
    out = false;
  });
  let toastTimer;
  E.toast = (message, mark = '', duration = 2500) => {
    const el = notification;
    clearTimeout(toastTimer);
    const base = panel.open ? panel : document.body;
    if (el.parentNode !== base) base.append(el);
    el.innerHTML = (mark ? E.pixel(mark) : '') + '<span>' + esc(message) + '</span>';
    el.hidden = false;
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, duration);
  };
  E.pulse = (x = 0.5, y = 0.5, type = 'star') => {
    if (s.quiet) return;
    const base = $('effects');
    for (let i = 0; i < 16; i++) {
      const el = document.createElement('span');
      const t = (Math.PI * 2 * i) / 16,
        r = 36 + Math.random() * 85;
      el.className = 'pop';
      el.style.cssText =
        'left:' +
        x * 100 +
        '%;top:' +
        y * 100 +
        '%;--x:' +
        Math.cos(t) * r +
        'px;--y:' +
        (Math.sin(t) * r - 29) +
        'px;--d:' +
        i * 15 +
        'ms';
      el.innerHTML = E.pixel(type);
      base.append(el);
      setTimeout(() => el.remove(), 1600);
    }
  };
  E.on({ close: E.close, go: (id) => E.travel(id) });
  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-do]');
    if (!el || el.disabled || event.defaultPrevented) return;
    if (el.tagName === 'BUTTON') event.preventDefault();
    E.run(el.dataset.do, el);
  });
  E.soundscape = (() => {
    const clips = {};
    let initialized = false,
      tick = 0,
      blocked = false;
    function make() {
      if (initialized) return;
      initialized = true;
      for (const name of ['dusk', 'shore', 'hearth']) {
        const a = new Audio('island/sound/' + name + '.mp3');
        a.loop = true;
        a.preload = 'auto';
        a.volume = 0;
        clips[name] = a;
      }
    }
    function mix(gesture = false) {
      if (!initialized && !s.sound) return;
      if (!initialized) make();
      if (gesture) blocked = false;
      const indoor = ['attic', 'home'].includes(s.scene);
      const music = s.volume / 100,
        ambient = s.fx / 100;
      const want = {
        dusk: music * (s.scene === 'sky' ? 0.82 : 0.57),
        shore:
          ambient *
          { garden: 0.46, glass: 0.28, cove: 0.94, tower: 0.43, home: 0.13, attic: 0.12, sky: 0.04, reef: 0.96 }[
            s.scene
          ],
        hearth: indoor ? ambient * (s.scene === 'home' ? 0.74 : 0.37) : 0,
      };
      const enabled = s.sound && !document.hidden;
      for (const [key, clip] of Object.entries(clips)) {
        if (enabled && want[key] > 0 && clip.paused && !blocked)
          clip.play().catch((err) => {
            if (err.name === 'NotAllowedError') {
              blocked = true;
              if (gesture) E.toast('浏览器暂停了播放，请再点一次声音。');
            } else if (err.name !== 'AbortError') E.toast('有一段声音没有加载成功。');
          });
      }
      clearInterval(tick);
      function fade() {
        let pending = false;
        for (const [k, clip] of Object.entries(clips)) {
          const aim = enabled ? want[k] : 0;
          const delta = aim - clip.volume;
          if (Math.abs(delta) < 0.008 || document.hidden) {
            clip.volume = aim;
            if (aim === 0 && !clip.paused) clip.pause();
          } else {
            clip.volume += delta * (enabled ? 0.16 : 0.35);
            pending = true;
          }
        }
        if (!pending) clearInterval(tick);
      }
      tick = setInterval(fade, 42);
      fade();
    }
    function wake() {
      if (s.sound && (!initialized || blocked || Object.values(clips).every((a) => a.paused))) mix(true);
    }
    document.addEventListener('pointerdown', wake);
    document.addEventListener('keydown', wake);
    document.addEventListener('visibilitychange', () => mix());
    return { mix };
  })();
})();

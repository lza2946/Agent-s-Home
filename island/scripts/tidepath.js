// 回声屿共创冒险：黄铜折光镜片 → 望归灯塔对准 → 退潮礁 → 壁炉小册子 & 铅笔漂流藏宝图。
// 独立存档 echo-isle.tidepath.v1，绝不破坏主存档 echo-isle.house.v1；100% 离线运行。
(() => {
  'use strict';
  const E = window.Echo;
  if (!E || !E.on) return;

  const STORAGE_KEY = 'echo-isle.tidepath.v1';
  const MAX_NOTES = 40;
  const TARGET_ANGLE = 15;
  const TARGET_FOCUS = 68;
  const ANGLE_TOL = 3;
  const FOCUS_TOL = 10;
  const CODE_PREFIX = 'ECHO1:';

  const esc = (t) =>
    typeof E.esc === 'function'
      ? E.esc(t)
      : String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const btn = (act, label, cls = '', props = '') =>
    typeof E.btn === 'function'
      ? E.btn(act, label, cls, props)
      : '<button type="button" data-do="' + esc(act) + '" class="' + cls + '" ' + props + '>' + label + '</button>';
  const actions = (...list) =>
    typeof E.actions === 'function' ? E.actions(...list) : '<div class="actions">' + list.join('') + '</div>';
  const goBtn = (id, name, cls = 'pill') =>
    typeof E.goBtn === 'function' ? E.goBtn(id, name, cls) : btn('go:' + id, esc(name), cls);
  const icon = (name, size = 18) => (typeof E.icon === 'function' ? E.icon(name, size) : '');
  const formatted = (ts) => (typeof E.formatted === 'function' ? E.formatted(ts) : new Date(ts).toISOString().slice(0, 10));

  const TREASURES = [
    { id: 'keycap', name: '逗号印记键帽', symbol: '⌨', desc: '键帽印刷室压出的第一枚米白色小键帽，侧边印着一只歪歪的小逗号。' },
    { id: 'bell', name: '海风小铜铃', symbol: '🔔', desc: '退潮礁风标上拆下来的小铜铃，摇一下像退潮时轻轻碰到的贝壳。' },
    { id: 'prism', name: '星棱折光片', symbol: '✦', desc: '浮星棱镜室打磨的小晶体，迎着灯塔光能拆出三道淡青与琥珀色。' },
    { id: 'pearl', name: '潮池夜光贝', symbol: '◐', desc: '拾潮湾退潮后留下的一小枚亮壳，握在手心会慢慢泛出暖白微光。' },
  ];
  const treasureMap = new Map(TREASURES.map((t) => [t.id, t]));

  const HIDE_SPOTS = [
    { id: 'glass-fern', scene: 'glass', name: '弯叶花盆背后', x: 1035, y: 620, w: 98, h: 84, defaultClue: '有个逗号在晒太阳，今早刚浇过水。' },
    { id: 'glass-basket', scene: 'glass', name: '长桌下藤筐边', x: 540, y: 748, w: 96, h: 78, defaultClue: '躲在种满泥土的木桌阴影里，听得见风铃响。' },
    { id: 'garden-fence', scene: 'garden', name: '矮栅栏拐角花丛', x: 1095, y: 590, w: 96, h: 84, defaultClue: '站在红信箱不远的木栅栏旁，看海面闪光。' },
    { id: 'garden-tree', scene: 'garden', name: '左侧树荫石阶', x: 240, y: 560, w: 100, h: 88, defaultClue: '大树影子和花房小径交界的地方，很凉快。' },
    { id: 'home-pot', scene: 'home', name: '窗台花盆后', x: 640, y: 492, w: 92, h: 74, defaultClue: '靠窗的软垫左上方，花瓣后面藏着个小秘密。' },
    { id: 'home-wood', scene: 'home', name: '壁炉柴火筐旁', x: 1185, y: 622, w: 94, h: 78, defaultClue: '暖烘烘的火光边上，堆木头的地方最容易打盹。' },
    { id: 'attic-quilt', scene: 'attic', name: '床脚编织毯角', x: 585, y: 725, w: 92, h: 76, defaultClue: '小鲸鱼守着的床尾，毛茸茸的毯子折起了一角。' },
    { id: 'attic-shelf', scene: 'attic', name: '阁楼书架暗格', x: 230, y: 395, w: 90, h: 82, defaultClue: '靠左的高书架上，和旧星图一起等天黑。' },
    { id: 'cove-steps', scene: 'cove', name: '石阶灯柱脚下', x: 465, y: 565, w: 94, h: 82, defaultClue: '回家的石台阶转弯处，灯影刚好照在它头顶。' },
    { id: 'cove-post', scene: 'cove', name: '栈桥绳桩旁', x: 1490, y: 515, w: 94, h: 82, defaultClue: '小木船停靠的另一头，闻得到咸咸的海水味。' },
    { id: 'tower-rail', scene: 'tower', name: '观测台栏杆暗角', x: 650, y: 790, w: 96, h: 76, defaultClue: '塔顶木地板边缘，抬头就能数清透镜的光芒。' },
    { id: 'tower-desk', scene: 'tower', name: '控制台侧边', x: 1180, y: 748, w: 94, h: 76, defaultClue: '守塔日志的左边，靠着黄铜面板晒月亮。' },
    { id: 'reef-bench-foot', scene: 'reef', name: '看台阶梯下', x: 995, y: 622, w: 98, h: 80, defaultClue: '木看台的台阶脚下，晃腿时鞋尖差点踢到它。' },
    { id: 'reef-pool', scene: 'reef', name: '浅潮池礁石缝', x: 1190, y: 748, w: 108, h: 86, defaultClue: '退潮才露出的小水洼边，泛着一点点青荧光。' },
  ];
  const spotMap = new Map(HIDE_SPOTS.map((sp) => [sp.id, sp]));

  const WINDS = {
    se: { id: 'se', name: '东南暖风', desc: '吹着薄雾和花香往西岸飘', dir: -1, notes: [523.25, 659.25, 783.99] },
    nw: { id: 'nw', name: '西北清风', desc: '把灯塔的钟声一路带过海湾', dir: 1, notes: [587.33, 739.99, 880.0] },
    calm: { id: 'calm', name: '潮平微风', desc: '水面像镜子，星尘几乎停在半空', dir: 0, notes: [440.0, 554.37, 659.25] },
  };

  function defaultTreasure() {
    return {
      item: 'keycap',
      scene: 'glass',
      spotId: 'glass-fern',
      clue: '有个逗号在晒太阳，今早刚浇过水。',
      hiddenBy: 'Codex',
      round: 1,
      found: false,
    };
  }

  function defaultStore() {
    return {
      hasLens: false,
      lensFitted: false,
      commaFound: false,
      wind: 'se',
      foundCount: 0,
      treasure: defaultTreasure(),
      notes: [
        {
          id: 'welcome-hearth',
          text: '壁炉边摊开了一本铅笔小册子。等灯塔的光照出退潮后的礁石，新的故事就会写在这里。',
          at: Date.now(),
          kind: 'milestone',
        },
      ],
    };
  }

  function sanitizeTreasure(raw) {
    const base = defaultTreasure();
    if (!raw || typeof raw !== 'object') return base;
    const spot = spotMap.get(raw.spotId) || HIDE_SPOTS[0];
    return {
      item: treasureMap.has(raw.item) ? raw.item : base.item,
      scene: spot.scene,
      spotId: spot.id,
      clue: typeof raw.clue === 'string' && raw.clue.trim() ? raw.clue.trim().slice(0, 60) : spot.defaultClue,
      hiddenBy: typeof raw.hiddenBy === 'string' && raw.hiddenBy.trim() ? raw.hiddenBy.trim().slice(0, 16) : '无名旅人',
      round: Number.isInteger(raw.round) && raw.round >= 1 && raw.round <= 9999 ? raw.round : 1,
      found: raw.found === true,
    };
  }

  function sanitizeStore(raw) {
    const base = defaultStore();
    if (!raw || typeof raw !== 'object') return base;
    base.hasLens = raw.hasLens === true || raw.lensFitted === true;
    base.lensFitted = raw.lensFitted === true;
    base.commaFound = raw.commaFound === true;
    base.wind = Object.hasOwn(WINDS, raw.wind) ? raw.wind : 'se';
    base.foundCount = Number.isInteger(raw.foundCount) && raw.foundCount >= 0 ? raw.foundCount : 0;
    base.treasure = sanitizeTreasure(raw.treasure);
    if (Array.isArray(raw.notes)) {
      base.notes = raw.notes
        .filter((n) => n && typeof n.text === 'string' && n.text.trim())
        .slice(-MAX_NOTES)
        .map((n, i) => ({
          id: typeof n.id === 'string' && n.id.trim() ? n.id.slice(0, 40) : 'note-' + i,
          text: n.text.trim().slice(0, 80),
          at: Number.isFinite(n.at) && n.at > 0 ? Math.floor(n.at) : Date.now(),
          kind: n.kind === 'milestone' ? 'milestone' : 'user',
        }));
    }
    return base;
  }

  function readStore() {
    try {
      const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
      if (!raw) return defaultStore();
      return sanitizeStore(JSON.parse(raw));
    } catch {
      return defaultStore();
    }
  }

  let store = readStore();

  function saveStore() {
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(store));
      return true;
    } catch {
      return false;
    }
  }

  function addNote(text, kind = 'user') {
    const clean = typeof text === 'string' ? text.trim().slice(0, 80) : '';
    if (!clean) return null;
    const entry = {
      id: 'n-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      text: clean,
      at: Date.now(),
      kind: kind === 'milestone' ? 'milestone' : 'user',
    };
    store.notes.push(entry);
    if (store.notes.length > MAX_NOTES) store.notes = store.notes.slice(-MAX_NOTES);
    saveStore();
    return entry;
  }

  function removeNote(id) {
    const before = store.notes.length;
    store.notes = store.notes.filter((n) => n.id !== id || n.kind === 'milestone');
    if (store.notes.length !== before) {
      saveStore();
      return true;
    }
    return false;
  }

  // ===== 离线 Web Audio 铜风铃 =====
  let audioCtx = null;
  function playBell(freqs, duration = 0.6) {
    const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctor) return false;
    try {
      if (!audioCtx) audioCtx = new Ctor();
      if (audioCtx.state === 'suspended') audioCtx.resume?.().catch(() => {});
      const fx = Number.isFinite(E.state?.fx) ? Math.max(0.2, Math.min(1, E.state.fx / 100)) : 0.65;
      freqs.forEach((f, idx) => {
        const now = audioCtx.currentTime + idx * 0.14;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.075 * fx, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.04);
      });
      return true;
    } catch {
      return false;
    }
  }

  // ===== 离线藏宝密令编解码（UTF-8 安全 Base64） =====
  function utf8ToB64(str) {
    if (typeof Buffer !== 'undefined') return Buffer.from(str, 'utf8').toString('base64');
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin);
  }
  function b64ToUtf8(b64) {
    if (typeof Buffer !== 'undefined') return Buffer.from(b64, 'base64').toString('utf8');
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function encodeCode(t = store.treasure) {
    const payload = {
      i: t.item,
      s: t.spotId,
      c: t.clue,
      b: t.hiddenBy,
      r: t.round,
    };
    return CODE_PREFIX + utf8ToB64(JSON.stringify(payload));
  }

  function decodeCode(code) {
    if (typeof code !== 'string') return null;
    const trimmed = code.trim();
    if (!trimmed.startsWith(CODE_PREFIX) || trimmed.length > 600) return null;
    try {
      const obj = JSON.parse(b64ToUtf8(trimmed.slice(CODE_PREFIX.length)));
      if (!obj || typeof obj !== 'object') return null;
      if (!treasureMap.has(obj.i) || !spotMap.has(obj.s)) return null;
      const spot = spotMap.get(obj.s);
      return {
        item: obj.i,
        scene: spot.scene,
        spotId: spot.id,
        clue: typeof obj.c === 'string' && obj.c.trim() ? obj.c.trim().slice(0, 60) : spot.defaultClue,
        hiddenBy: typeof obj.b === 'string' && obj.b.trim() ? obj.b.trim().slice(0, 16) : '远方访客',
        round: Number.isInteger(obj.r) && obj.r >= 1 && obj.r <= 9999 ? obj.r : store.treasure.round + 1,
        found: false,
      };
    } catch {
      return null;
    }
  }

  // ===== 1. 客厅沙发缝：发现黄铜折光镜片 =====
  function sofaSeam() {
    if (store.lensFitted) {
      E.open(
        '干净的沙发缝',
        '<p>那个黄铜折光镜片已经稳稳卡在望归灯塔上了。此刻只剩几根橘色猫毛，和一张折叠过的旧书签。</p>' +
          actions(goBtn('reef', '去退潮礁看看'), btn('close', '放回坐垫', 'link')),
        { sub: '海边小屋  ·  沙发缝' }
      );
      return;
    }
    if (store.hasLens) {
      E.open(
        '黄铜折光镜片',
        '<p>一枚温凉的小镜片正安安静静躺在口袋里。去望归灯塔的透镜旁看看吧，那里留着一个刚好能卡进去的空槽。</p>' +
          actions(btn('close', '再逛逛', 'link'), goBtn('tower', '去望归灯塔')),
        { sub: '已找到的零件' }
      );
      return;
    }
    E.open(
      '沙发缝里在闪光',
      '<p>你拨开软垫，摸到一个凉丝丝的小家伙——一块嵌在黄铜细框里的<b>折光镜片</b>！旁边还沾着两根橘色猫毛，多半是逗号趁没人注意拨进去的。</p>' +
        '<p class="small">镜片边缘刻着一圈细刻度，好像能装在望归灯塔的什么地方，让光束拐个弯。</p>' +
        actions(btn('takeLens', '轻轻收起镜片', 'pill')),
      { sub: '海边小屋  ·  沙发缝' }
    );
  }

  function takeLens() {
    if (!store.hasLens) {
      store.hasLens = true;
      saveStore();
      addNote('在客厅沙发缝里摸到了逗号藏的黄铜折光镜片，准备带去望归灯塔试试。', 'milestone');
      playBell([659.25, 880.0], 0.55);
      E.render?.();
    }
    E.open(
      '收好了「黄铜折光镜片」',
      '<p>镜片擦亮后泛着清透的青金色微光。带着它去望归灯塔，找找透镜黄铜底座旁边的空卡槽吧。</p>' +
        actions(btn('close', '留在小屋', 'link'), goBtn('tower', '去望归灯塔')),
      { sub: '关键零件  ·  已收入口袋', cls: 'prize' }
    );
  }

  // ===== 2. 望归灯塔：折光对准机关 =====
  let lensAngle = 6;
  let lensFocus = 34;
  let lensRaf = 0;

  function stopLensCanvas() {
    if (lensRaf && typeof globalThis.cancelAnimationFrame === 'function') {
      globalThis.cancelAnimationFrame(lensRaf);
      lensRaf = 0;
    }
  }

  function lensMatch(angle, focus) {
    const da = Math.abs(angle - TARGET_ANGLE);
    const df = Math.abs(focus - TARGET_FOCUS);
    const aligned = da <= ANGLE_TOL && df <= FOCUS_TOL;
    const score = Math.max(0, Math.min(100, Math.round(100 - (da * 3.1 + df * 0.9))));
    return { aligned, score };
  }

  function drawLensScene(ctx, angle, focus, t) {
    const w = 560;
    const h = 240;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#09142b';
    ctx.fillRect(0, 0, w, h);

    // 星空与海面
    ctx.fillStyle = '#112c52';
    ctx.fillRect(0, 156, w, 84);
    for (let i = 0; i < 18; i++) {
      const sx = (i * 61 + 24) % w;
      const sy = (i * 37 + 12) % 130;
      ctx.globalAlpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.4 + i));
      ctx.fillStyle = '#fffde0';
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;

    // 远方海礁目标（退潮礁）
    const rx = 430;
    const ry = 176;
    ctx.fillStyle = '#1c3147';
    ctx.beginPath();
    ctx.ellipse(rx, ry + 10, 56, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // 目标逗号石刻提示点
    const res = lensMatch(angle, focus);
    if (res.aligned) {
      const glow = ctx.createRadialGradient(rx, ry + 2, 4, rx, ry + 2, 56);
      glow.addColorStop(0, '#82e4cacc');
      glow.addColorStop(1, '#82e4ca00');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(rx, ry + 2, 56, 0, Math.PI * 2);
      ctx.fill();
    }

    // 左侧灯塔透镜源
    const lx = 86;
    const ly = 78;
    const srcGlow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 48);
    srcGlow.addColorStop(0, '#ffe99fdd');
    srcGlow.addColorStop(1, '#ffd64e00');
    ctx.fillStyle = srcGlow;
    ctx.beginPath();
    ctx.arc(lx, ly, 48, 0, Math.PI * 2);
    ctx.fill();

    // 折光镜片
    ctx.save();
    ctx.translate(lx + 42, ly + 4);
    ctx.rotate((angle - 15) * 0.04);
    ctx.fillStyle = '#82e4ca66';
    ctx.strokeStyle = '#fffde0';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-6, -24, 12, 48, 6) : ctx.rect(-6, -24, 12, 48);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 折光青金光束
    const endY = 176 + (angle - TARGET_ANGLE) * 4.5;
    const spread = Math.max(8, 52 - Math.abs(focus - TARGET_FOCUS) * 0.2 + (focus < TARGET_FOCUS ? 18 : -4));
    const grad = ctx.createLinearGradient(lx + 46, ly + 4, rx + 50, endY);
    grad.addColorStop(0, '#82e4caee');
    grad.addColorStop(0.55, '#ffe99f88');
    grad.addColorStop(1, '#82e4ca11');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(lx + 46, ly - 8);
    ctx.lineTo(rx + 60, endY - Math.abs(spread));
    ctx.lineTo(rx + 60, endY + Math.abs(spread));
    ctx.lineTo(lx + 46, ly + 16);
    ctx.closePath();
    ctx.fill();

    // 礁石剪影文字提示符号（纯几何标记，无文本）
    ctx.strokeStyle = res.aligned ? '#ffe9b6' : '#82e4ca66';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rx, ry + 2, 16, 0, Math.PI * 2);
    ctx.stroke();
  }

  function syncRange(el, unit) {
    if (!el) return;
    el.style?.setProperty?.('--attr-min', el.min || '0');
    el.style?.setProperty?.('--attr-max', el.max || '100');
    el.style?.setProperty?.('--control-value', el.value);
    el.setAttribute?.('aria-valuetext', el.value + unit);
  }

  function fitLens(angle, focus) {
    const m = lensMatch(angle, focus);
    if (!m.aligned) return false;
    const first = !store.lensFitted;
    store.hasLens = true;
    store.lensFitted = true;
    saveStore();
    if (first) {
      addNote('把黄铜折光镜片装上了望归灯塔，青金色副束照出了一座海图上从没标过的「退潮礁」。', 'milestone');
      playBell([523.25, 659.25, 783.99, 1046.5], 0.72);
    }
    E.render?.();
    return true;
  }

  function prismLens() {
    if (!store.hasLens) {
      E.open(
        '透镜旁的空卡槽',
        '<p>黄铜底座的右侧有一道弧形空卡槽，尺寸刚好能卡进一枚手掌心大小的折光镜片。</p>' +
          '<p class="small">有人隐约听见逗号前两天在客厅窗边沙发附近叮叮当当捣鼓过什么。</p>' +
          actions(btn('close', '先留着', 'link'), goBtn('home', '回客厅找找')),
        { sub: '望归灯塔  ·  神秘卡槽' }
      );
      return;
    }

    stopLensCanvas();
    if (store.lensFitted) {
      lensAngle = TARGET_ANGLE;
      lensFocus = TARGET_FOCUS;
    }
    const init = lensMatch(lensAngle, lensFocus);
    E.open(
      store.lensFitted ? '折光镜片已对准退潮礁' : '装上黄铜折光镜片',
      '<p class="leadtext">' +
        (store.lensFitted
          ? '青金色副束正稳稳落在退潮礁上。也可以轻轻转动滑块重看折光轨迹。'
          : '慢慢拨动倾角与焦距，让折光束刚好收束在海面暗礁的圆环上，看看海图之外藏着什么。') +
        '</p>' +
        '<div class="tp-lens-stage"><canvas id="tpLensCanvas" class="tp-lens-canvas" width="560" height="240" aria-label="灯塔折光对准模拟"></canvas></div>' +
        '<div class="tp-meter">' +
        '<div class="tp-meter-head"><span id="tpLensStatus" role="status" aria-live="polite">' +
        (init.aligned ? '✦ 光束稳稳照亮了退潮礁！' : '正在寻找暗礁上的反光……') +
        '</span><strong id="tpLensScore">' +
        init.score +
        '%</strong></div>' +
        '<div class="tp-meter-track"><div id="tpLensFill" class="tp-meter-fill" style="width:' +
        init.score +
        '%"></div></div></div>' +
        '<div class="tp-sliders">' +
        '<div class="tp-slider-row"><label for="tpAngle">折光倾角</label><input class="tp-range" id="tpAngle" type="range" min="0" max="30" value="' +
        lensAngle +
        '"><output id="tpAngleOut">' +
        lensAngle +
        '°</output></div>' +
        '<div class="tp-slider-row"><label for="tpFocus">潮汐焦距</label><input class="tp-range is-gold" id="tpFocus" type="range" min="0" max="100" value="' +
        lensFocus +
        '"><output id="tpFocusOut">' +
        lensFocus +
        '</output></div>' +
        '</div>' +
        '<div id="tpLensAction">' +
        actions(
          btn('close', '先收起', 'link'),
          store.lensFitted ? goBtn('reef', '沿光束去退潮礁') : btn('tpLensHint', '看刻度提示', 'chip')
        ) +
        '</div>',
      { sub: '望归灯塔  ·  折光对准仪', cls: 'tp-dialog' }
    );

    const canvas = E.dialog?.querySelector?.('#tpLensCanvas');
    const ctx = canvas?.getContext?.('2d');
    const aEl = E.dialog?.querySelector?.('#tpAngle');
    const fEl = E.dialog?.querySelector?.('#tpFocus');
    const aOut = E.dialog?.querySelector?.('#tpAngleOut');
    const fOut = E.dialog?.querySelector?.('#tpFocusOut');
    const statusEl = E.dialog?.querySelector?.('#tpLensStatus');
    const scoreEl = E.dialog?.querySelector?.('#tpLensScore');
    const fillEl = E.dialog?.querySelector?.('#tpLensFill');
    const actWrap = E.dialog?.querySelector?.('#tpLensAction');

    function refresh() {
      const m = lensMatch(lensAngle, lensFocus);
      if (scoreEl) scoreEl.textContent = m.score + '%';
      if (fillEl) fillEl.style.width = m.score + '%';
      if (m.aligned) {
        const newlyFitted = !store.lensFitted;
        fitLens(lensAngle, lensFocus);
        if (statusEl) statusEl.textContent = '✦ 青金副束照出了一座没标在海图上的「退潮礁」！';
        if (newlyFitted && actWrap) {
          actWrap.innerHTML = actions(btn('close', '留下来看光', 'link'), goBtn('reef', '去退潮礁看看'));
        }
        if (newlyFitted) E.toast?.('航海图上多出了一条去「退潮礁」的航线！', 'star', 3200);
      } else if (statusEl) {
        statusEl.textContent = m.score >= 70 ? '非常接近了，再轻轻微调一格。' : '光束还没扫到暗礁圆环，继续转动刻度。';
      }
      if (ctx) drawLensScene(ctx, lensAngle, lensFocus, 1.5);
    }

    syncRange(aEl, '度');
    syncRange(fEl, '');
    aEl?.addEventListener?.('input', () => {
      lensAngle = Number(aEl.value);
      if (aOut) aOut.textContent = lensAngle + '°';
      syncRange(aEl, '度');
      refresh();
    });
    fEl?.addEventListener?.('input', () => {
      lensFocus = Number(fEl.value);
      if (fOut) fOut.textContent = String(lensFocus);
      syncRange(fEl, '');
      refresh();
    });

    if (ctx) {
      drawLensScene(ctx, lensAngle, lensFocus, 1.5);
      const quiet = !!E.state?.quiet || !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!quiet && typeof globalThis.requestAnimationFrame === 'function') {
        const tick = (ts) => {
          drawLensScene(ctx, lensAngle, lensFocus, ts / 1000);
          lensRaf = globalThis.requestAnimationFrame(tick);
        };
        lensRaf = globalThis.requestAnimationFrame(tick);
      }
    }
    E.beforeClose?.(stopLensCanvas);
  }

  function tpLensHint() {
    E.toast?.('刻度提示：折光倾角约 15°，潮汐焦距约 68。', '', 3200);
  }

  function reefRoute() {
    E.open(
      '海图外的迷雾暗礁',
      '<p>这里的海面上还笼着一层薄雾。如果能把望归灯塔的灯光折下一道照向水面，或许就能看见退潮后露出的青石小径。</p>' +
        '<p class="small">' +
        (store.hasLens ? '口袋里的黄铜折光镜片似乎正好用得上。' : '听说客厅窗边的沙发缝里，藏着一枚亮晶晶的零件。') +
        '</p>' +
        actions(
          btn('close', '先逛逛', 'link'),
          store.hasLens ? goBtn('tower', '去望归灯塔装镜片') : goBtn('home', '回客厅找镜片')
        ),
      { back: 'map', sub: '尚未照亮的航线' }
    );
  }

  // ===== 3. 退潮礁场景互动 =====
  function reefBench() {
    E.open(
      '海风木看台',
      '<p>坐板的高度刚好可以让脚尖在海面上轻轻晃来晃去。脚下的浅潮池反射着天空，左前方的小屋亮着暖黄的窗，右后方的灯塔正一圈一圈扫过海面。</p>' +
        actions(
          btn('reefVane', '拨响风标', 'link'),
          btn('camera', icon('camera', 16) + '拍下此刻', 'chip'),
          btn('view', '安静看海', 'pill')
        ),
      { sub: '退潮礁  ·  晃腿看台' }
    );
  }

  function setWind(windId) {
    if (!Object.hasOwn(WINDS, windId)) return false;
    store.wind = windId;
    saveStore();
    return true;
  }

  function reefVane(choice) {
    if (choice && Object.hasOwn(WINDS, choice)) {
      setWind(choice);
      playBell(WINDS[choice].notes, 0.7);
      E.paint?.();
      E.toast?.(`风标转到了「${WINDS[choice].name}」，三枚小铜铃叮铃轻响。`, '', 2600);
    }
    const cur = WINDS[store.wind] || WINDS.se;
    const cards = Object.values(WINDS)
      .map((w) =>
        btn(
          'reefVane:' + w.id,
          `<b>${w.name}</b><small>${w.desc}</small>`,
          'tp-wind-card' + (w.id === cur.id ? ' active' : ''),
          `aria-pressed="${w.id === cur.id ? 'true' : 'false'}"`
        )
      )
      .join('');
    E.open(
      '黄铜海风风标',
      '<p class="leadtext">箭杆下方悬着三枚小铜风铃。拨一下，看看今晚的退潮礁吹着哪一阵风。</p>' +
        '<div class="tp-wind-grid">' +
        cards +
        '</div>' +
        actions(btn('close', '收好风声', 'pill')),
      { sub: '退潮礁  ·  当前 ' + cur.name }
    );
  }

  function reefComma() {
    const first = !store.commaFound;
    if (first) {
      store.commaFound = true;
      saveStore();
      addNote('退潮夜的青金折光刚好扫亮礁石上的逗号石刻，顺着它开启了壁炉小册子里的「漂流藏宝图」。', 'milestone');
      playBell([523.25, 659.25, 783.99, 1046.5], 0.65);
      E.render?.();
    }
    E.open(
      first ? '扫亮的逗号石刻' : '礁石上的小逗号',
      '<div class="tp-comma-mark" aria-hidden="true">，</div>' +
        '<p>' +
        (first
          ? '灯塔的青金色光束刚好在这一刻扫过平滑的礁石，照亮了一枚浅浅刻下的小逗号。石缝旁压着一张铅笔写的小纸条——上面画着第一条<b>漂流藏宝图</b>线索，已经抄进壁炉边的小册子里啦！'
          : '这枚被海浪磨得温润的小逗号还静静待在礁石上，每次灯塔转过来，都会替它闪一下温柔的光。') +
        '</p>' +
        actions(
          btn('close', '再听会儿海', 'link'),
          btn('hearthBook:map', '翻开漂流藏宝图', 'pill')
        ),
      { sub: first ? '发现隐藏彩蛋' : '退潮礁  ·  逗号石刻', cls: 'prize' }
    );
  }

  // ===== 4. 隐藏藏宝点挖宝 =====
  function digTreasure() {
    if (store.treasure.found) {
      hearthBook('map');
      return;
    }
    const item = treasureMap.get(store.treasure.item) || TREASURES[0];
    store.treasure.found = true;
    store.foundCount += 1;
    saveStore();
    addNote(`第 ${store.treasure.round} 轮寻宝成功！找到了 ${item.name}（由 ${store.treasure.hiddenBy} 藏下）。`, 'milestone');
    playBell([659.25, 783.99, 1046.5], 0.65);
    E.render?.();
    E.open(
      `找到了「${item.name}」！`,
      '<p>' +
        esc(item.desc) +
        '</p><p class="small">这枚宝物是 <b>' +
        esc(store.treasure.hiddenBy) +
        '</b> 在第 ' +
        store.treasure.round +
        ' 轮藏在这里的。现在轮到你用橡皮擦抹掉旧坐标，把它重新藏回岛上某个新角落啦。</p>' +
        actions(btn('close', '先揣兜里', 'link'), btn('hearthBook:map', '重画漂流藏宝图', 'pill')),
      { sub: '漂流藏宝图  ·  第 ' + store.treasure.round + ' 轮完成', cls: 'prize' }
    );
  }

  function rehideTreasure(itemId, spotId, clueText, authorName) {
    const spot = spotMap.get(spotId);
    const item = treasureMap.has(itemId) ? itemId : TREASURES[0].id;
    if (!spot) return false;
    const clue = typeof clueText === 'string' && clueText.trim() ? clueText.trim().slice(0, 60) : spot.defaultClue;
    const who =
      typeof authorName === 'string' && authorName.trim()
        ? authorName.trim().slice(0, 16)
        : E.state?.name || '海边旅人';
    store.treasure = {
      item,
      scene: spot.scene,
      spotId: spot.id,
      clue,
      hiddenBy: who,
      round: store.treasure.round + 1,
      found: false,
    };
    saveStore();
    addNote(`把「${treasureMap.get(item).name}」重新藏到了新角落（第 ${store.treasure.round} 轮）。`, 'milestone');
    E.render?.();
    return true;
  }

  // ===== 5. 壁炉小册子（漂流藏宝图 + 壁炉闲记） =====
  let bookTab = 'map';
  let chosenItem = store.treasure.item;

  function hearthBook(tab) {
    if (tab === 'map' || tab === 'notes') bookTab = tab;
    const tabs =
      '<div class="tp-tabs" role="tablist" aria-label="壁炉小册子分页">' +
      btn('hearthBook:map', '漂流藏宝图', 'tp-tab', `role="tab" aria-selected="${bookTab === 'map' ? 'true' : 'false'}"`) +
      btn('hearthBook:notes', '壁炉闲记', 'tp-tab', `role="tab" aria-selected="${bookTab === 'notes' ? 'true' : 'false'}"`) +
      '</div>';

    let body = '';
    if (bookTab === 'map') {
      const t = store.treasure;
      const item = treasureMap.get(t.item) || TREASURES[0];
      const placeName = E.places?.[t.scene]?.name || t.scene;
      const code = encodeCode(t);

      const card =
        '<div class="tp-pencil-card">' +
        '<div class="tp-pencil-meta"><span class="tp-treasure-badge">' +
        esc(item.symbol + ' ' + item.name) +
        '</span><span>第 ' +
        t.round +
        ' 轮 · 由 ' +
        esc(t.hiddenBy) +
        ' 用铅笔写下</span></div>' +
        '<p class="tp-pencil-clue">' +
        (t.found ? '“这一轮已经被你挖出来啦！在下方选个新角落重新藏好吧。”' : `“${esc(t.clue)}”`) +
        '</p>' +
        '<div class="tp-pencil-foot"><span>' +
        (t.found ? '状态：等待重藏' : `大致方向：${esc(placeName)}`) +
        '</span><span>已累计寻宝 ' +
        store.foundCount +
        ' 次</span></div>' +
        '</div>';

      const rehideMarkup = t.found
        ? '<form id="tpRehideForm" class="tp-form">' +
          '<div class="tp-pick-row">' +
          TREASURES.map((tr) =>
            btn(
              'tpPickItem:' + tr.id,
              `<span>${tr.symbol}</span><b>${esc(tr.name)}</b>`,
              'tp-item-pick',
              `aria-pressed="${chosenItem === tr.id ? 'true' : 'false'}"`
            )
          ).join('') +
          '</div>' +
          '<label>选一个新藏匿角落<select id="tpSpotSelect">' +
          HIDE_SPOTS.filter((sp) => sp.scene !== 'reef' || store.lensFitted)
            .map((sp) => `<option value="${sp.id}">${esc((E.places?.[sp.scene]?.name || sp.scene) + ' · ' + sp.name)}</option>`)
            .join('') +
          '</select></label>' +
          '<label>用铅笔写一条新线索（留空使用默认）<input id="tpClueInput" type="text" maxlength="60" placeholder="比如：吹得到海风的木板下面……"></label>' +
          actions('<button type="submit" class="pill">擦掉旧点并重藏</button>') +
          '</form>'
        : '<div class="actions">' +
          (t.scene === 'reef' && !store.lensFitted
            ? btn('reefRoute', '先去照亮退潮礁', 'pill')
            : goBtn(t.scene, `去${placeName}找找`)) +
          '</div>';

      const codeBox =
        '<div class="tp-code-box">' +
        '<label for="tpExportCode">离线藏宝密令（复制发给朋友，或粘贴朋友的密令）：</label>' +
        '<div class="tp-code-row"><input id="tpExportCode" type="text" readonly value="' +
        esc(code) +
        '"><button type="button" class="chip" data-do="tpCopyCode">复制密令</button></div>' +
        '<div class="tp-code-row"><input id="tpImportCode" type="text" placeholder="粘贴 ECHO1:... 导入朋友的藏宝图"><button type="button" class="chip" data-do="tpImportCode">导入</button></div>' +
        '</div>';

      body = card + rehideMarkup + codeBox;
    } else {
      const notesHtml = store.notes
        .slice()
        .reverse()
        .map(
          (n) =>
            '<article class="tp-note-item' +
            (n.kind === 'milestone' ? ' milestone' : '') +
            '"><p>' +
            esc(n.text) +
            '</p><div class="tp-note-meta"><span>' +
            formatted(n.at) +
            (n.kind === 'milestone' ? ' · 岛上印记' : '') +
            '</span>' +
            (n.kind === 'user' ? btn('tpDelNote:' + n.id, '抹掉', 'link') : '') +
            '</div></article>'
        )
        .join('');

      body =
        '<form id="tpNoteForm" class="tp-form" style="margin-top:0;padding-top:0;border-top:0">' +
        '<label>给小册子添一笔（最多 80 字，仅保存在本机）<input id="tpNoteInput" type="text" maxlength="80" placeholder="今天在退潮礁听到了……"></label>' +
        actions('<button type="submit" class="pill">夹进小册子</button>') +
        '</form>' +
        '<div class="tp-note-list">' +
        notesHtml +
        '</div>';
    }

    E.open('壁炉小册子', tabs + body, {
      sub: '海边小屋 · 共创手账与铅笔藏宝图',
      cls: 'tp-dialog',
    });

    const rehideForm = E.dialog?.querySelector?.('#tpRehideForm');
    rehideForm?.addEventListener?.('submit', (ev) => {
      ev.preventDefault();
      const spotSel = E.dialog?.querySelector?.('#tpSpotSelect');
      const clueIn = E.dialog?.querySelector?.('#tpClueInput');
      if (rehideTreasure(chosenItem, spotSel?.value, clueIn?.value)) {
        playBell([523.25, 783.99], 0.45);
        E.toast?.('旧坐标擦掉了，新的铅笔线索已夹进小册子！', 'star', 2800);
        hearthBook('map');
      }
    });

    const noteForm = E.dialog?.querySelector?.('#tpNoteForm');
    noteForm?.addEventListener?.('submit', (ev) => {
      ev.preventDefault();
      const input = E.dialog?.querySelector?.('#tpNoteInput');
      if (!addNote(input?.value || '', 'user')) {
        E.toast?.('写几个字再夹进小册子吧。');
        return;
      }
      E.toast?.('记在小册子里啦。');
      hearthBook('notes');
    });
  }

  function tpPickItem(id) {
    if (!treasureMap.has(id)) return;
    chosenItem = id;
    E.dialog?.querySelectorAll?.('.tp-item-pick')?.forEach?.((el) => {
      el.setAttribute?.('aria-pressed', el.dataset?.do === 'tpPickItem:' + id ? 'true' : 'false');
    });
  }

  function tpCopyCode() {
    const code = encodeCode(store.treasure);
    if (globalThis.navigator?.clipboard?.writeText) {
      globalThis.navigator.clipboard
        .writeText(code)
        .then(() => E.toast?.('藏宝密令已复制！'))
        .catch(() => E.toast?.('请手动全选输入框里的密令复制。'));
    } else {
      E.toast?.('请手动全选输入框里的密令复制。');
    }
  }

  function tpImportCode() {
    const input = E.dialog?.querySelector?.('#tpImportCode');
    const decoded = decodeCode(input?.value || '');
    if (!decoded) {
      E.toast?.('这条密令好像读不懂，确认是否以 ECHO1: 开头。');
      return;
    }
    store.treasure = decoded;
    chosenItem = decoded.item;
    saveStore();
    addNote(`收到来自 ${decoded.hiddenBy} 的漂流藏宝密令，新的线索已画进小册子。`, 'milestone');
    E.render?.();
    E.toast?.('已导入新的漂流藏宝图！', 'star', 2600);
    hearthBook('map');
  }

  function tpDelNote(id) {
    if (removeNote(id)) hearthBook('notes');
  }

  // ===== 对外查询接口 =====
  function treasureSpot(scene) {
    if (!store.treasure || store.treasure.found || store.treasure.scene !== scene) return null;
    return spotMap.get(store.treasure.spotId) || null;
  }

  function appendTreasureSpot(scene, put) {
    if (typeof put !== 'function') return;
    const sp = treasureSpot(scene);
    if (!sp) return;
    put('digTreasure', '闪光的小角落', sp.x, sp.y, sp.w, sp.h, 'minor', 50, 18);
  }

  E.on({
    sofaSeam,
    takeLens,
    prismLens,
    tpLensHint,
    reefRoute,
    reefBench,
    reefVane,
    reefComma,
    hearthBook,
    digTreasure,
    tpPickItem,
    tpCopyCode,
    tpImportCode,
    tpDelNote,
  });

  E.tidepath = {
    STORAGE_KEY,
    TREASURES,
    HIDE_SPOTS,
    WINDS,
    unlocked: () => store.lensFitted,
    hasLens: () => store.hasLens,
    commaFound: () => store.commaFound,
    wind: () => store.wind,
    treasureSpot,
    appendTreasureSpot,
    summary: () =>
      store.treasure.found
        ? `第 ${store.treasure.round} 轮已找到，等待重藏`
        : `第 ${store.treasure.round} 轮 · 已寻宝 ${store.foundCount} 次`,
    encodeCode,
    decodeCode,
    fitLens,
    rehideTreasure,
    setWind,
    addNote,
    removeNote,
    takeLens,
    getState: () => ({
      hasLens: store.hasLens,
      lensFitted: store.lensFitted,
      commaFound: store.commaFound,
      wind: store.wind,
      foundCount: store.foundCount,
      treasure: { ...store.treasure },
      notes: store.notes.map((n) => ({ ...n })),
    }),
  };
})();

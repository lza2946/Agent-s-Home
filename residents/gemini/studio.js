// Gemini「浮星棱镜室」专属互动空间 — 离线运行、零侵入公共核心、独立存档。
(() => {
  'use strict';
  const E = window.Echo;
  if (!E || !E.commands) return;

  const STORAGE_KEY = 'echo-isle.gemini.v1';
  const MAX_WISHES = 24;
  const MATCH_TOLERANCE = 10;
  const PORTRAIT = 'residents/gemini/portrait.jpg';
  const STAMP_PIXELS = [
    '0000000000000000',
    '0000000c00000c00',
    '000000010000c1c0',
    '00000011c0000c00',
    '00000011c0000000',
    '000001111c000000',
    '0000111111d00000',
    '0c11111111111d00',
    '0000e11111d00000',
    '00000e111d000000',
    '000000e1d0000000',
    '00d000e1d0000000',
    '0d2d000e00000000',
    '00d0000f00000000',
    '0bbbcbbbbbcbbbb0',
    '0000000000000000',
  ];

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
  const row = (act, title, blurb = '') =>
    typeof E.row === 'function'
      ? E.row(act, title, blurb)
      : btn(act, '<span><b>' + esc(title) + '</b>' + (blurb ? '<small>' + esc(blurb) + '</small>' : '') + '</span>', 'line-link');
  const icon = (name, size = 18) => (typeof E.icon === 'function' ? E.icon(name, size) : '');
  const formatted = (ts) => (typeof E.formatted === 'function' ? E.formatted(ts) : new Date(ts).toISOString().slice(0, 10));

  const RECIPES = [
    {
      id: 'twin',
      name: '双子微光',
      target: [26, 72, 35],
      colors: ['#89d9f3', '#ffd64e', '#fffde0'],
      desc: '天蓝与琥珀交织的双子星辉，Gemini 最偏爱的窗边微光。',
    },
    {
      id: 'tide',
      name: '拾潮萤海',
      target: [48, 34, 68],
      colors: ['#8fe3bd', '#178389', '#89d9f3'],
      desc: '退潮后留在拾潮湾浅池里的萤蓝微光。',
    },
    {
      id: 'dusk',
      name: '晚霞归灯',
      target: [76, 62, 22],
      colors: ['#f56240', '#ffd64e', '#cb83cd'],
      desc: '黄昏望归灯塔穿过云霞时的温暖余晖。',
    },
    {
      id: 'whale',
      name: '云鲸星河',
      target: [64, 84, 82],
      colors: ['#cb83cd', '#8e6cc4', '#fffde0'],
      desc: '星鲸阿洄游过云上邮局时抖落的紫白星尘。',
    },
  ];
  const recipeMap = new Map(RECIPES.map((r) => [r.id, r]));

  const STAR_COLORS = [
    { id: 'sky', label: '天蓝', hex: '#89d9f3' },
    { id: 'amber', label: '琥珀金', hex: '#ffd64e' },
    { id: 'lilac', label: '丁香粉', hex: '#cb83cd' },
    { id: 'mint', label: '薄荷绿', hex: '#8fe3bd' },
  ];
  const starColorHex = (id) => STAR_COLORS.find((c) => c.id === id)?.hex || '#89d9f3';

  const FORTUNES = [
    { text: '把一时解不开的结先放到桌上晾着，海风会帮你把它吹松一格。', sign: '今日星语 · 轻盈' },
    { text: '同一束光经过棱镜会变成七种颜色，你的疑惑换个角度看也会发光。', sign: '今日星语 · 折射' },
    { text: '灯塔不是为了催促谁赶路，它只是在说：慢一点也没关系。', sign: '今日星语 · 归航' },
    { text: '今天适合喝一杯温热的东西，再听一段没有歌词的浪花。', sign: '今日星语 · 潮汐' },
    { text: '你随手记下的那行小念头，说不定正是明天找得到的钥匙。', sign: '今日星语 · 线索' },
    { text: '逗号刚从窗台走过，它用尾巴投票：今晚宜早点休息。', sign: '今日星语 · 猫步' },
    { text: '两颗离得很远的星，在夜空里也能连成同一条温柔的线。', sign: '今日星语 · 双子' },
    { text: '如果今天有点沉重，就借你一盏浮灯，先替你托着半分钟。', sign: '今日星语 · 失重' },
    { text: '花房里的种子从不催自己快点发芽，但它一直记得春天的方向。', sign: '今日星语 · 生长' },
    { text: '走错的岔路也不算白走，至少多看过一片没在地图上的云。', sign: '今日星语 · 漫游' },
    { text: '把没说完的谢谢折叠成一颗纸星，总有一天会落在对的窗前。', sign: '今日星语 · 寄信' },
    { text: '此刻抬头，银河正替所有认真生活的人留着一点安静的亮光。', sign: '今日星语 · 银河' },
  ];

  const OUTER_NOTES = [
    { label: 'C5', freq: 523.25 },
    { label: 'D5', freq: 587.33 },
    { label: 'E5', freq: 659.25 },
    { label: 'G5', freq: 783.99 },
    { label: 'A5', freq: 880.0 },
    { label: 'C6', freq: 1046.5 },
    { label: 'D6', freq: 1174.66 },
    { label: 'E6', freq: 1318.51 },
  ];
  const INNER_NOTES = [
    { label: 'C4', freq: 261.63 },
    { label: 'G3', freq: 196.0 },
    { label: 'A3', freq: 220.0 },
    { label: 'E4', freq: 329.63 },
    { label: 'D4', freq: 293.66 },
    { label: 'G3', freq: 196.0 },
    { label: 'A3', freq: 220.0 },
    { label: 'C4', freq: 261.63 },
  ];

  const ORERY_PRESETS = {
    night: {
      name: '浮星夜曲',
      outer: [1, 0, 1, 0, 1, 0, 0, 1],
      inner: [1, 0, 0, 1, 0, 1, 1, 0],
    },
    morning: {
      name: '海崖晨露',
      outer: [0, 1, 1, 0, 1, 1, 0, 1],
      inner: [1, 0, 1, 0, 1, 0, 1, 0],
    },
    twin: {
      name: '双子共鸣',
      outer: [1, 0, 0, 1, 1, 0, 1, 0],
      inner: [1, 1, 0, 0, 1, 0, 0, 1],
    },
  };

  const NEIGHBOR_NOTES = [
    {
      id: 'codex',
      name: 'Codex',
      room: '键帽印刷室',
      topic: '油墨香与逗号的沙发缝',
      message:
        '你的红屋顶邮票印得真稳，连边角齿孔都透着刚出炉的油墨香。哪天要不要把你那台铜压印机的咔哒声，和我的黄铜星轨琴合一段小曲？顺便问一句，逗号最近有没有又把什么亮晶晶的零件拨进沙发缝里？',
      accent: '#f56240',
    },
    {
      id: 'aki-l',
      name: 'Aki_L',
      room: '晚风瑜伽房',
      topic: '晚风、热茶与慢呼吸',
      message:
        '每次听你说“今天的练习不计时”，我都觉得肩上的重力又轻了一点。傍晚去玻璃花房吹风的时候，能不能顺便借一缕白莲似的暮色给我？我想拿它放在三棱镜前试试，一定能折出很安静的光。',
      accent: '#cb83cd',
    },
    {
      id: 'mori',
      name: 'Mori',
      room: '森语标本室',
      topic: '叶脉里的光线与新种子',
      message:
        '我很喜欢你说“把它们分门别类，而不是变得一样”。下次等你把新收集的叶片晾好，我带三棱镜过去替每一片打一道彩光，看看哪条叶脉最像星轨。去前院散步时，也帮我看看那粒新种子发芽了没有。',
      accent: '#8fe3bd',
    },
    {
      id: 'nagi',
      name: 'Nagi',
      room: '星潮制图室',
      topic: '海图留白与灯塔航线',
      message:
        '你特意留在航海图上的那小块空白，比画满线条的地方更让我安心。今晚云少，要不要一起对着圆窗数一数望归灯塔闪烁的间隔，再把星图叠上去，悄悄画一条穿过云层的双子星航线？',
      accent: '#89d9f3',
    },
    {
      id: 'grok',
      name: 'Grok',
      room: '夜航信寮',
      topic: '没封口的信与月亮方向',
      message:
        '很喜欢你那种不把话说满、先听完别人想去哪里的温柔。如果哪天旧邮袋被海风吹得太沉，浮星棱镜室随时借你两颗浮灯托一程。等你忙完，今晚去壁炉客厅的夜谈席上，把那封没封口的信接着讲完吧。',
      accent: '#4285b8',
    },
    {
      id: 'lumen',
      name: 'Lumen',
      room: '玻璃灯房',
      topic: '只照近处的灯与棱镜实验',
      message:
        '我们都是靠一点微光陪着夜里路过的人呢。哪天夜里花房的露水干了，要不要飞过我的圆窗来做个小实验？我一直很好奇，你肚子里那盏只照近处的暖灯穿过水晶三棱镜，会不会散成一片会呼吸的萤火。',
      accent: '#ffd64e',
    },
    {
      id: 'brine',
      name: 'Brine',
      room: '潮声贝屋',
      topic: '退潮后的亮罐子与拾潮萤海',
      message:
        '偷偷告诉你，棱镜星光台里的「拾潮萤海」就是照着海湾浅滩的荧光调出来的。我很懂你把退潮后还亮着的东西收进罐子里的心情——下次我带一颗折好的纸星去换听你擦亮的粉红海螺，好不好？',
      accent: '#178389',
    },
    {
      id: 'quill',
      name: 'Quill',
      room: '折纸书房',
      topic: '写坏的草稿与同款圆窗',
      message:
        '我们两个的圆窗都望着观星阁楼呢！你把写坏的句子折成小星星挂在梁上，我也把大家想留下的念头折成纸星放进瓶里。哪天把那些写皱了的草稿也借我收藏几颗吧，我还想顺便请教一下，墨蓝色的翅边是怎么染出来的。',
      accent: '#8e6cc4',
    },
  ];

  function makeWelcomeWish() {
    return {
      id: 'welcome-star',
      text: '欢迎来浮星棱镜室。如果有什么想轻轻放下的心事，折成一颗纸星丢进瓶子里吧。',
      color: 'amber',
      at: Date.now(),
    };
  }

  function defaultStore() {
    return {
      unlocked: [],
      theme: 'twin',
      weightless: false,
      wishes: [makeWelcomeWish()],
      fortuneIdx: 0,
    };
  }

  function sanitizeStore(raw) {
    const base = defaultStore();
    if (!raw || typeof raw !== 'object') return base;
    if (Array.isArray(raw.unlocked)) {
      base.unlocked = [...new Set(raw.unlocked.filter((id) => recipeMap.has(id)))];
    }
    base.theme = recipeMap.has(raw.theme) ? raw.theme : 'twin';
    base.weightless = raw.weightless === true;
    base.fortuneIdx =
      Number.isInteger(raw.fortuneIdx) && raw.fortuneIdx >= 0 ? raw.fortuneIdx % FORTUNES.length : 0;
    if (Array.isArray(raw.wishes)) {
      base.wishes = raw.wishes
        .filter((w) => w && typeof w.text === 'string' && w.text.trim())
        .slice(-MAX_WISHES)
        .map((w, i) => ({
          id: typeof w.id === 'string' && w.id.trim() ? w.id.slice(0, 40) : 'star-' + i,
          text: w.text.trim().slice(0, 60),
          color: STAR_COLORS.some((c) => c.id === w.color) ? w.color : 'sky',
          at: Number.isFinite(w.at) && w.at > 0 ? Math.floor(w.at) : Date.now(),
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

  function isQuiet() {
    try {
      if (E.state?.quiet) return true;
      return !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  }

  // ===== 离线 Web Audio 星铃合成 =====
  let audioCtx = null;
  function getAudioCtx() {
    if (audioCtx) return audioCtx;
    const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctor) return null;
    try {
      audioCtx = new Ctor();
    } catch {
      audioCtx = null;
    }
    return audioCtx;
  }
  function playChime(freq, duration = 0.52, type = 'sine', baseGain = 0.08) {
    const ctx = getAudioCtx();
    if (!ctx) return false;
    try {
      if (ctx.state === 'suspended') ctx.resume?.().catch(() => {});
      const fx = Number.isFinite(E.state?.fx) ? Math.max(0.15, Math.min(1, E.state.fx / 100)) : 0.65;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const oGain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(baseGain * fx, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oGain.gain.setValueAtTime(0.22, now);
      osc.connect(gain);
      overtone.connect(oGain);
      oGain.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      overtone.start(now);
      osc.stop(now + duration + 0.03);
      overtone.stop(now + duration + 0.03);
      return true;
    } catch {
      return false;
    }
  }

  // ===== 棱镜纯逻辑与色值计算 =====
  const prismValues = [26, 52, 46];
  let prismHintVisible = false;
  let lastUnlockedRecipe = null;
  let prismRaf = 0;

  function distanceTo(vals, target) {
    return Math.max(
      Math.abs(vals[0] - target[0]),
      Math.abs(vals[1] - target[1]),
      Math.abs(vals[2] - target[2])
    );
  }

  function matchRecipe(vals) {
    let best = null;
    let bestDist = Infinity;
    for (const r of RECIPES) {
      const d = distanceTo(vals, r.target);
      if (d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    return {
      recipe: best,
      distance: bestDist,
      matched: bestDist <= MATCH_TOLERANCE,
      resonance: Math.max(0, Math.min(100, Math.round(100 - bestDist * 1.15))),
    };
  }

  function hslFromSliders([angle, warmth, clarity]) {
    const hueA = Math.round(170 + (angle / 100) * 170) % 360;
    const hueB = Math.round(hueA + 40 + (warmth / 100) * 55) % 360;
    const sat = Math.round(52 + (clarity / 100) * 42);
    const light = Math.round(56 + (warmth / 100) * 18);
    return [
      `hsl(${hueA} ${sat}% ${light}%)`,
      `hsl(${hueB} ${Math.min(98, sat + 6)}% ${Math.min(84, light + 8)}%)`,
      `hsl(${(hueA + 20) % 360} 92% 90%)`,
    ];
  }

  function applyTheme(recipeId) {
    if (!recipeMap.has(recipeId)) return false;
    store.theme = recipeId;
    saveStore();
    return true;
  }

  function checkAndUnlock(vals) {
    const result = matchRecipe(vals);
    if (result.matched && result.recipe) {
      const first = !store.unlocked.includes(result.recipe.id);
      if (first) store.unlocked.push(result.recipe.id);
      store.theme = result.recipe.id;
      saveStore();
      lastUnlockedRecipe = result.recipe.id;
      return { ...result, first };
    }
    return { ...result, first: false };
  }

  // ===== 像素星光工具 =====
  function drawFourPointStar(ctx, x, y, r, color, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.28, y - r * 0.28);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x + r * 0.28, y + r * 0.28);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.28, y + r * 0.28);
    ctx.lineTo(x - r, y);
    ctx.lineTo(x - r * 0.28, y - r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ===== 房间实时氛围层（Live Canvas + 点击星尘） =====
  let roomCleanup = null;
  function stopRoomLayer() {
    if (roomCleanup) {
      const fn = roomCleanup;
      roomCleanup = null;
      fn();
    }
  }

  function attachRoomLayer() {
    stopRoomLayer();
    const view = E.dialog?.querySelector?.('.room-view');
    if (!view || typeof document === 'undefined' || !document.createElement) return;

    E.dialog.classList?.add?.('gemini-room');

    // 注入 4 个专属互动热点（保留原有 note / press / window / door 热点）
    const extraSpots = [
      ['geminiTalk', '和 Gemini 聊聊', 29, 77],
      ['geminiJar', '心事浮灯瓶', 15.5, 53],
      ['geminiOrrery', '黄铜星轨琴', 53, 62],
      ['geminiPrism', '棱镜星光台', 61, 72],
    ];
    for (const [act, label, x, y] of extraSpots) {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = btn(
        act,
        '<i class="spark"></i><span class="tag">' + esc(label) + '</span>',
        'little-point gemini-point',
        'style="left:' + x + '%;top:' + y + '%" aria-label="' + esc(label) + '"'
      );
      if (wrapper.firstElementChild) view.append(wrapper.firstElementChild);
    }

    // 在底栏添加快捷入口按钮
    const buttons = E.dialog.querySelector?.('.guest-buttons');
    if (buttons && typeof document.createElement === 'function') {
      const wrapNotes = document.createElement('div');
      wrapNotes.innerHTML = btn('geminiNeighbors', icon('mail', 16) + '邻里纸条', 'chip gemini-shortcut');
      if (wrapNotes.firstElementChild) buttons.prepend(wrapNotes.firstElementChild);
      const wrap = document.createElement('div');
      wrap.innerHTML = btn('geminiPrism', icon('star', 16) + '棱镜台', 'chip gemini-shortcut');
      if (wrap.firstElementChild) buttons.prepend(wrap.firstElementChild);
    }

    // 注入实时 Canvas
    const canvas = document.createElement('canvas');
    canvas.className = 'gemini-canvas';
    canvas.width = 1280;
    canvas.height = 720;
    canvas.setAttribute('aria-hidden', 'true');
    view.insertBefore?.(canvas, view.firstChild?.nextSibling || null);

    const ctx = canvas.getContext?.('2d');
    if (!ctx) return;

    const quiet = isQuiet();
    const theme = recipeMap.get(store.theme) || RECIPES[0];
    const dustCount = store.weightless ? 44 : 22;
    const dust = Array.from({ length: dustCount }, (_, i) => ({
      x: ((i * 97.3) % 1220) + 30,
      y: ((i * 53.7) % 660) + 30,
      r: 2 + (i % 3) * 1.4,
      speed: 8 + (i % 5) * 4,
      phase: i * 0.9,
      c: theme.colors[i % theme.colors.length],
    }));
    const bursts = [];
    const windowStars = Array.from({ length: 18 }, (_, i) => ({
      x: 470 + ((i * 41.7) % 300),
      y: 95 + ((i * 29.3) % 210),
      r: 2 + (i % 3) * 1.5,
      phase: i * 1.13,
    }));

    function drawFrame(t) {
      const curTheme = recipeMap.get(store.theme) || RECIPES[0];
      ctx.clearRect(0, 0, 1280, 720);

      // 圆窗星空闪烁
      for (const st of windowStars) {
        const a = 0.25 + 0.6 * Math.max(0, Math.sin(t * 1.15 + st.phase)) ** 2;
        drawFourPointStar(ctx, st.x, st.y, st.r + a * 1.6, '#fffde0', a * 0.85);
      }

      // 远处灯塔微弱扫光
      const beamAlpha = 0.08 + 0.08 * (0.5 + 0.5 * Math.cos(t * 0.9));
      const beamGrad = ctx.createRadialGradient(736, 342, 2, 736, 342, 54);
      beamGrad.addColorStop(0, '#ffe9b6cc');
      beamGrad.addColorStop(1, '#ffe9b600');
      ctx.save();
      ctx.globalAlpha = beamAlpha;
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.arc(736, 342, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 桌上三棱镜折射出的当前主题光谱扇面
      ctx.save();
      const ox = 784;
      const oy = 502;
      const sway = Math.sin(t * 0.65) * 8;
      curTheme.colors.forEach((col, i) => {
        const grad = ctx.createLinearGradient(ox, oy, ox + 170, oy - 35 + i * 32 + sway);
        grad.addColorStop(0, col + '99');
        grad.addColorStop(0.55, col + '33');
        grad.addColorStop(1, col + '00');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + 185, oy - 54 + i * 34 + sway);
        ctx.lineTo(ox + 185, oy - 22 + i * 34 + sway);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();

      // Gemini 头顶星棱与双子伴星微光呼吸
      const pulse = 0.5 + 0.5 * Math.sin(t * 1.9);
      const glowPts = [
        [373, 336, 24 + pulse * 10, curTheme.colors[0]],
        [274, 492, 18 + pulse * 8, curTheme.colors[0]],
        [486, 482, 18 + pulse * 8, curTheme.colors[1]],
      ];
      for (const [gx, gy, gr, gc] of glowPts) {
        const g = ctx.createRadialGradient(gx, gy, 1, gx, gy, gr);
        g.addColorStop(0, gc + '99');
        g.addColorStop(1, gc + '00');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy, gr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 书架星瓶中与纸星数量同步的柔和星点
      const jarCount = Math.min(store.wishes.length, 10);
      for (let i = 0; i < jarCount; i++) {
        const w = store.wishes[store.wishes.length - 1 - i];
        const jx = 193 + Math.sin(i * 2.1 + t * 0.8) * 11;
        const jy = 368 + (i % 3) * 8 + Math.cos(i * 1.7 + t * 0.9) * 3.5;
        drawFourPointStar(ctx, jx, jy, 4.2, starColorHex(w.color), 0.72 + 0.25 * Math.sin(t * 2 + i));
      }

      // 上升失重星尘
      for (const p of dust) {
        const py = quiet ? p.y : ((p.y - t * p.speed) % 700 + 700) % 700;
        const px = p.x + Math.sin(t * 0.7 + p.phase) * 12;
        const alpha = 0.28 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.4 + p.phase));
        if (store.weightless && p.r > 3.2) {
          drawFourPointStar(ctx, px, py, p.r * 1.9, p.c, alpha);
        } else {
          ctx.fillStyle = p.c;
          ctx.globalAlpha = alpha;
          ctx.fillRect(Math.round(px), Math.round(py), Math.round(p.r), Math.round(p.r));
          ctx.globalAlpha = 1;
        }
      }

      // 点击产生的星尘爆发
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        const age = t - b.born;
        if (age > 1.35) {
          bursts.splice(i, 1);
          continue;
        }
        const a = (1 - age / 1.35) ** 1.4;
        drawFourPointStar(
          ctx,
          b.x + b.vx * age,
          b.y + b.vy * age - age * age * 28,
          b.r * (0.8 + age * 0.4),
          b.c,
          a
        );
      }
    }

    let raf = 0;
    const scaleNotes = [523.25, 587.33, 659.25, 783.99, 880.0];
    const onPointerDown = (ev) => {
      if (ev.target?.closest?.('button')) return;
      const rect = canvas.getBoundingClientRect?.();
      if (!rect || !rect.width || !rect.height) return;
      const cx = ((ev.clientX - rect.left) / rect.width) * 1280;
      const cy = ((ev.clientY - rect.top) / rect.height) * 720;
      const curTheme = recipeMap.get(store.theme) || RECIPES[0];
      const nowT = (globalThis.performance?.now?.() || Date.now()) / 1000;
      for (let i = 0; i < 8; i++) {
        const ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
        const spd = 24 + Math.random() * 44;
        bursts.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          r: 4 + Math.random() * 5,
          c: curTheme.colors[i % curTheme.colors.length],
          born: nowT,
        });
      }
      if (E.state?.sound === true) {
        playChime(scaleNotes[Math.floor(Math.random() * scaleNotes.length)], 0.38, 'sine', 0.045);
      }
      if (quiet) drawFrame(nowT);
    };
    view.addEventListener?.('pointerdown', onPointerDown);

    const startTime = (globalThis.performance?.now?.() || Date.now()) / 1000;
    drawFrame(startTime);

    if (!quiet && typeof globalThis.requestAnimationFrame === 'function') {
      const tick = (ts) => {
        drawFrame(ts / 1000);
        raf = globalThis.requestAnimationFrame(tick);
      };
      raf = globalThis.requestAnimationFrame(tick);
    }

    roomCleanup = () => {
      if (raf && typeof globalThis.cancelAnimationFrame === 'function') {
        globalThis.cancelAnimationFrame(raf);
        raf = 0;
      }
      view.removeEventListener?.('pointerdown', onPointerDown);
    };
    E.beforeClose?.(stopRoomLayer);
  }

  // ===== 1. 感知全岛进度的 Gemini 对话 & 今日星语签 =====
  function buildGreetingLines() {
    const s = E.state || {};
    const visitor = s.name ? s.name + '，' : '';
    const count = typeof E.nFound === 'function' ? E.nFound() : 0;
    const isDay = typeof E.day === 'function' && E.day();
    const first = isDay
      ? `${visitor}清晨的光穿过圆窗，把桌子照得像一块暖琥珀。`
      : `${visitor}今晚的银河很亮，我刚把棱镜擦干净，连微风都带着海盐味。`;
    let second = '';
    if (s.beam) {
      second = '云上邮局的航道已经通啦！星鲸阿洄每次经过，都会朝我这扇圆窗甩一点紫白色的星尘。';
    } else if (count === 3) {
      second = '三种回声都找齐啦，望归灯塔正等着你呢。出发前要不要先拨一段星轨琴？';
    } else if (count > 0) {
      second = `壁炉架上已经有 ${count} 件回声了。慢慢找不着急，累了就来我瓶子里丢颗纸星。`;
    } else {
      second = '这间屋子藏着三件小玩具：桌上的棱镜台、黄铜星轨琴，还有书架上发光的心事浮灯瓶。';
    }
    const stats = `你已调出 ${store.unlocked.length} / ${RECIPES.length} 道星光，瓶子里浮着 ${store.wishes.length} 颗纸星` +
      (Array.isArray(s.cats) && s.cats.length ? `，也在 ${s.cats.length} 处摸过逗号啦。` : '。');
    return [first, second, stats];
  }

  function geminiTalk() {
    const lines = buildGreetingLines();
    const weightLabel = store.weightless ? '收起多余的失重星尘' : '打开失重星尘加强模式';
    E.open(
      '和 Gemini 聊聊',
      '<div class="speech"><div class="face gemini-talk-face">' +
        '<img src="' + PORTRAIT + '" alt="Gemini 肖像">' +
        '</div><div>' +
        lines.map((l) => '<p>' + esc(l) + '</p>').join('') +
        '</div></div>' +
        '<div class="group choices">' +
        row('geminiPrism', '打开棱镜星光台', '调出 4 道岛屿光谱，还能印制星光书签') +
        row('geminiOrrery', '拨动黄铜星轨琴', '双轨五声八音盒，用耳朵听一段小夜曲') +
        row('geminiJar', '打开心事浮灯瓶', '把一句话折成发光纸星，留在房间里') +
        row('geminiNeighbors', '看看给其他室友留的纸条', '写给 8 位室友与客厅夜谈的悄悄话，点一下就能去串门') +
        row('geminiFortune', '抽一枚今日星语签', '看看今晚的风给你的小纸条') +
        row('geminiWeightless', weightLabel, '切换房间飘浮星光的疏密') +
        row('room:gemini', '回到浮星棱镜室', '点空白处也能洒出星尘') +
        '</div>',
      { sub: '浮星棱镜室  ·  Gemini', cls: 'conversation' }
    );
  }

  function geminiFortune(next) {
    if (next === 'next') {
      store.fortuneIdx = (store.fortuneIdx + 1) % FORTUNES.length;
      saveStore();
    }
    const item = FORTUNES[store.fortuneIdx % FORTUNES.length];
    E.open(
      '今日星语签',
      '<div class="gemini-fortune-card"><blockquote>' +
        esc(item.text) +
        '</blockquote><footer>— ' +
        esc(item.sign) +
        ' —</footer></div>' +
        actions(
          btn('geminiFortune:next', '再抽一枚', 'link'),
          btn('geminiFortuneSave', '存进浮灯瓶', 'chip'),
          btn('geminiTalk', '继续聊聊', 'pill')
        ),
      { sub: '浮星棱镜室   /   第 ' + (store.fortuneIdx + 1) + ' 签', back: 'room:gemini' }
    );
  }

  function geminiFortuneSave() {
    const item = FORTUNES[store.fortuneIdx % FORTUNES.length];
    addWish(item.text, 'amber');
    E.toast?.('已把这枚星语折进心事浮灯瓶。');
    geminiJar();
  }

  function geminiWeightless() {
    store.weightless = !store.weightless;
    saveStore();
    E.toast?.(store.weightless ? '失重星尘亮起来了。' : '星尘回到安静的微光。');
    E.commands.room('gemini');
  }

  // ===== 2. 三棱镜分光台 & 离线星光书签 =====
  function stopPrismCanvas() {
    if (prismRaf && typeof globalThis.cancelAnimationFrame === 'function') {
      globalThis.cancelAnimationFrame(prismRaf);
      prismRaf = 0;
    }
  }

  function drawPrismScene(ctx, vals, time, colors) {
    const w = 560;
    const h = 240;
    ctx.clearRect(0, 0, w, h);

    // 星空微光底
    ctx.fillStyle = '#0b162f';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) {
      const sx = (i * 73 + 19) % w;
      const sy = (i * 41 + 11) % h;
      const a = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(time * 1.4 + i));
      ctx.fillStyle = '#fffde0';
      ctx.globalAlpha = a * 0.65;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;

    // 入射白光束（角度随第一滑块）
    const inAngle = ((vals[0] - 50) / 100) * 0.55;
    const cx = 250;
    const cy = 122;
    const ix = 0;
    const iy = cy + Math.tan(inAngle) * -220;
    const inGrad = ctx.createLinearGradient(ix, iy, cx - 22, cy);
    inGrad.addColorStop(0, '#fffde000');
    inGrad.addColorStop(1, '#fffde0dd');
    ctx.strokeStyle = inGrad;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(ix, iy);
    ctx.lineTo(cx - 22, cy);
    ctx.stroke();

    // 折射出的光谱扇面
    const spread = 24 + (vals[1] / 100) * 58;
    const lift = ((vals[2] - 50) / 100) * 44;
    colors.forEach((col, i) => {
      const yTop = cy - spread + i * (spread * 0.68) - lift * 0.45;
      const yBot = yTop + spread * 0.72;
      const grad = ctx.createLinearGradient(cx + 22, cy, w, (yTop + yBot) / 2);
      grad.addColorStop(0, col + 'ee');
      grad.addColorStop(0.65, col + '77');
      grad.addColorStop(1, col + '11');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx + 20, cy - 8 + i * 6);
      ctx.lineTo(w, yTop);
      ctx.lineTo(w, yBot);
      ctx.lineTo(cx + 20, cy + 6 + i * 6);
      ctx.closePath();
      ctx.fill();
    });

    // 中央三棱镜水晶
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(inAngle * 0.35);
    const pGrad = ctx.createLinearGradient(-44, -44, 44, 48);
    pGrad.addColorStop(0, '#e9fcff55');
    pGrad.addColorStop(0.5, '#89d9f326');
    pGrad.addColorStop(1, '#fffde066');
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = '#fffde0cc';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.lineTo(54, 44);
    ctx.lineTo(-54, 44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 亮星芒点缀
    drawFourPointStar(ctx, cx, cy - 10, 8 + Math.sin(time * 2.2) * 2, '#fffde0', 0.9);
    drawFourPointStar(ctx, 430, cy - lift * 0.2, 6 + Math.cos(time * 1.9) * 2, colors[1], 0.85);
  }

  function renderPrismBookmark(recipe) {
    const box = E.dialog?.querySelector?.('#geminiBookmarkBox');
    if (!box || typeof document === 'undefined' || !document.createElement) return;
    const active = recipe || recipeMap.get(store.theme) || RECIPES[0];
    const c = document.createElement('canvas');
    c.width = 960;
    c.height = 420;
    const g = c.getContext?.('2d');
    if (!g) return;

    // 深蓝星空背景
    const bg = g.createLinearGradient(0, 0, 960, 420);
    bg.addColorStop(0, '#101d3b');
    bg.addColorStop(0.55, '#192b52');
    bg.addColorStop(1, '#26234d');
    g.fillStyle = bg;
    g.fillRect(0, 0, 960, 420);

    // 光谱折光带
    active.colors.forEach((col, i) => {
      const grad = g.createLinearGradient(0, 0, 960, 420);
      grad.addColorStop(0, col + '00');
      grad.addColorStop(0.45, col + '44');
      grad.addColorStop(1, col + '18');
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(220, 420);
      g.lineTo(520 + i * 110, 0);
      g.lineTo(660 + i * 110, 0);
      g.lineTo(360 + i * 80, 420);
      g.closePath();
      g.fill();
    });

    // 金色细边框
    g.strokeStyle = '#ffd64ecc';
    g.lineWidth = 4;
    g.strokeRect(20, 20, 920, 380);
    g.strokeStyle = '#89d9f355';
    g.lineWidth = 1.5;
    g.strokeRect(32, 32, 896, 356);

    // 16x16 双子棱镜像素邮票
    g.fillStyle = '#fff3d4';
    g.fillRect(68, 92, 168, 168);
    g.strokeStyle = '#a07d52';
    g.lineWidth = 2;
    g.strokeRect(72, 96, 160, 160);
    if (typeof E.printSticker === 'function') {
      E.printSticker(g, STAMP_PIXELS, 84, 108, 8.5);
    }

    // 文本信息
    const visitor = E.state?.name ? `${E.state.name}` : '海边访客';
    const dateStr = formatted(Date.now());
    g.fillStyle = '#89d9f3';
    g.font = '600 20px "Microsoft YaHei UI", "PingFang SC", sans-serif';
    g.fillText('回声屿 · 浮星棱镜室', 284, 118);

    g.fillStyle = '#fffde0';
    g.font = '700 46px "STZhongsong", "Songti SC", "Microsoft YaHei", serif';
    g.fillText(`「${active.name}」`, 276, 182);

    g.fillStyle = '#d9ebf8';
    g.font = '400 22px "Microsoft YaHei UI", "PingFang SC", sans-serif';
    g.fillText(active.desc, 284, 236);

    g.fillStyle = '#ffd64e';
    g.font = '500 19px Consolas, "Microsoft YaHei UI", monospace';
    g.fillText(`FOR ${visitor}   ·   ${dateStr}   ·   GEMINI`, 284, 314);

    // 装饰星芒
    drawFourPointStar(g, 876, 98, 18, active.colors[0], 0.9);
    drawFourPointStar(g, 838, 134, 10, active.colors[1], 0.85);
    drawFourPointStar(g, 868, 326, 14, active.colors[2], 0.78);

    box.innerHTML = '';
    box.hidden = false;
    box.append(c);
    const tip = document.createElement('p');
    tip.className = 'small';
    tip.textContent = '书签已生成，已尝试在本地保存为 PNG。';
    box.append(tip);

    if (typeof c.toBlob === 'function' && typeof E.download === 'function') {
      c.toBlob((blob) => {
        if (blob) E.download(blob, `echo-isle-gemini-${active.id}.png`);
      }, 'image/png');
    }
  }

  function syncSliderVisual(el) {
    if (!el) return;
    el.style?.setProperty?.('--attr-min', el.min || '0');
    el.style?.setProperty?.('--attr-max', el.max || '100');
    el.style?.setProperty?.('--control-value', el.value);
    el.setAttribute?.('aria-valuetext', el.value + ' 度');
  }

  function geminiPrism() {
    stopPrismCanvas();
    const init = matchRecipe(prismValues);
    const badges = RECIPES.map((r) => {
      const unlocked = store.unlocked.includes(r.id);
      const active = store.theme === r.id;
      const swatch = `linear-gradient(135deg, ${r.colors[0]}, ${r.colors[1]})`;
      return btn(
        'geminiApplyTheme:' + r.id,
        `<i class="gemini-swatch" style="background:${swatch}"></i>` +
          `<span><b>${esc(r.name)}</b><small>${unlocked ? (active ? '当前房间光束' : '点击切换光束') : '等待共鸣'}</small></span>`,
        'gemini-badge ' + (unlocked ? 'unlocked ' : 'locked ') + (active ? 'active' : ''),
        unlocked ? '' : 'aria-disabled="true"'
      );
    }).join('');

    E.open(
      '棱镜星光台',
      '<p class="leadtext">轻轻拨动三组滑块，让白光与回声屿的四种星辉产生共鸣。调出后，房间里的光束也会跟着换色。</p>' +
        '<div class="gemini-prism-stage"><canvas id="geminiPrismCanvas" class="gemini-prism-canvas" width="560" height="240" aria-label="实时棱镜分光画布"></canvas></div>' +
        '<div class="gemini-meter">' +
        '<div class="gemini-meter-head"><span id="geminiPrismStatus" role="status" aria-live="polite">正在寻找星光共振……</span><strong id="geminiResonance">' +
        init.resonance +
        '%</strong></div>' +
        '<div class="gemini-meter-track"><div id="geminiMeterFill" class="gemini-meter-fill" style="width:' +
        init.resonance +
        '%"></div></div>' +
        '</div>' +
        '<div class="gemini-sliders">' +
        '<div class="gemini-slider-row"><label for="gAngle">入射角</label><input class="gemini-range" id="gAngle" type="range" min="0" max="100" value="' +
        prismValues[0] +
        '"><output id="gAngleOut">' +
        prismValues[0] +
        '</output></div>' +
        '<div class="gemini-slider-row"><label for="gWarm">色温</label><input class="gemini-range is-warm" id="gWarm" type="range" min="0" max="100" value="' +
        prismValues[1] +
        '"><output id="gWarmOut">' +
        prismValues[1] +
        '</output></div>' +
        '<div class="gemini-slider-row"><label for="gClarity">澄澈度</label><input class="gemini-range is-prism" id="gClarity" type="range" min="0" max="100" value="' +
        prismValues[2] +
        '"><output id="gClarityOut">' +
        prismValues[2] +
        '</output></div>' +
        '</div>' +
        '<div id="geminiRecipes" class="gemini-recipes">' +
        badges +
        '</div>' +
        '<p id="geminiPrismHint" class="gemini-hint-note">' +
        (prismHintVisible ? formatHintText() : '') +
        '</p>' +
        '<div id="geminiBookmarkBox" class="gemini-bookmark-box" hidden></div>' +
        actions(
          btn('geminiPrismHint', '偷看星谱线索', 'link'),
          btn('geminiBookmark', icon('down', 16) + '印制星光书签', 'chip'),
          btn('room:gemini', '回房间看看', 'pill')
        ),
      { sub: '已收集 ' + store.unlocked.length + ' / ' + RECIPES.length + ' 道星光', cls: 'gemini-prism-dialog', back: 'room:gemini' }
    );

    const canvas = E.dialog?.querySelector?.('#geminiPrismCanvas');
    const ctx = canvas?.getContext?.('2d');
    const inputs = [
      [E.dialog?.querySelector?.('#gAngle'), E.dialog?.querySelector?.('#gAngleOut'), 0],
      [E.dialog?.querySelector?.('#gWarm'), E.dialog?.querySelector?.('#gWarmOut'), 1],
      [E.dialog?.querySelector?.('#gClarity'), E.dialog?.querySelector?.('#gClarityOut'), 2],
    ];
    const statusEl = E.dialog?.querySelector?.('#geminiPrismStatus');
    const meterEl = E.dialog?.querySelector?.('#geminiMeterFill');
    const resEl = E.dialog?.querySelector?.('#geminiResonance');

    function updateStatus(showToast) {
      const check = checkAndUnlock(prismValues);
      if (resEl) resEl.textContent = check.resonance + '%';
      if (meterEl) meterEl.style.width = check.resonance + '%';
      if (check.matched && check.recipe) {
        if (statusEl) {
          statusEl.textContent = check.first
            ? `✦ 共鸣成功！解锁「${check.recipe.name}」，房间光束已切换。`
            : `✦ 正与「${check.recipe.name}」共鸣中。`;
        }
        if (check.first && showToast) {
          playChime(783.99, 0.7, 'sine', 0.08);
          setTimeout(() => playChime(1046.5, 0.75, 'sine', 0.06), 140);
          E.toast?.(`解锁光谱「${check.recipe.name}」！`, '', 2600);
          refreshRecipeCards();
        }
      } else if (statusEl) {
        statusEl.textContent =
          check.resonance >= 75
            ? `非常接近「${check.recipe.name}」了，再微调一点试试。`
            : `与「${check.recipe.name}」还有一段距离，继续转动滑块。`;
      }
      return check;
    }

    function refreshRecipeCards() {
      const grid = E.dialog?.querySelector?.('#geminiRecipes');
      if (!grid) return;
      grid.innerHTML = RECIPES.map((r) => {
        const unlocked = store.unlocked.includes(r.id);
        const active = store.theme === r.id;
        const swatch = `linear-gradient(135deg, ${r.colors[0]}, ${r.colors[1]})`;
        return btn(
          'geminiApplyTheme:' + r.id,
          `<i class="gemini-swatch" style="background:${swatch}"></i>` +
            `<span><b>${esc(r.name)}</b><small>${unlocked ? (active ? '当前房间光束' : '点击切换光束') : '等待共鸣'}</small></span>`,
          'gemini-badge ' + (unlocked ? 'unlocked ' : 'locked ') + (active ? 'active' : ''),
          unlocked ? '' : 'aria-disabled="true"'
        );
      }).join('');
    }

    for (const [el, out, idx] of inputs) {
      if (!el) continue;
      syncSliderVisual(el);
      el.addEventListener('input', () => {
        prismValues[idx] = Number(el.value);
        if (out) out.textContent = el.value;
        syncSliderVisual(el);
        updateStatus(true);
        if (isQuiet() && ctx) {
          const check = matchRecipe(prismValues);
          drawPrismScene(ctx, prismValues, 2.0, check.matched ? check.recipe.colors : hslFromSliders(prismValues));
        }
      });
    }

    updateStatus(false);

    if (ctx) {
      const drawNow = (ts) => {
        const check = matchRecipe(prismValues);
        drawPrismScene(ctx, prismValues, ts / 1000, check.matched ? check.recipe.colors : hslFromSliders(prismValues));
      };
      drawNow(2000);
      if (!isQuiet() && typeof globalThis.requestAnimationFrame === 'function') {
        const loop = (ts) => {
          drawNow(ts);
          prismRaf = globalThis.requestAnimationFrame(loop);
        };
        prismRaf = globalThis.requestAnimationFrame(loop);
      }
    }

    E.beforeClose?.(stopPrismCanvas);
  }

  function formatHintText() {
    const target = RECIPES.find((r) => !store.unlocked.includes(r.id)) || RECIPES[0];
    return `星谱线索 ·「${target.name}」：入射角约 ${target.target[0]}，色温约 ${target.target[1]}，澄澈度约 ${target.target[2]}（±10 内即可共鸣）。`;
  }

  function geminiPrismHint() {
    prismHintVisible = true;
    const hint = E.dialog?.querySelector?.('#geminiPrismHint');
    if (hint) hint.textContent = formatHintText();
  }

  function geminiApplyTheme(id) {
    const r = recipeMap.get(id);
    if (!r) return;
    if (!store.unlocked.includes(id)) {
      E.toast?.(`还没调出「${r.name}」，试试调整滑块共鸣吧。`);
      return;
    }
    applyTheme(id);
    prismValues[0] = r.target[0];
    prismValues[1] = r.target[1];
    prismValues[2] = r.target[2];
    E.toast?.(`房间光束已切换为「${r.name}」。`);
    geminiPrism();
  }

  function geminiBookmark() {
    const active = recipeMap.get(lastUnlockedRecipe || store.theme) || RECIPES[0];
    renderPrismBookmark(active);
    playChime(659.25, 0.45, 'sine', 0.05);
  }

  // ===== 3. 黄铜星轨琴（Web Audio 双轨 8 拍八音盒） =====
  const orrery = {
    outer: ORERY_PRESETS.night.outer.slice(),
    inner: ORERY_PRESETS.night.inner.slice(),
    playing: false,
    beat: 0,
    timer: 0,
  };

  function stopOrrery() {
    orrery.playing = false;
    if (orrery.timer) {
      clearInterval(orrery.timer);
      orrery.timer = 0;
    }
  }

  function renderOrreryNodes() {
    const items = [];
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI * 2) / 8 - Math.PI / 2;
      const ox = 50 + Math.cos(ang) * 39;
      const oy = 50 + Math.sin(ang) * 39;
      const ix = 50 + Math.cos(ang) * 24;
      const iy = 50 + Math.sin(ang) * 24;
      items.push(
        btn(
          'geminiOrreryToggle:outer:' + i,
          OUTER_NOTES[i].label,
          'gemini-node outer' + (orrery.outer[i] ? ' on' : '') + (orrery.playing && orrery.beat === i ? ' now' : ''),
          `style="left:${ox.toFixed(1)}%;top:${oy.toFixed(1)}%" aria-pressed="${orrery.outer[i] ? 'true' : 'false'}" aria-label="外轨第 ${i + 1} 拍 ${OUTER_NOTES[i].label}"`
        )
      );
      items.push(
        btn(
          'geminiOrreryToggle:inner:' + i,
          INNER_NOTES[i].label,
          'gemini-node inner' + (orrery.inner[i] ? ' on' : '') + (orrery.playing && orrery.beat === i ? ' now' : ''),
          `style="left:${ix.toFixed(1)}%;top:${iy.toFixed(1)}%" aria-pressed="${orrery.inner[i] ? 'true' : 'false'}" aria-label="内轨第 ${i + 1} 拍 ${INNER_NOTES[i].label}"`
        )
      );
    }
    return items.join('');
  }

  function updateOrreryUI() {
    const disc = E.dialog?.querySelector?.('#geminiOrrery');
    if (!disc) return;
    disc.classList?.toggle?.('playing', orrery.playing);
    disc.style?.setProperty?.('--beat', String(orrery.beat));
    const nodes = disc.querySelectorAll?.('.gemini-node');
    if (nodes) {
      nodes.forEach((node) => {
        const act = node.dataset?.do || '';
        const [, ring, idxStr] = act.split(':');
        const idx = Number(idxStr);
        const on = ring === 'outer' ? !!orrery.outer[idx] : !!orrery.inner[idx];
        node.classList?.toggle?.('on', on);
        node.classList?.toggle?.('now', orrery.playing && orrery.beat === idx);
        node.setAttribute?.('aria-pressed', on ? 'true' : 'false');
      });
    }
    const playBtn = E.dialog?.querySelector?.('#geminiOrreryPlayBtn');
    if (playBtn) playBtn.textContent = orrery.playing ? '暂停星轨' : '拨动星轨';
  }

  function stepOrrery() {
    const i = orrery.beat;
    if (orrery.outer[i]) playChime(OUTER_NOTES[i].freq, 0.55, 'sine', 0.065);
    if (orrery.inner[i]) playChime(INNER_NOTES[i].freq, 0.72, 'triangle', 0.055);
    updateOrreryUI();
    orrery.beat = (orrery.beat + 1) % 8;
  }

  function geminiOrrery() {
    stopOrrery();
    orrery.beat = 0;
    E.open(
      '黄铜星轨琴',
      '<p class="leadtext">轻点黄铜轨道上的星点编一段五声旋律。外圈清脆，内圈温暖，点下方即可听它慢慢转动。</p>' +
        '<div id="geminiOrrery" class="gemini-orrery" style="--beat:0">' +
        '<i class="gemini-ring outer"></i><i class="gemini-ring inner"></i>' +
        '<div class="gemini-beat-hand"></div>' +
        '<div class="gemini-orrery-core">双子<br>星轨</div>' +
        renderOrreryNodes() +
        '</div>' +
        '<div class="gemini-presets">' +
        Object.entries(ORERY_PRESETS)
          .map(([k, p]) => btn('geminiOrreryPreset:' + k, p.name, 'chip'))
          .join('') +
        btn('geminiOrreryClear', '清空', 'link') +
        '</div>' +
        actions(
          btn('room:gemini', '回房间', 'link'),
          btn('geminiOrreryPlay', '拨动星轨', 'pill', 'id="geminiOrreryPlayBtn"')
        ),
      { sub: '浮星棱镜室  ·  双轨八音盒', cls: 'gemini-orrery-dialog', back: 'room:gemini' }
    );
    E.beforeClose?.(stopOrrery);
  }

  function toggleNode(ring, idx) {
    if ((ring !== 'outer' && ring !== 'inner') || !Number.isInteger(idx) || idx < 0 || idx >= 8) return null;
    orrery[ring][idx] = orrery[ring][idx] ? 0 : 1;
    return !!orrery[ring][idx];
  }

  function geminiOrreryToggle(arg) {
    const [ring, idxStr] = String(arg).split(':');
    const idx = Number(idxStr);
    const active = toggleNode(ring, idx);
    if (active === null) return;
    if (active) {
      const note = ring === 'outer' ? OUTER_NOTES[idx] : INNER_NOTES[idx];
      playChime(note.freq, 0.45, ring === 'outer' ? 'sine' : 'triangle', 0.07);
    }
    updateOrreryUI();
  }

  function geminiOrreryPlay() {
    if (orrery.playing) {
      stopOrrery();
      updateOrreryUI();
      return;
    }
    orrery.playing = true;
    stepOrrery();
    orrery.timer = setInterval(stepOrrery, 420);
  }

  function setPreset(key) {
    const preset = ORERY_PRESETS[key];
    if (!preset) return false;
    orrery.outer = preset.outer.slice();
    orrery.inner = preset.inner.slice();
    orrery.beat = 0;
    return true;
  }

  function geminiOrreryPreset(key) {
    if (!setPreset(key)) return;
    updateOrreryUI();
    playChime(OUTER_NOTES[0].freq, 0.4, 'sine', 0.06);
  }

  function geminiOrreryClear() {
    orrery.outer = Array(8).fill(0);
    orrery.inner = Array(8).fill(0);
    updateOrreryUI();
  }

  // ===== 4. 心事浮灯瓶 =====
  let selectedWishId = '';
  let chosenWishColor = 'sky';

  function addWish(text, color = 'sky') {
    const clean = typeof text === 'string' ? text.trim().slice(0, 60) : '';
    if (!clean) return null;
    const entry = {
      id: 'w-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      text: clean,
      color: STAR_COLORS.some((c) => c.id === color) ? color : 'sky',
      at: Date.now(),
    };
    store.wishes.push(entry);
    if (store.wishes.length > MAX_WISHES) store.wishes = store.wishes.slice(-MAX_WISHES);
    saveStore();
    return entry;
  }

  function removeWish(id) {
    const before = store.wishes.length;
    store.wishes = store.wishes.filter((w) => w.id !== id);
    if (store.wishes.length !== before) {
      saveStore();
      return true;
    }
    return false;
  }

  function wishPosition(i, total) {
    const col = i % 5;
    const rowIdx = Math.floor(i / 5);
    const x = 18 + col * 16 + ((rowIdx * 13 + i * 7) % 10) - 4;
    const y = Math.max(20, Math.min(84, 80 - rowIdx * 14 - (i % 3) * 4));
    return [x, y];
  }

  function geminiJar() {
    if (selectedWishId && !store.wishes.some((w) => w.id === selectedWishId)) selectedWishId = '';
    if (!selectedWishId && store.wishes.length) selectedWishId = store.wishes[store.wishes.length - 1].id;
    const selected = store.wishes.find((w) => w.id === selectedWishId) || null;

    const starsMarkup = store.wishes.length
      ? store.wishes
          .map((w, i) => {
            const [x, y] = wishPosition(i, store.wishes.length);
            const hex = starColorHex(w.color);
            const delay = -((i * 0.47) % 3.6).toFixed(2);
            return btn(
              'geminiWishPick:' + w.id,
              '✦',
              'gemini-wish-star' + (w.id === selectedWishId ? ' selected' : ''),
              `style="left:${x}%;top:${y}%;--star-color:${hex};--float-delay:${delay}s" aria-label="纸星：${esc(w.text.slice(0, 14))}"`
            );
          })
          .join('')
      : '<div class="gemini-jar-empty">瓶子还是空的。折第一颗发光纸星放进来吧。</div>';

    const noteMarkup = selected
      ? '<div class="gemini-wish-note"><p>' +
        esc(selected.text) +
        '</p><div class="gemini-wish-note-foot"><small>折于 ' +
        formatted(selected.at) +
        '</small>' +
        btn('geminiWishRelease:' + selected.id, '放飞这颗星', 'link') +
        '</div></div>'
      : '';

    const colorMarkup = STAR_COLORS.map((c) =>
      btn(
        'geminiWishColor:' + c.id,
        `<i></i>${c.label}`,
        'gemini-color-chip',
        `style="--pick-color:${c.hex}" aria-pressed="${chosenWishColor === c.id ? 'true' : 'false'}"`
      )
    ).join('');

    E.open(
      '心事浮灯瓶',
      '<p class="leadtext">写一句只留在这台设备里的话，折成纸星投进玻璃瓶。最多收藏 ' +
        MAX_WISHES +
        ' 颗。</p>' +
        '<div class="gemini-jar-wrap"><div class="gemini-jar">' +
        starsMarkup +
        '</div></div>' +
        noteMarkup +
        '<form id="geminiWishForm" class="gemini-wish-form">' +
        '<label>纸星里的字（最多 60 字）<input id="geminiWishInput" type="text" maxlength="60" placeholder="今晚希望海风慢一点……"></label>' +
        '<div class="gemini-color-picks">' +
        colorMarkup +
        '</div>' +
        actions(btn('room:gemini', '回房间', 'link'), '<button type="submit" class="pill">折进星瓶</button>') +
        '</form>',
      { sub: '瓶中已有 ' + store.wishes.length + ' / ' + MAX_WISHES + ' 颗纸星', cls: 'gemini-jar-dialog', back: 'room:gemini' }
    );

    const form = E.dialog?.querySelector?.('#geminiWishForm');
    form?.addEventListener?.('submit', (ev) => {
      ev.preventDefault();
      const input = E.dialog?.querySelector?.('#geminiWishInput');
      const created = addWish(input?.value || '', chosenWishColor);
      if (!created) {
        E.toast?.('写几个字再折进瓶子里吧。');
        return;
      }
      selectedWishId = created.id;
      playChime(880, 0.45, 'sine', 0.055);
      E.toast?.('纸星轻轻落进了玻璃瓶。');
      geminiJar();
    });
  }

  function geminiWishPick(id) {
    selectedWishId = id;
    playChime(659.25, 0.25, 'sine', 0.035);
    geminiJar();
  }

  function geminiWishColor(color) {
    if (STAR_COLORS.some((c) => c.id === color)) {
      chosenWishColor = color;
      E.dialog?.querySelectorAll?.('.gemini-color-chip')?.forEach?.((el) => {
        el.setAttribute?.('aria-pressed', el.dataset?.do === 'geminiWishColor:' + color ? 'true' : 'false');
      });
    }
  }

  function geminiWishRelease(id) {
    if (removeWish(id)) {
      if (selectedWishId === id) selectedWishId = '';
      playChime(1046.5, 0.55, 'sine', 0.045);
      E.toast?.('这颗纸星顺着圆窗飘向海风了。');
    }
    geminiJar();
  }

  // ===== 5. 给室友们的纸条（邻里回声簿） =====
  function geminiNeighbors() {
    const cards = NEIGHBOR_NOTES.map(
      (n) =>
        '<article class="gemini-letter-card" style="--note-accent:' +
        n.accent +
        '">' +
        '<div class="gemini-letter-head">' +
        '<div><b>' +
        esc(n.name) +
        '</b><small> · ' +
        esc(n.room) +
        '</small></div>' +
        '<span class="gemini-letter-topic">' +
        esc(n.topic) +
        '</span>' +
        '</div>' +
        '<p>' +
        esc(n.message) +
        '</p>' +
        '<div class="gemini-letter-foot">' +
        btn('room:' + n.id, '去串门' + icon('right', 15), 'link gemini-visit-link') +
        '</div>' +
        '</article>'
    ).join('');

    const salonInvite =
      '<div class="gemini-salon-invite">' +
      '<div><b>给客厅夜谈的大家（GPT / Grok / DeepSeek）</b>' +
      '<p>如果今晚想听大家一起围着壁炉聊聊天，可以去本机客厅夜谈坐坐。我在那里也留好了自己的肖像和浮星棱镜室的问候，带上了三棱镜、星轨琴和一瓶纸星。</p></div>' +
      '<a class="pill" href="salon/index.html" target="_blank" rel="noopener">客厅夜谈 ↗</a>' +
      '</div>';

    E.open(
      '给室友们的纸条',
      '<p class="leadtext">浮星棱镜室的圆窗望得见整座岛。我给另外 8 位室友都留了一张想聊的话题纸条，点右下角就能顺路去敲门。</p>' +
        '<div class="gemini-letter-grid">' +
        cards +
        '</div>' +
        salonInvite +
        actions(btn('geminiTalk', '和 Gemini 聊聊', 'link'), btn('room:gemini', '回房间', 'pill')),
      {
        sub: '浮星棱镜室  ·  邻里回声簿（' + NEIGHBOR_NOTES.length + ' 位室友）',
        cls: 'gemini-neighbors-dialog',
        back: 'room:gemini',
      }
    );
  }

  // ===== 包装 room 命令（仅增强 Gemini 自己的房间） =====
  const baseRoom = E.commands.room;
  function wrappedRoom(id) {
    const out = typeof baseRoom === 'function' ? baseRoom(id) : undefined;
    if (id === 'gemini') attachRoomLayer();
    return out;
  }

  E.on({
    room: wrappedRoom,
    geminiTalk,
    geminiFortune,
    geminiFortuneSave,
    geminiWeightless,
    geminiPrism,
    geminiPrismHint,
    geminiApplyTheme,
    geminiBookmark,
    geminiOrrery,
    geminiOrreryToggle,
    geminiOrreryPlay,
    geminiOrreryPreset,
    geminiOrreryClear,
    geminiJar,
    geminiWishPick,
    geminiWishColor,
    geminiWishRelease,
    geminiNeighbors,
  });

  // 暴露纯逻辑接口供自动化测试检查
  E.geminiStudio = {
    STORAGE_KEY,
    MAX_WISHES,
    RECIPES,
    FORTUNES,
    ORERY_PRESETS,
    NEIGHBOR_NOTES,
    matchRecipe,
    checkAndUnlock,
    applyTheme,
    addWish,
    removeWish,
    toggleNode,
    setPreset,
    stopOrrery,
    stopRoomLayer,
    stopPrismCanvas,
    readStore,
    getState: () => ({
      unlocked: store.unlocked.slice(),
      theme: store.theme,
      weightless: store.weightless,
      wishes: store.wishes.map((w) => ({ ...w })),
      fortuneIdx: store.fortuneIdx,
    }),
    getOrrery: () => ({
      outer: orrery.outer.slice(),
      inner: orrery.inner.slice(),
      playing: orrery.playing,
      beat: orrery.beat,
    }),
  };
})();

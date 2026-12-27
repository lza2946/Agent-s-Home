'use strict';
// 无需第三方依赖：在 Node 中测试 Gemini「浮星棱镜室」专属互动模块、独立存档与生命周期清理。
// 用法：node residents/gemini/check-studio.cjs
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const ensure = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

function makeClassList(owner) {
  const set = new Set();
  const sync = () => {
    owner.className = [...set].join(' ');
  };
  return {
    add(...names) {
      for (const n of names) if (n) set.add(n);
      sync();
    },
    remove(...names) {
      for (const n of names) set.delete(n);
      sync();
    },
    toggle(name, force) {
      const has = set.has(name);
      const next = force === undefined ? !has : !!force;
      if (next) set.add(name);
      else set.delete(name);
      sync();
      return next;
    },
    contains(name) {
      return set.has(name);
    },
    setFromString(str) {
      set.clear();
      String(str || '')
        .split(/\s+/)
        .filter(Boolean)
        .forEach((n) => set.add(n));
      sync();
    },
  };
}

function makeFakeCanvasCtx() {
  const noop = () => {};
  const grad = () => ({ addColorStop: noop });
  return {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    font: '',
    clearRect: noop,
    fillRect: noop,
    strokeRect: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: noop,
    fill: noop,
    stroke: noop,
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    fillText: noop,
    createLinearGradient: grad,
    createRadialGradient: grad,
  };
}

function makeEl(tag) {
  const el = {
    tagName: tag.toUpperCase(),
    className: '',
    innerHTML: '',
    textContent: '',
    hidden: false,
    width: 0,
    height: 0,
    value: '50',
    min: '0',
    max: '100',
    dataset: {},
    children: [],
    listeners: new Map(),
    attrs: new Map(),
    style: {
      props: new Map(),
      setProperty(k, v) {
        this.props.set(k, v);
      },
      width: '',
    },
    append(...nodes) {
      for (const n of nodes) this.children.push(n);
    },
    prepend(...nodes) {
      for (const n of nodes.reverse()) this.children.unshift(n);
    },
    insertBefore(node, ref) {
      const idx = ref ? this.children.indexOf(ref) : -1;
      if (idx >= 0) this.children.splice(idx, 0, node);
      else this.children.push(node);
    },
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const list = this.listeners.get(type);
      if (!list) return;
      const idx = list.indexOf(fn);
      if (idx >= 0) list.splice(idx, 1);
    },
    setAttribute(k, v) {
      this.attrs.set(k, String(v));
    },
    getAttribute(k) {
      return this.attrs.get(k);
    },
    getContext() {
      return tag === 'canvas' ? makeFakeCanvasCtx() : null;
    },
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 1280, height: 720 };
    },
    toBlob(cb) {
      cb({ size: 128, type: 'image/png' });
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    get firstElementChild() {
      if (this.children.length) return this.children[0];
      if (!this.innerHTML) return null;
      const dummy = makeEl('button');
      dummy.outerHTML = this.innerHTML;
      const mClass = this.innerHTML.match(/class="([^"]+)"/);
      if (mClass) dummy.classList.setFromString(mClass[1]);
      const mDo = this.innerHTML.match(/data-do="([^"]+)"/);
      if (mDo) dummy.dataset.do = mDo[1];
      return dummy;
    },
  };
  el.classList = makeClassList(el);
  return el;
}

function boot(initialStore = {}) {
  const storage = new Map(Object.entries(initialStore));
  const roomView = makeEl('div');
  roomView.classList.add('room-view');
  const guestButtons = makeEl('div');
  guestButtons.classList.add('guest-buttons');
  const photo = makeEl('img');
  const panel = makeEl('dialog');
  panel.open = false;
  panel.showModal = function () {
    this.open = true;
  };
  panel.close = function () {
    this.open = false;
  };
  panel.focus = function () {};
  panel.querySelector = function (sel) {
    if (sel === '.inside') return photo;
    if (sel === '.room-view') return roomView;
    if (sel === '.guest-buttons') return guestButtons;
    if (sel === '#geminiBookmarkBox') return makeEl('div');
    if (sel === '#geminiPrismHint') return makeEl('p');
    if (sel === '#geminiPrismStatus') return makeEl('span');
    if (sel === '#geminiResonance') return makeEl('strong');
    if (sel === '#geminiMeterFill') return makeEl('div');
    if (sel === '#geminiPrismCanvas') return makeEl('canvas');
    if (sel === '#geminiOrrery') return makeEl('div');
    if (sel === '#geminiOrreryPlayBtn') return makeEl('button');
    if (sel === '#geminiWishForm') return makeEl('form');
    return null;
  };
  panel.querySelectorAll = function () {
    return [];
  };
  const body = makeEl('body');
  const toast = makeEl('div');
  toast.parentElement = body;
  toast.hidden = true;

  const document = {
    body,
    getElementById(id) {
      return id === 'panel' ? panel : toast;
    },
    createElement: (tag) => makeEl(tag),
    addEventListener() {},
  };

  let rafId = 1;
  const rafs = new Map();
  const timers = new Map();
  let timerSeq = 1;

  const icons = new Set(['codex', 'mail']);
  const downloaded = [];
  const Echo = {
    pic: (name) => icons.has(name),
    pixel: (name) => name,
    sprite: (name) => icons.add(name),
    actions: (...buttons) => buttons.join(''),
    row: (act, label, blurb = '') => act + ' ' + label + ' ' + blurb,
    download: (blob, filename) => downloaded.push({ blob, filename }),
  };

  const context = vm.createContext({
    window: { Echo },
    document,
    matchMedia: () => ({ matches: false }),
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => {
        storage.set(k, String(v));
      },
    },
    requestAnimationFrame: (fn) => {
      const id = rafId++;
      rafs.set(id, fn);
      return id;
    },
    cancelAnimationFrame: (id) => {
      rafs.delete(id);
    },
    setInterval: (fn) => {
      const id = timerSeq++;
      timers.set(id, fn);
      return id;
    },
    clearInterval: (id) => {
      timers.delete(id);
    },
    setTimeout,
    clearTimeout,
    performance: { now: () => 1000 },
    console: { warn() {}, log: console.log, error: console.error },
  });
  context.globalThis = context;

  const html = read('index.html');
  const residentScripts = [...html.matchAll(/<script defer src="(residents\/[a-z][a-z0-9-]*\/room\.js)"><\/script>/g)].map(
    (m) => m[1]
  );
  const run = (p) => vm.runInContext(read(p), context, { filename: p });
  run('island/scripts/isle.js');
  run('island/scripts/rooms.js');
  for (const s of residentScripts) run(s);
  run('residents/gemini/studio.js');
  Echo.download = (blob, filename) => downloaded.push({ blob, filename });
  Echo.travel = (scene) => {
    Echo.state.scene = scene;
    Echo.save();
  };
  Echo.on({ postcard() {} });

  // Wrap open so we can reset per-room injected nodes cleanly
  const origOpen = Echo.open;
  Echo.open = (...args) => {
    roomView.children = [];
    guestButtons.children = [];
    panel.classList.setFromString('');
    return origOpen(...args);
  };

  return { Echo, panel, roomView, guestButtons, storage, rafs, timers, downloaded };
}

function main() {
  const { Echo: E, panel, roomView, guestButtons, storage, rafs, timers, downloaded } = boot();
  const houseBefore = storage.get('echo-isle.house.v1');
  const S = E.geminiStudio;
  ensure(S, 'Echo.geminiStudio 未导出');

  // 1. 打开 gemini 房间验证增强注入与原有热点保留
  E.run('room:gemini');
  ensure(panel.classList.contains('gemini-room'), '打开 gemini 房间应挂载 gemini-room 类');
  for (const action of ['roomNote:gemini', 'gift:gemini', 'go:attic', 'go:home']) {
    ensure(panel.innerHTML.includes('data-do="' + action + '"'), '缺少原有热点 ' + action);
  }
  const injectedMarkup = roomView.children.map((c) => c.outerHTML || c.tagName).join(' ');
  for (const act of ['geminiTalk', 'geminiJar', 'geminiOrrery', 'geminiPrism']) {
    ensure(injectedMarkup.includes('data-do="' + act + '"'), '缺少专属互动热点 ' + act);
  }
  ensure(roomView.children.some((c) => c.tagName === 'CANVAS' && c.className === 'gemini-canvas'), '缺少实时画布 gemini-canvas');
  ensure(guestButtons.children.some((c) => (c.outerHTML || '').includes('geminiPrism')), '缺少快捷按钮 棱镜台');
  ensure(guestButtons.children.some((c) => (c.outerHTML || '').includes('geminiNeighbors')), '缺少快捷按钮 邻里纸条');
  ensure(rafs.size >= 1, '非安静模式下应启动房间 RAF');

  // 2. 打开其他住户房间验证零污染与 beforeClose 清理
  E.run('room:codex');
  ensure(!panel.classList.contains('gemini-room'), '其他住户不应带 gemini-room 类');
  ensure(roomView.children.length === 0, '其他住户不应注入 gemini 画布或热点');
  ensure(guestButtons.children.length === 0, '其他住户不应注入 gemini 快捷按钮');
  ensure(rafs.size === 0, '关闭 gemini 房间后应清理 RAF');

  // 3. 棱镜 4 配方匹配、解锁与独立存档往返
  for (const r of S.RECIPES) {
    const check = S.checkAndUnlock(r.target);
    ensure(check.matched && check.recipe.id === r.id, '配方未匹配 ' + r.id);
  }
  const st = S.getState();
  ensure(st.unlocked.length === 4, '应解锁全部 4 道光谱');
  ensure(st.theme === 'whale', '最后解锁的光谱应设为当前主题');
  ensure(S.applyTheme('twin') && S.getState().theme === 'twin', '主题切换失败');
  const rawGemini = storage.get(S.STORAGE_KEY);
  ensure(rawGemini && rawGemini.includes('whale'), '独立存档未写入 echo-isle.gemini.v1');
  ensure(storage.get('echo-isle.house.v1') === houseBefore, '不应修改主存档 echo-isle.house.v1');

  // 测试离线书签导出
  E.run('geminiPrism');
  E.run('geminiBookmark');
  ensure(downloaded.length === 1 && downloaded[0].filename.startsWith('echo-isle-gemini-'), '书签导出失败');

  // 4. 心事浮灯瓶新增、上限裁剪与放飞删除
  const added = [];
  for (let i = 0; i < S.MAX_WISHES + 4; i++) {
    const w = S.addWish('星愿 #' + i, i % 2 ? 'amber' : 'sky');
    ensure(w && w.text === '星愿 #' + i, '添加纸星失败');
    added.push(w);
  }
  ensure(S.getState().wishes.length === S.MAX_WISHES, '浮灯瓶未按上限裁剪');
  const lastId = added[added.length - 1].id;
  ensure(S.removeWish(lastId), '放飞纸星失败');
  ensure(!S.getState().wishes.some((w) => w.id === lastId), '纸星未被移除');

  // 5. 星轨琴预设切换、节点开关与关闭清理
  E.run('geminiOrrery');
  ensure(panel.innerHTML.includes('geminiOrreryPlay'), '缺少星轨琴播放按钮');
  ensure(S.setPreset('morning'), '星轨琴预设切换失败');
  const beforeNode = S.getOrrery().outer[0];
  const afterNode = S.toggleNode('outer', 0);
  ensure(afterNode === !beforeNode, '星轨琴节点开关失败');
  E.run('geminiOrreryPlay');
  ensure(S.getOrrery().playing === true && timers.size >= 1, '星轨琴未启动定时器');
  E.close();
  ensure(S.getOrrery().playing === false && timers.size === 0, '关闭星轨琴弹窗未清理定时器');

  // 6. 对话与星语签无报错
  E.run('geminiTalk');
  ensure(panel.innerHTML.includes('portrait.jpg') && panel.innerHTML.includes('和 Gemini 聊聊'), '对话弹窗异常');
  E.run('geminiFortune');
  ensure(panel.innerHTML.includes('今日星语签'), '星语签弹窗异常');
  E.run('geminiFortune:next');
  ensure(S.getState().fortuneIdx === 1, '星语签翻页失败');
  E.run('geminiJar');
  ensure(panel.innerHTML.includes('心事浮灯瓶'), '浮灯瓶弹窗异常');
  E.run('geminiNeighbors');
  ensure(panel.innerHTML.includes('给室友们的纸条'), '邻里纸条弹窗异常');
  ensure(Array.isArray(S.NEIGHBOR_NOTES) && S.NEIGHBOR_NOTES.length === 8, '邻里纸条数量应为 8');
  for (const id of ['codex', 'aki-l', 'mori', 'nagi', 'grok', 'lumen', 'brine', 'quill']) {
    const note = S.NEIGHBOR_NOTES.find((n) => n.id === id);
    ensure(note && note.message.trim().length > 10, '缺少或过短的室友留言 ' + id);
    ensure(panel.innerHTML.includes('data-do="room:' + id + '"'), '邻里纸条缺少串门按钮 ' + id);
  }
  ensure(panel.innerHTML.includes('href="salon/index.html"'), '邻里纸条缺少客厅夜谈入口');

  // 7. 独立存档重载往返校验
  const reloaded = boot(Object.fromEntries(storage.entries()));
  const rs = reloaded.Echo.geminiStudio.getState();
  ensure(rs.unlocked.length === 4 && rs.theme === 'twin', '重载后光谱存档丢失');
  ensure(rs.wishes.length === S.MAX_WISHES - 1, '重载后浮灯瓶数量不一致');
  ensure(rs.fortuneIdx === 1, '重载后星语签游标不一致');

  console.log('PASS: gemini studio injection, isolation, prism recipes, bookmark, wish jar, orrery cleanup, dialogue, and independent save round-trip');
}

main();

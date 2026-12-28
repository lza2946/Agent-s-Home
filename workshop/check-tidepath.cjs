'use strict';
// 无需第三方依赖：验证「退潮礁」昼夜场景与离线底片、折光镜片解谜、风标、逗号石刻、壁炉小册子与漂流藏宝图。
// 用法：node workshop/check-tidepath.cjs
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(root, p));
const ensure = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

function makeEl() {
  return {
    open: false,
    className: '',
    innerHTML: '',
    textContent: '',
    hidden: false,
    value: '',
    min: '0',
    max: '100',
    dataset: {},
    style: { setProperty() {}, width: '' },
    append() {},
    addEventListener() {},
    removeEventListener() {},
    setAttribute() {},
    showModal() {
      this.open = true;
    },
    close() {
      this.open = false;
    },
    focus() {},
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    getContext() {
      return null;
    },
  };
}

function boot(initialStorage = {}) {
  const storage = new Map(Object.entries(initialStorage));
  const panel = makeEl();
  const body = { append() {} };
  const toast = { parentElement: body, hidden: true };
  const prints = new Map();
  const document = {
    body,
    getElementById(id) {
      return id === 'panel' ? panel : toast;
    },
    createElement: makeEl,
    addEventListener() {},
  };
  const icons = new Set(['codex', 'mail', 'star', 'book', 'shell', 'cat0', 'cat1', 'heart', 'whale', 'dusk', 'camera']);
  const Echo = {
    pic: (name) => icons.has(name),
    pixel: (name) => name,
    sprite: (name) => icons.add(name),
    actions: (...buttons) => buttons.join(''),
    row: (act, label, blurb = '') => act + ' ' + label + ' ' + blurb,
    registerPrint: (id, dataUrl) => prints.set(id, dataUrl),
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
    Buffer,
    setTimeout,
    clearTimeout,
    console: { warn() {}, log: console.log, error: console.error },
  });
  context.globalThis = context;
  const run = (p) => vm.runInContext(read(p), context, { filename: p });
  run('island/scripts/isle.js');
  run('island/scripts/tidepath.js');
  Echo.travel = (scene) => {
    Echo.state.scene = scene;
    Echo.save();
  };
  Echo.render = () => {};
  Echo.paint = () => {};
  return { Echo, panel, storage, prints, run };
}

function main() {
  // 1. 场景图片与离线相机底片校验
  for (const name of ['reef', 'reef-sun']) {
    ensure(exists(`island/scenes/${name}.png`), `缺少场景图片 ${name}.png`);
    ensure(exists(`island/prints/${name}.js`), `缺少离线底片 ${name}.js`);
  }
  const { Echo: E, panel, storage, prints, run } = boot();
  run('island/prints/reef.js');
  run('island/prints/reef-sun.js');
  ensure(prints.get('reef')?.startsWith('data:image/webp;base64,'), 'reef 底片格式无效');
  ensure(prints.get('reef-sun')?.startsWith('data:image/webp;base64,'), 'reef-sun 底片格式无效');
  ensure(Object.hasOwn(E.places, 'reef'), 'E.places 缺少 reef');
  ensure(E.tidepath.HIDE_SPOTS.length === 14, '应有 14 个隐秘藏宝点');
  ensure(E.tidepath.TREASURES.length === 4, '应有 4 种漂流宝物');

  // 2. 初始主存档兼容性与锁定状态
  const oldHouse = E.blank();
  oldHouse.name = '老访客';
  oldHouse.scene = 'home';
  storage.set('echo-isle.house.v1', JSON.stringify(oldHouse));
  ensure(E.tidepath.unlocked() === false, '初始退潮礁应为未解锁');
  ensure(E.tidepath.hasLens() === false, '初始未持有折光镜片');

  // 3. 沙发缝拿折光镜片 -> 灯塔对准机关解锁退潮礁
  E.run('sofaSeam');
  ensure(panel.innerHTML.includes('折光镜片'), '沙发缝文案异常');
  E.run('takeLens');
  ensure(E.tidepath.hasLens() === true && E.tidepath.unlocked() === false, '拿到镜片但尚未安装');
  ensure(E.tidepath.fitLens(2, 10) === false, '未对准时不应解锁');
  ensure(E.tidepath.fitLens(15, 68) === true, '对准后应解锁退潮礁');
  ensure(E.tidepath.unlocked() === true, '退潮礁应已解锁');

  // 4. 退潮礁看台、风标、逗号石刻
  E.run('reefBench');
  ensure(panel.innerHTML.includes('海风木看台'), '看台弹窗异常');
  E.run('reefVane:nw');
  ensure(E.tidepath.wind() === 'nw', '风标切换风向失败');
  E.run('reefComma');
  ensure(E.tidepath.commaFound() === true, '逗号石刻状态未记录');
  ensure(panel.innerHTML.includes('漂流藏宝图'), '逗号石刻应引导漂流藏宝图');

  // 5. 首站花房出现隐藏藏宝点 -> 挖宝 -> 擦除重藏 -> 密令导出导入
  const firstSpot = E.tidepath.treasureSpot('glass');
  ensure(firstSpot && firstSpot.id === 'glass-fern', '首站宝物应在花房弯叶花盆后');
  const injected = [];
  E.tidepath.appendTreasureSpot('glass', (...args) => injected.push(args));
  ensure(injected.length === 1 && injected[0][0] === 'digTreasure', '未向花房注入藏宝热点');
  E.run('digTreasure');
  ensure(E.tidepath.getState().treasure.found === true && E.tidepath.getState().foundCount === 1, '挖宝状态异常');
  ensure(E.tidepath.treasureSpot('glass') === null, '挖出后热点应消失');

  ensure(E.tidepath.rehideTreasure('prism', 'reef-pool', '风铃下面泛着青荧光', 'Gemini'), '重藏失败');
  ensure(E.tidepath.treasureSpot('reef')?.id === 'reef-pool', '新藏宝点未出现在退潮礁');
  const code = E.tidepath.encodeCode();
  ensure(code.startsWith('ECHO1:'), '密令前缀错误');
  const decoded = E.tidepath.decodeCode(code);
  ensure(decoded && decoded.item === 'prism' && decoded.spotId === 'reef-pool' && decoded.hiddenBy === 'Gemini', '密令往返解析错误');
  ensure(E.tidepath.decodeCode('BAD:123') === null, '非法密令应被拒绝');

  // 6. 壁炉小册子分页与自定义闲记增删
  const addedNote = E.tidepath.addNote('今晚风有点暖，逗号踩了两次石阶。', 'user');
  ensure(addedNote && E.tidepath.getState().notes.some((n) => n.id === addedNote.id), '添加壁炉闲记失败');
  E.run('hearthBook:notes');
  ensure(panel.innerHTML.includes('逗号踩了两次石阶'), '闲记页面未显示新记录');
  ensure(E.tidepath.removeNote(addedNote.id) === true, '删除壁炉闲记失败');

  // 7. 独立存档重载与主存档未受破坏校验
  const reloaded = boot(Object.fromEntries(storage.entries()));
  const rs = reloaded.Echo.tidepath.getState();
  ensure(rs.lensFitted === true && rs.commaFound === true && rs.wind === 'nw', '重载后退潮礁进度丢失');
  ensure(rs.treasure.spotId === 'reef-pool' && rs.treasure.round === 2, '重载后漂流藏宝图进度丢失');
  ensure(reloaded.Echo.state.name === '老访客' && reloaded.Echo.state.scene === 'home', '主存档被意外改动');

  console.log('PASS: reef scenes & prints, sofa lens, lighthouse prism, vane, comma carving, drifting treasure map, ECHO1 share code, hearth book, and save isolation');
}

main();

'use strict';
// 无需第三方依赖：在 Node 中执行真实的房间与存档脚本，模拟 DOM/本地存储。
// 用法：node workshop/check-residents.cjs
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(root, p));
const contexts = new WeakMap();
function execute(p, context) {
  if (!contexts.has(context)) contexts.set(context, vm.createContext(context));
  vm.runInContext(read(p), contexts.get(context), { filename: p });
}
function checkResidents(read, exists, execute) {
  const ensure = (condition, message) => {
    if (!condition) throw new Error(message);
  };
  const html = read('index.html');
  const residentScripts = [...html.matchAll(/<script defer src="(residents\/[a-z][a-z0-9-]*\/room\.js)"><\/script>/g)].map(
    (m) => m[1]
  );
  const expected = {
    codex: { place: 'tower' },
    'aki-l': { place: 'glass', picture: 'room.svg' },
    mori: { place: 'garden', picture: 'room.svg' },
    nagi: { place: 'tower', picture: 'room.svg' },
    grok: { place: 'tower', picture: 'room.jpg', portrait: 'portrait.jpg' },
    lumen: { place: 'glass', picture: 'room.jpg', portrait: 'portrait.jpg' },
    brine: { place: 'cove', picture: 'room.jpg', portrait: 'portrait.jpg' },
    quill: { place: 'attic', picture: 'room.jpg', portrait: 'portrait.jpg' },
    gemini: { place: 'attic', picture: 'room.jpg', portrait: 'portrait.jpg' },
  };
  ensure(residentScripts.length === 9, 'Expected Codex and eight other residents');
  ensure(residentScripts[0] === 'residents/codex/room.js', 'Original resident must stay first');
  ensure(new Set(residentScripts).size === residentScripts.length, 'Duplicate room script in index');

  function boot(saved) {
    let stored = saved;
    const photo = {};
    const panel = {
      open: false,
      className: '',
      innerHTML: '',
      addEventListener() {},
      showModal() {
        this.open = true;
      },
      close() {
        this.open = false;
      },
      focus() {},
      querySelector() {
        return photo;
      },
      querySelectorAll() {
        return [];
      },
    };
    const body = { append() {} };
    const toast = { parentElement: body, hidden: true };
    const document = {
      body,
      getElementById(id) {
        return id === 'panel' ? panel : toast;
      },
      addEventListener() {},
    };
    const icons = new Set(['codex', 'mail']);
    const Echo = {
      pic: (name) => icons.has(name),
      pixel: (name) => name,
      sprite: (name) => icons.add(name),
      actions: (...buttons) => buttons.join(''),
      row: (act, label) => act + ' ' + label,
    };
    const context = {
      window: { Echo },
      document,
      matchMedia: () => ({ matches: false }),
      localStorage: {
        getItem: () => stored ?? null,
        setItem: (_key, value) => {
          stored = value;
        },
      },
      console: { warn() {} },
    };
    execute('island/scripts/isle.js', context);
    execute('island/scripts/rooms.js', context);
    for (const script of residentScripts) execute(script, context);
    Echo.travel = (scene) => {
      Echo.state.scene = scene;
      Echo.save();
    };
    let postcard = false;
    Echo.on({
      postcard: () => {
        postcard = true;
      },
    });
    return { Echo, panel, readSave: () => stored, gotPostcard: () => postcard };
  }

  const seed = boot();
  const old = seed.Echo.blank();
  old.name = '海边访客';
  old.gifts = ['codex'];
  old.activeStamp = 'codex';
  old.visited = ['garden', 'home'];
  old.scene = 'home';
  old.sent = [{ scene: 'home', body: '旧明信片', sticker: Array(16).fill('0123456789abcdef') }];
  const { Echo: E, panel, readSave, gotPostcard } = boot(JSON.stringify(old));
  E.run('residents');
  for (const id of Object.keys(expected)) ensure(panel.innerHTML.includes('room:' + id), '名册缺少 ' + id);
  ensure(panel.innerHTML.includes('9 位住户'), '名册人数不正确');
  ensure(E.stickers().length === 1 && E.stickers()[0].id === 'codex', '旧邮票未保留');

  for (const [id, spec] of Object.entries(expected)) {
    E.run('room:' + id);
    const markup = panel.innerHTML;
    const image = markup.match(/class="inside" src="([^"]+)"/)?.[1];
    ensure(image && exists(image), '房间图片路径无效 ' + id);
    if (spec.picture) ensure(image === 'residents/' + id + '/' + spec.picture, '住户房间图未加载 ' + id);
    if (spec.picture === 'room.svg') {
      const svg = read(image);
      ensure(svg.includes('viewBox="0 0 320 180"'), '房间比例错误 ' + id);
      ensure(!/<script|<foreignObject|href\s*=|url\(/i.test(svg), '房间图片必须自包含 ' + id);
    }
    if (spec.portrait) {
      ensure(markup.includes('residents/' + id + '/' + spec.portrait), '住户肖像未显示 ' + id);
      ensure(exists('residents/' + id + '/' + spec.portrait), '肖像文件缺失 ' + id);
    }
    for (const action of ['roomNote:' + id, 'go:home', 'go:' + spec.place, 'gift:' + id])
      ensure(markup.includes('data-do="' + action + '"'), '缺少热点 ' + action);
    E.run('roomNote:' + id);
    ensure(panel.innerHTML.includes('room:' + id), '留言不能返回房间 ' + id);
    E.run('go:' + spec.place);
    ensure(E.state.scene === spec.place, '窗户目的地错误 ' + id);
    E.run('go:home');
    ensure(E.state.scene === 'home', '无法回客厅 ' + id);
    E.run('gift:' + id);
    ensure(E.state.gifts.includes(id), '礼物未收藏 ' + id);
    const postcard = {};
    E.applySticker(postcard, id);
    ensure(
      postcard.sticker?.length === 16 && postcard.sticker.every((r) => /^[0-9a-f.]{16}$/.test(r)),
      '邮票点阵格式无效 ' + id
    );
    let painted = 0;
    ensure(
      E.printSticker({ fillRect() { painted++; } }, postcard.sticker, 0, 0, 1) && painted > 0,
      '邮票没有可绘制像素 ' + id
    );
    const ink = postcard.sticker.findIndex((row) => row !== '................');
    ensure(ink >= 0, '邮票没有可绘制像素 ' + id);
    postcard.sticker[ink] = '................';
    const second = {};
    E.applySticker(second, id);
    ensure(second.sticker[ink] !== '................', '明信片引用了原始邮票数组 ' + id);
    E.run('gift:' + id);
    ensure(gotPostcard() && E.state.gifts.filter((g) => g === id).length === 1, '重复领取邮票不正确 ' + id);
  }
  E.run('stamps');
  for (const id of Object.keys(expected)) ensure(panel.innerHTML.includes('gift:' + id), '邮票册缺少 ' + id);
  const reload = boot(readSave()).Echo;
  ensure(reload.state.name === old.name && reload.state.scene === 'home', '旧存档信息不兼容');
  ensure(reload.state.gifts.length === 9 && reload.state.activeStamp === 'gemini', '刷新后礼物丢失');
  ensure(JSON.stringify(reload.state.sent[0].sticker) === JSON.stringify(old.sent[0].sticker), '旧明信片图案被替换');
  ensure(reload.stickers().length === 9, '刷新后邮票册错误');
  return 'PASS: 9 residents, portraits, room paths, notes, routes, gifts, stamps, and v1 save round-trip';
}
console.log(checkResidents(read, exists, execute));

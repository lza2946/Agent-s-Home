'use strict';
// Test the real action registry and v1 save sanitation in a small DOM/localStorage harness.
// Run with: node workshop/check-tide-radio.cjs
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const clone = (x) => JSON.parse(JSON.stringify(x));

function boot(saved = null) {
  let stored = saved,
    input = { value: '' };
  const body = { append() {} };
  const panel = {
    open: false,
    innerHTML: '',
    className: '',
    addEventListener() {},
    showModal() {
      this.open = true;
    },
    close() {
      this.open = false;
    },
    focus() {},
    querySelector(selector) {
      return selector === '#tr-message' ? input : { focus() {} };
    },
    querySelectorAll() {
      return [];
    },
  };
  const toast = { parentElement: body, hidden: true };
  const document = {
    body,
    activeElement: null,
    addEventListener() {},
    getElementById(id) {
      return id === 'panel' ? panel : toast;
    },
  };
  const Echo = {
    pixel: (name) => name,
    actions: (...v) => v.join(''),
    row: (act, label) => act + ' ' + label,
  };
  const context = vm.createContext({
    window: { Echo },
    document,
    matchMedia: () => ({ matches: false }),
    localStorage: {
      getItem: () => stored,
      setItem: (_key, data) => {
        stored = data;
      },
    },
    console: { warn() {} },
  });
  for (const file of [
    'island/scripts/isle.js',
    'island/scripts/atlas.js',
    'island/adventures/tide-radio/radio.js',
  ])
    vm.runInContext(read(file), context, { filename: file });
  Echo.travel = (id) => {
    if (Object.hasOwn(Echo.places, id)) {
      Echo.state.scene = id;
      Echo.close();
      Echo.save();
    }
  };
  return { E: Echo, panel, input, save: () => stored };
}

const source = boot();
const old = source.E.blank();
delete old.tideRadio; // A real pre-adventure v1 save had no tideRadio key at all.
old.name = '岛上访客';
old.scene = 'home';
old.visited = ['garden', 'home'];
old.gifts = ['codex'];
old.sent = [{ scene: 'home', body: '旧明信片', sticker: Array(16).fill('0123456789abcdef') }];
let env = boot(JSON.stringify(old));
let { E, panel } = env;
const radio = () => E.state.tideRadio;
const run = (action) => E.run(action, { tagName: 'BUTTON' }); // same argument shape as a click
assert.equal(E.state.name, old.name);
assert.equal(radio().heard.length, 0);
assert.equal(radio().node, 'dock');
assert.equal(E.tideRadioDecoration('cove'), '');
for (const place of ['garden', 'home', 'attic', 'glass', 'cove', 'tower', 'sky'])
  assert.ok(E.places[place], '原先的地图地点不能消失 ' + place);
assert.match(E.tideRadioPoint('home')[1], /电台/);
run('map');
assert.match(panel.innerHTML, /data-do="tideRadio"/);
assert.match(panel.innerHTML, /data-do="go:home"/);
run('tideRadio');
assert.match(panel.innerHTML, /0 \/ 3 段信号/);
assert.match(panel.innerHTML, /尚未解锁/);
run('tideSail:reed');
assert.equal(radio().node, 'dock', '未完成前不能出航');
run('tideConfirm:glass');
assert.equal(radio().heard.length, 0);
run('tideTune:glass');
assert.match(panel.innerHTML, /只有抵达接收点/);

const solutions = { glass: [2, 1, 0], cove: [3, 2, 1], attic: [1, 3, 2] };
for (const [id, solution] of Object.entries(solutions)) {
  run('go:' + id);
  assert.ok(E.tideRadioPoint(id), '该地点应有接收热点');
  run('tideTune:' + id);
  assert.match(panel.innerHTML, /虚线为参考波形/);
  assert.doesNotMatch(panel.innerHTML, /\[object Object\]/);
  run('tideConfirm:' + id);
  assert.ok(!radio().heard.includes(id), '错误波形不能收录');
  run('tideSet:' + id + ':9:1');
  run('tideSet:' + id + ':0:99');
  solution.forEach((v, i) => run('tideSet:' + id + ':' + i + ':' + v));
  assert.match(panel.innerHTML, /匹配 3 \/ 3/);
  run('tideConfirm:' + id);
  assert.ok(radio().heard.includes(id));
  const count = radio().heard.length;
  run('tideConfirm:' + id);
  assert.equal(radio().heard.length, count, '重复收录不能重复奖励');
}
assert.equal(radio().heard.length, 3);
assert.match(E.tideRadioMapLink(), /航线已开启/);
assert.match(E.tideRadioPoint('cove')[0], /tideVoyage/);
run('tideVoyage');
assert.match(panel.innerHTML, /去拾潮湾登船/);
run('go:cove');
run('tideVoyage');
assert.match(panel.innerHTML, /未标记的海峡/);
assert.match(panel.innerHTML, /退潮/);
run('tideSail:reef'); // wrong tide
assert.equal(radio().node, 'dock');
run('tideSail:lantern'); // wrong edge
assert.equal(radio().node, 'dock');
run('tideSail:reed');
assert.equal(radio().node, 'reed');
assert.equal(radio().tide, 1);
run('tideSail:fog');
assert.ok(radio().relays.includes('fog'));
run('tideWait'); // flood makes the fog -> lantern edge open, but second relay missing
run('tideSail:lantern');
assert.equal(radio().node, 'fog');
run('tideWait');
run('tideSail:buoy');
assert.ok(radio().relays.includes('buoy'));
assert.equal(radio().tide, 1);
// Leave mid-voyage, reload a copy, then resume at the same station/tide.
run('go:home');
const midSave = env.save();
env = boot(midSave);
({ E, panel } = env);
assert.equal(E.state.scene, 'home');
assert.equal(radio().node, 'buoy');
assert.equal(radio().tide, 1);
assert.equal(radio().relays.length, 2);
run('tideVoyage');
assert.match(panel.innerHTML, /去拾潮湾登船/);
run('go:cove');
run('tideVoyage');
run('tideSail:lantern'); // wrong tide
assert.equal(radio().lit, false);
run('tideWait');
run('tideSail:lantern');
assert.equal(radio().lit, true);
assert.match(panel.innerHTML, /每一盏灯/);
assert.match(E.tideRadioMapLink(), /浮灯已点亮/);
assert.match(E.tideRadioDecoration('cove'), /lantern.svg/);
assert.equal(E.tideRadioDecoration('home'), '');
env.input.value = '慢慢来，海会等你。<script>';
run('tideSaveMessage');
assert.equal(radio().message, env.input.value);
assert.doesNotMatch(panel.innerHTML, /<script>/i);
assert.match(panel.innerHTML, /&lt;script&gt;/);
run('go:home');
const completeSave = env.save();
env = boot(completeSave);
({ E, panel } = env);
assert.equal(E.state.name, old.name);
assert.equal(E.state.scene, 'home');
assert.equal(radio().lit, true);
assert.equal(radio().message, '慢慢来，海会等你。<script>');
assert.deepEqual(clone(E.state.sent[0].sticker), clone(old.sent[0].sticker));
assert.equal(E.state.gifts[0], 'codex');
run('tideVoyage');
assert.match(panel.innerHTML, /航线已点亮/);
Object.assign(E.state, E.safeState(old)); // same path used by the save importer
assert.equal(radio().heard.length, 0);
assert.equal(radio().lit, false);
assert.equal(E.state.scene, 'home');
const malformed = clone(old);
malformed.tideRadio = {
  heard: ['glass', 'evil', 'glass'],
  relays: ['fog', 'buoy'],
  node: 'lantern',
  tide: 99,
  steps: -1,
  lit: true,
  message: 'secret',
};
const safe = E.safeState(malformed).tideRadio;
assert.equal(safe.heard.length, 1);
assert.equal(safe.node, 'dock');
assert.equal(safe.lit, false);
assert.equal(safe.message, '');
assert.ok(fs.statSync(path.join(root, 'island/adventures/tide-radio/station.webp')).size > 1000);
assert.ok(fs.statSync(path.join(root, 'island/adventures/tide-radio/lantern.svg')).size > 100);
assert.match(read('index.html'), /island\/adventures\/tide-radio\/radio\.js/);

// Explore the finite gameplay graph through the actual commands. All reachable
// non-terminal states must have a route to the final lantern; no soft locks.
const allHeard = Object.keys(solutions);
const seed = { heard: allHeard, relays: [], node: 'dock', tide: 0, steps: 0, lit: false, message: '' };
const key = (r) => [r.node, r.tide, [...r.relays].sort().join(','), r.lit].join('|');
const moves = ['reed', 'reef', 'fog', 'buoy', 'lantern', 'dock']
  .map((n) => 'tideSail:' + n)
  .concat('tideWait');
const graph = new Map(),
  queue = [seed];
while (queue.length) {
  const current = queue.shift(),
    k = key(current);
  if (graph.has(k)) continue;
  const neighbors = new Map();
  graph.set(k, { current, neighbors });
  if (current.lit) continue;
  for (const action of moves) {
    E.state.scene = 'cove';
    E.state.tideRadio = clone(current);
    run(action);
    const next = clone(radio()),
      nk = key(next);
    if (nk === k) continue;
    neighbors.set(nk, action);
    if (!graph.has(nk)) queue.push(next);
  }
}
const finish = new Set([...graph].filter(([, v]) => v.current.lit).map(([k]) => k));
assert.ok(finish.size > 0, '电台应有可达结局');
let changed = true;
while (changed) {
  changed = false;
  for (const [k, v] of graph) {
    if (!finish.has(k) && [...v.neighbors.keys()].some((n) => finish.has(n))) {
      finish.add(k);
      changed = true;
    }
  }
}
assert.equal(finish.size, graph.size, '每个可达潮位和节点都必须能到达结局');
console.log(
  'PASS: old saves, all three tuning stations, duplicate/invalid actions, mid-voyage reload, both relays, lantern & escaped local message, save import/reset, and ' +
    graph.size +
    ' reachable voyage states without soft locks.'
);

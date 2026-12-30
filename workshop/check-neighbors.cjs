// Run with node workshop/check-neighbors.cjs. No npm packages, browser storage or salon database involved.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const page = read('index.html');
const scripts = Array.from(page.matchAll(/<script defer src="([^"]+)"/g), (m) => m[1]);
const known = scripts.filter((f) => /^residents\/[^/]+\/room\.js$/.test(f)).map((f) => f.split('/')[1]);
const copy = (obj) => JSON.parse(JSON.stringify(obj));
function load(stored) {
  const noop = () => {};
  const element = {
    addEventListener: noop,
    focus: noop,
    querySelectorAll: () => [],
    querySelector: () => null,
  };
  const E = { sprite: noop, pixel: () => '', pic: () => null };
  const context = vm.createContext({
    window: { Echo: E },
    document: { body: { append: noop }, getElementById: () => element, addEventListener: noop },
    matchMedia: () => ({ matches: true }),
    localStorage: {
      getItem: () => stored,
      setItem: (_k, raw) => {
        stored = raw;
      },
    },
  });
  for (const file of scripts) {
    if (/^island\/neighbors\//.test(file) || /^island\/scripts\/(letters|isle)\.js$/.test(file)) {
      vm.runInContext(read(file), context, { filename: file });
    }
  }
  E.render = noop;
  E.panTo = noop;
  E.open = noop;
  E.close = noop;
  E.toast = noop;
  E.travel = async (id, phase) => {
    E.state.scene = id;
    if (phase) E.state.phase = phase;
  };
  return { E, loadSaved: () => load(stored) };
}
const { E, loadSaved } = load();
const s = E.state,
  V = E.village,
  places = Object.keys(E.places);
assert.equal(V.ids.length, 9);
assert.ok(s.neighborhood);
assert.equal(typeof E.commands.crossing, 'function');
for (const id of V.ids) assert.ok(known.includes(id), id + ' lacks a room');
for (const id of ['attic', 'attic-sun', 'port', 'port-sun']) {
  const file = fs.readFileSync(path.join(root, 'island/scenes', id + '.png'));
  assert.equal(file.readUInt32BE(16), 1672);
  assert.equal(file.readUInt32BE(20), 941);
  let registered = false;
  const registerPrint = (key, url) => {
    assert.equal(key, id);
    const [prefix, b64] = url.split(',');
    assert.equal(prefix, 'data:image/webp;base64');
    const webp = Buffer.from(b64, 'base64');
    assert.equal(webp.toString('ascii', 8, 12), 'WEBP');
    assert.equal(webp.readUInt32LE(4), webp.length - 8);
    registered = true;
  };
  vm.runInNewContext(read('island/prints/' + id + '.js'), { window: { Echo: { registerPrint } } });
  assert.ok(registered);
}
const old = E.blank();
delete old.neighborhood;
old.stamps = ['attic'];
old.shots = { attic: { scene: 'attic', phase: 'sun' } };
old.sent = [{ scene: 'home', body: '灯亮着。' }];
old.gifts = ['grok'];
old.name = '访客';
const prior = E.safeState(old);
assert.equal(prior.shots.attic.neighborhood, null);
assert.equal(prior.sent[0].neighborhood, null);
assert.equal(prior.name, old.name);
assert.equal(prior.gifts[0], 'grok');
assert.deepEqual(copy(prior.neighborhood), copy(V.restore()));
const hostile = {
  ...old,
  neighborhood: {
    day: -1,
    work: [undefined, 99, 2.5],
    friend: 'constructor',
    basket: 'bad',
    guest: 'grok',
    keeps: [42],
    flags: ['__proto__'],
    dinner: { dish: 'toString', step: 3 },
    waved: 'true',
  },
};
assert.deepEqual(copy(E.safeState(hostile).neighborhood), copy(V.restore()));
assert.deepEqual(copy(V.restore({ keeps: ['orange', 'bread', 'bad', 'orange', 'soup'] }).keeps), [
  'orange',
  'bread',
  'soup',
]);
for (const invalid of [false, null, [], { day: 1, friend: 7, flags: 9 }, 'hi', 32])
  assert.doesNotThrow(() => V.restore(invalid));
const visits = new Set();
for (const day of [0, 1, 2]) {
  for (const phase of ['sun', 'dusk']) {
    s.phase = phase;
    for (const friend of ['', ...V.ids]) {
      const n = (s.neighborhood = V.restore({ day, friend }));
      for (const place of places) {
        s.scene = place;
        const roster = V.schedule(s);
        assert.equal(new Set(roster.map((p) => p.id)).size, V.ids.length, 'each resident has one location');
        for (const p of roster) {
          assert.ok(places.includes(p.place));
          assert.ok(p.x > 0 && p.x < 1672 && p.y > 50 && p.y < 941);
          if (p.id === friend) assert.equal(p.place, place);
          if (!friend) assert.ok(!['sky', 'reef'].includes(p.place), 'locked place');
        }
        if (!friend) visits.add(roster.map((p) => p.place + ':' + p.id).join('/'));
        const spots = [];
        V.spots(s, (act, ...args) => spots.push(act));
        for (const p of V.here(s)) assert.equal(spots.filter((x) => x === 'meet:' + p.id).length, 1);
        for (const act of spots) assert.equal(typeof E.commands[act.split(':')[0]], 'function', act);
        const positions = V.here(s);
        for (const a of positions)
          for (const b of positions)
            if (a.id !== b.id) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 92, place);
        assert.equal(n.friend, friend);
      }
    }
  }
}
assert.equal(visits.size, 6);
s.scene = 'garden';
s.phase = 'dusk';
s.neighborhood = V.restore();
for (const [i, people] of [
  ['aki-l', 'mori', 'quill'],
  ['brine', 'nagi', 'lumen'],
  ['gemini', 'codex', 'grok'],
].entries()) {
  const n = s.neighborhood;
  for (const [j, id] of people.entries()) {
    const place = V.where(id).place;
    s.scene = place === 'home' ? 'garden' : 'home';
    E.run('lendHand:' + i);
    assert.equal(n.work[i], j, 'no remote work');
    s.scene = place;
    E.run('lendHand:' + i);
    assert.equal(n.work[i], j + 1);
    assert.deepEqual(copy(V.restore(n)), copy(n));
  }
  E.run('lendHand:' + i);
  assert.equal(n.flags.length, i + 1);
}
const n = s.neighborhood;
for (const [dish, info] of Object.entries(V.menu)) {
  n.dinner = { dish, step: 0 };
  const before = copy(n);
  assert.equal(V.serve(n, 'unknown'), false);
  assert.deepEqual(copy(n), before);
  for (const [j, id] of info.pass.entries()) {
    assert.ok(known.includes(id));
    assert.equal(V.serve(n, id), true);
    assert.equal(n.dinner.step, j + 1);
    assert.deepEqual(copy(V.restore(n)), copy(n));
  }
  assert.equal(V.serve(n, info.pass[0]), false);
}
assert.equal(n.keeps.length, 4);
assert.equal(n.guest, 'noodles');
n.friend = 'quill';
n.basket = 'orange';
n.waved = true;
s.shots.port = { scene: 'port', phase: 'sun', neighborhood: V.snapshot(n) };
s.stamps.push('port');
s.sent = [{ ...s.shots.port, body: '码头' }];
V.morning(n);
n.friend = 'brine';
n.basket = '';
assert.equal(n.guest, '');
assert.equal(s.shots.port.neighborhood.friend, 'quill');
assert.equal(s.shots.port.neighborhood.day, 0);
assert.ok(V.availableMail().includes('foghorn'));
s.mail.push('foghorn', 'greeting');
E.save();
const { E: F } = loadSaved();
assert.deepEqual(copy(F.state.neighborhood), copy(n));
assert.equal(F.state.shots.port.neighborhood.basket, 'orange');
assert.equal(F.state.sent[0].neighborhood.friend, 'quill');
assert.ok(F.state.mail.includes('foghorn'));
console.log(
  'PASS: six schedules, nine neighbors, all companions and places, three group stories, four suppers, mail, v1 saves, old and new snapshots, offline print assets',
);

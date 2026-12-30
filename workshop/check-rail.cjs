// Run from the repository root with node workshop/check-rail.cjs. No dependencies.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const sandbox = vm.createContext({ window: { Echo: {} } });
for (const file of ['track', 'paint']) {
  const source = fs.readFileSync(path.join(__dirname, '../island/adventures/rail', file + '.js'), 'utf8');
  vm.runInContext(source, sandbox, { filename: file + '.js' });
}
const R = sandbox.window.Echo.rail;
const same = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));
const state = R.restore();
assert.equal(state.cleared, 0);
assert.equal(state.studio, null);
const lengths = [
  [8, 10],
  [11, 13],
  [11, 17],
  [14, 18],
  [14, 22],
];
for (const [k, line] of R.lines.entries()) {
  assert.equal(line.cells.length, 35);
  assert.equal(R.x(line.start), 0);
  assert.equal(R.x(line.end), 6);
  for (const withStar of [false, true]) {
    const result = R.solve(line, [line.start], withStar);
    assert.equal(result.length - 1, lengths[k][+withStar]);
    assert.ok(result.length <= line.limit + 1);
    assert.equal(new Set(result).size, result.length);
    assert.equal(result.at(-1), line.end);
    assert.equal(result.includes(line.star), withStar);
    const path = [line.start];
    for (const next of result.slice(1)) {
      assert.ok(R.canAdd(line, path, next));
      const last = path.at(-1);
      assert.equal(Math.abs(R.x(next) - R.x(last)) + Math.abs(R.y(next) - R.y(last)), 1);
      for (const i of [last, next]) {
        assert.ok(!'~^#'.includes(line.cells[i]));
        if (line.cells[i] === '-') assert.equal(R.y(last), R.y(next));
        if (line.cells[i] === '|') assert.equal(R.x(last), R.x(next));
        assert.equal(R.tile(...R.point(i)), i);
      }
      assert.ok(!R.ready(line, path));
      assert.ok(R.solve(line, path, withStar), 'A partial solution needs a continuation');
      path.push(next);
      assert.ok(!R.canAdd(line, path, last));
    }
    assert.ok(R.ready(line, path));
    const curve = R.curve(path, line);
    assert.equal(curve.arrived, true);
    assert.equal(curve.marks.length, path.length + 1);
    curve.positions.forEach(({ u, v, angle }, j) => {
      assert.ok(Number.isFinite(angle));
      const prev = curve.loc(j - 1);
      assert.ok(Math.hypot(u - prev.u, v - prev.v) <= 0.51, 'train jumps');
    });
    state.active = k;
    state.tracks[k] = [...path];
    state.tickets[k] = { path, at: 500 };
    state.cleared = k + 1;
    same(R.restore(state), state);
  }
  const code = R.encode(line);
  const imported = R.decode(code);
  assert.equal(imported.cells, line.cells);
  assert.equal(imported.limit, lengths[k][1]);
  assert.equal(R.encode(imported), code);
  state.studio = { code, path: [imported.start] };
  same(R.restore(state), state);
}
const fresh = R.restore();
const old = R.restore({
  cleared: 5,
  active: 4,
  tracks: [[14, 0, 3]],
  tickets: [{ path: [14, 20] }],
  studio: { code: 'invalid' },
});
same(old, fresh);
assert.equal(R.restore({ tracks: [[14, 15, 14, 16]] }).tracks[0].length, 2);
assert.equal(R.canAdd(R.lines[0], [14], 13), false);
assert.equal(R.canAdd(R.lines[0], [14], 6), false);
assert.equal(R.tile(-1, 4), -1);
assert.equal(R.ready(R.lines[0], [14, 20]), false);
assert.equal(R.solve(R.lines[0], [14, 21, 22, 29, 30, 31, 32, 25, 18, 19, 20]), null);
const base = R.lines[0].cells;
for (const invalid of [
  base.replace('P', '.'),
  base.replace('*', '.'),
  base.replace('#', 'S'),
  base.replace('..', 'PP').replace('^', 'P'),
  base.replace('S..', 'S##').replace('..#..~~', '#.#..~~'),
  base.slice(1),
  base + '#',
]) {
  assert.equal(R.custom(invalid, 'spring'), null);
}
for (const junk of [
  null,
  3,
  {},
  false,
  '',
  '<svg>',
  'PINE1-1-' + 'P'.repeat(35),
  R.encode(R.lines[0]) + 'A',
]) {
  assert.equal(R.decode(junk), null);
}
console.log(
  'PASS: five normal + star routes, bridge axes, hints, rolling stock, ticket saves, custom blueprints and malformed inputs',
);

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { setTimeout as wait } from 'node:timers/promises';
import { room } from './room.mjs';

const models = ['GPT', 'Grok', 'Gemini', 'DeepSeek'];
const ready = Object.fromEntries(models.map((n) => [n, true]));
const start = { op: 'start', models, rounds: 4 };
async function finish(r) {
  for (let i = 0; i < 100 && r.state().left; i++) await wait(5);
  assert.equal(r.state().left, 0);
}
test('点名、私信范围、个人记忆和重启', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'salon-'));
  const file = join(dir, 'test.db');
  const prompts = [];
  const options = {
    ready,
    delay: 1,
    call: async (n, p) => {
      prompts.push([n, p]);
      return JSON.stringify(
        n === 'Grok'
          ? { memory: '松子', diary: '秘密', to: 'GPT', letter: '贝壳', visit: 'GPT' }
          : { say: '嗨' },
      );
    },
  };
  let r = room(file, options);
  t.after(() => {
    r.close();
    rmSync(dir, { recursive: true, force: true });
  });
  r.action({ op: 'send', text: '@Grok 今天好吗' });
  r.action(start);
  await finish(r);
  assert.deepEqual(
    prompts.map((p) => p[0]),
    ['Grok', 'GPT', 'Gemini', 'DeepSeek'],
  );
  assert.match(prompts[1][1], /贝壳/);
  assert.doesNotMatch(prompts[2][1], /松子|秘密|贝壳/);
  assert.doesNotMatch(JSON.stringify(r.state()), /松子/);
  r.close();
  r = room(file, options);
  assert.equal(r.state().left, 0);
  assert.equal(r.state().seats[1].used, 1);
  r.action({ ...start, models: ['Grok'], rounds: 1 });
  await finish(r);
  assert.match(prompts.at(-1)[1], /松子/);
});
test('暂停后丢弃迟到的回复', async (t) => {
  const r = room(':memory:', {
    ready,
    call: async () => {
      await wait(10);
      return '{"say":"late"}';
    },
  });
  t.after(() => r.close());
  r.action(start);
  r.action({ op: 'pause' });
  await wait(30);
  assert.equal(r.state().log.length, 0);
  assert.equal(r.state().left, 0);
});
test('排练时每位居民说自己的话，并回应岛主', async (t) => {
  const r = room(':memory:', { demo: true, delay: 1, ready });
  t.after(() => r.close());
  r.action({ op: 'send', text: '@Grok 你看见船了吗' });
  r.action(start);
  await finish(r);
  const said = Object.fromEntries(
    r
      .state()
      .log.filter((m) => m.dest === 'all' && m.who !== '岛主' && m.who !== '岛讯')
      .map((m) => [m.who, m.body]),
  );
  assert.match(said.Grok, /听见了「@Grok 你看见船了吗」/);
  assert.match(said.Grok, /斗篷|灯塔|潮声|邮袋/);
  assert.match(said.GPT, /键帽|印刷室|逗号/);
  assert.doesNotMatch(said.GPT, /听见了/);
  assert.match(said.Gemini, /花房|星图|望远镜/);
  assert.match(said.DeepSeek, /壁炉|潮线|地名/);
  assert.equal(new Set(Object.values(said)).size, 4);
  assert.ok(r.state().log.some((m) => m.dest === 'diary' && m.who === 'Grok'));
  const notes = r.state().log.filter((m) => m.dest !== 'all' && m.dest !== 'diary' && m.dest !== 'memory');
  if (notes.length > 1) assert.equal(new Set(notes.map((m) => m.body)).size, notes.length);
});
test('失败不重试，额度到顶不再调用', async (t) => {
  const r = room(':memory:', {
    ready,
    delay: 1,
    call: async (n) => {
      if (n === 'GPT') throw Error('HTTP 429');
      return '{"say":""}';
    },
  });
  t.after(() => r.close());
  r.action({ ...start, models: ['GPT', 'DeepSeek'], rounds: 16 });
  await finish(r);
  assert.equal(r.state().seats[0].used, 1);
  assert.equal(r.state().seats[3].used, 3);
  assert.throws(() => r.action({ ...start, models: ['DeepSeek'] }));
});

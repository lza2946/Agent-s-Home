import { test } from 'node:test';
import assert from 'node:assert/strict';

test('三个 API 分别使用自己的密钥，拒绝重定向，不回显上游错误内容', async (t) => {
  const providers = ['Grok', 'Gemini', 'DeepSeek'];
  for (const [i, key] of ['XAI_API_KEY', 'GEMINI_API_KEY', 'DEEPSEEK_API_KEY'].entries())
    process.env[key] = 'test-' + i;
  const { request } = await import('./providers.mjs');
  const sent = [];
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    sent.push([new URL(url).hostname, opts.headers.Authorization, opts.redirect]);
    return Response.json({ choices: [{ message: { content: 'hello' } }] });
  });
  for (const n of providers) assert.equal(await request(n, 'hello'), 'hello');
  assert.deepEqual(sent, [
    ['api.x.ai', 'Bearer test-0', 'error'],
    ['generativelanguage.googleapis.com', 'Bearer test-1', 'error'],
    ['api.deepseek.com', 'Bearer test-2', 'error'],
  ]);
  globalThis.fetch.mock.mockImplementation(async () => new Response('sensitive', { status: 401 }));
  await assert.rejects(request('DeepSeek', 'hello'), { message: 'HTTP 401' });
});

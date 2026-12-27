import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const env = process.env;
const win = process.platform === 'win32';
const npmCLI = join(env.APPDATA || '', 'npm/node_modules/@openai/codex/bin/codex.js');
const cli = env.CODEX_BIN || (win && existsSync(npmCLI) ? npmCLI : win ? 'codex.exe' : 'codex');
function hasCodex() {
  if (env.USE_CODEX === '0') return false;
  if (env.CODEX_BIN) return existsSync(env.CODEX_BIN) || !/[\\/]/.test(env.CODEX_BIN);
  if (win && existsSync(npmCLI)) return true;
  const names = win ? ['codex.exe', 'codex.cmd', 'codex'] : ['codex'];
  return (env.PATH || '')
    .split(win ? ';' : ':')
    .some((dir) => names.some((name) => dir && existsSync(join(dir, name))));
}

async function codex(prompt, signal) {
  const cwd = mkdtempSync(join(tmpdir(), 'echo-'));
  try {
    const args = [
      'exec',
      '--ephemeral',
      '--ignore-user-config',
      '--skip-git-repo-check',
      '--sandbox',
      'read-only',
      '--disable',
      'shell_tool',
      '--disable',
      'apps',
      '-c',
      'web_search="disabled"',
      '-o',
      'reply.txt',
      '-',
    ];
    const js = cli.endsWith('.js');
    // Never pass the other residents' credentials to the CLI.
    const clean = Object.fromEntries(
      Object.entries(env).filter(([k]) =>
        /^(PATH|PATHEXT|HOME|USERPROFILE|SYSTEMROOT|WINDIR|APPDATA|LOCALAPPDATA|TEMP|TMP|CODEX_HOME|HTTPS?_PROXY|NO_PROXY)$/i.test(
          k,
        ),
      ),
    );
    await new Promise((resolve, reject) => {
      const child = spawn(js ? process.execPath : cli, js ? [cli, ...args] : args, {
        cwd,
        env: clean,
        windowsHide: true,
        stdio: ['pipe', 'ignore', 'ignore'],
      });
      const abort = () => {
        if (!child.pid) return;
        if (win) spawn('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true });
        else child.kill();
      };
      signal.addEventListener('abort', abort, { once: true });
      child.on('error', reject);
      child.on('close', (code) => {
        signal.removeEventListener('abort', abort);
        code === 0 ? resolve() : reject(new Error('CLI'));
      });
      child.stdin.on('error', () => {});
      child.stdin.end(prompt);
    });
    return readFileSync(join(cwd, 'reply.txt'), 'utf8');
  } finally {
    rmSync(cwd, { recursive: true, force: true, maxRetries: 2 });
  }
}

const routes = {
  Grok: ['https://api.x.ai/v1/chat/completions', env.XAI_API_KEY, env.GROK_MODEL || 'grok-4.7'],
  Gemini: [
    'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    env.GEMINI_API_KEY,
    env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  ],
  DeepSeek: [
    'https://api.deepseek.com/chat/completions',
    env.DEEPSEEK_API_KEY,
    env.DEEPSEEK_MODEL || 'deepseek-flash',
  ],
};
export const available = {
  GPT: hasCodex(),
  ...Object.fromEntries(Object.entries(routes).map(([name, [, key]]) => [name, !!key])),
};

export async function request(name, prompt, signal) {
  if (name === 'GPT') return codex(prompt, signal);
  const [url, key, model] = routes[name];
  const response = await fetch(url, {
    method: 'POST',
    signal,
    redirect: 'error',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 800,
      ...(name === 'DeepSeek' ? { thinking: { type: 'disabled' } } : {}),
    }),
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return (await response.json()).choices[0].message.content;
}

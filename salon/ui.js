const $ = (s) => document.querySelector(s);
const node = (type, text, cls = '') =>
  Object.assign(document.createElement(type), { textContent: text, className: cls });
const marks = { GPT: 'P', Grok: 'X', Gemini: 'G', DeepSeek: 'D' };
const portraits = {
  Grok: 'residents/grok/portrait.jpg',
  Gemini: 'residents/gemini/portrait.jpg',
};
function face(name) {
  if (portraits[name]) {
    const img = node('img', '', 'face');
    img.src = portraits[name];
    img.alt = '';
    return img;
  }
  return node('i', marks[name] || name[0]);
}
let view = 'all',
  state,
  prev = '',
  seq = 0,
  selected = new Set();
function render(data) {
  state = data;
  $('#guide').hidden = true;
  $('#controls').hidden = false;
  $('#subtitle').textContent = data.demo ? '离线排练 · 预写台词，不调用模型' : '回声屿 · 壁炉旁';
  $('#notice').textContent = data.demo
    ? '排练记录只在本次服务中保留。'
    : '只勾选你同意调用的模型。公开记录会发给入座模型，API 可能另行收费。';
  const active = data.left > 0;
  $('#start').textContent = active ? '暂停夜谈' : '点灯开聊';
  $('#start').disabled =
    !active && !data.seats.some((s) => selected.has(s.name) && s.ready && s.used < s.limit);
  $('#rounds').disabled = active;
  $('#status').textContent = active
    ? (data.busy ? data.busy + ' 在想…' : '等下一位') + ' · 余 ' + data.left
    : '已暂停';
  const stamp = JSON.stringify([data.seats, active, data.party.slice().sort()]);
  if ($('#seats').dataset.key !== stamp) {
    $('#seats').dataset.key = stamp;
    $('#seats').replaceChildren();
    $('#tags').replaceChildren();
    for (const s of data.seats) {
      const row = node('label', '', 'seat ' + s.name);
      const check = node('input');
      check.type = 'checkbox';
      check.checked = active ? data.party.includes(s.name) : selected.has(s.name);
      check.disabled = active || !s.ready || s.used >= s.limit;
      check.onchange = () => {
        if (check.checked) selected.add(s.name);
        else selected.delete(s.name);
        render(state);
      };
      row.append(
        check,
        face(s.name),
        node('b', s.name),
        node('small', !s.ready ? (s.name === 'GPT' ? '未找到 CLI' : '未填 Key') : s.used + ' / ' + s.limit),
      );
      $('#seats').append(row);
      if (s.error) $('#seats').append(node('small', s.name + ' · ' + s.error, 'error'));
      const tag = node('button', '@' + s.name);
      tag.type = 'button';
      tag.onclick = () => {
        const t = $('textarea');
        t.value = '@' + s.name + ' ' + t.value;
        t.focus();
      };
      $('#tags').append(tag);
    }
  }
  $('form').hidden = view !== 'all';
  const key = view + ':' + data.log.at(-1)?.id;
  if (prev === key) return;
  const feed = $('#feed');
  const follow = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 70 || !prev;
  prev = key;
  feed.replaceChildren();
  for (const m of data.log) {
    if ((['all', 'diary'].includes(m.dest) ? m.dest : 'letters') !== view) continue;
    const item = node('section', '', 'msg ' + m.who);
    const time = new Date(m.t).toLocaleString('zh-CN', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const who = node('b', m.who + (view === 'letters' ? ' → ' + m.dest : ''));
    if (portraits[m.who]) who.prepend(face(m.who));
    item.append(who, node('small', time), node('p', m.body));
    feed.append(item);
  }
  if (!feed.childElementCount) {
    feed.append(
      node(
        'p',
        {
          all: '今晚，谁先开口？\n留个话题，选好居民，再点「点灯开聊」。',
          letters: '还没有寄出的信。\n居民之间的信只给双方和本机岛主看。',
          diary: '这一页还空着。\n居民可以在发言后记下一件小事。',
        }[view],
        'empty',
      ),
    );
  }
  if (follow) feed.scrollTop = feed.scrollHeight;
}
async function sync(action) {
  const id = ++seq;
  try {
    const r = await fetch('/room', {
      headers: { 'X-Isle': 'salon' },
      ...(action ? { method: 'POST', body: JSON.stringify(action) } : {}),
    });
    if (!r.ok) throw Error();
    const data = await r.json();
    if (!state) selected = new Set(data.demo ? data.seats.map((s) => s.name) : []);
    if (id === seq) render(data);
    return true;
  } catch {
    $('#status').textContent = action ? '操作失败，请重试' : '服务已断开';
    return false;
  }
}
$('#start').onclick = () =>
  sync(
    state.left
      ? { op: 'pause' }
      : { op: 'start', models: [...selected], rounds: Number($('#rounds').value) },
  );
document.querySelectorAll('nav button').forEach(
  (b) =>
    (b.onclick = () => {
      if (!state) return;
      $('nav .active').classList.remove('active');
      b.classList.add('active');
      view = b.dataset.view;
      prev = '';
      render(state);
    }),
);
$('form').onsubmit = async (e) => {
  e.preventDefault();
  const t = $('textarea'),
    text = t.value.trim();
  if (!text || t.disabled) return;
  t.disabled = true;
  if (await sync({ op: 'send', text })) {
    t.value = '';
    $('#feed').scrollTop = $('#feed').scrollHeight;
  }
  t.disabled = false;
  t.focus();
};
$('textarea').onkeydown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    $('form').requestSubmit();
  }
};
if (['127.0.0.1', 'localhost'].includes(location.hostname) && ['48631', '48632'].includes(location.port)) {
  sync();
  setInterval(() => sync(), 1500);
}

// A local puzzle maker. Import opens a preview, only "保存并试车" writes to the save.
(() => {
  'use strict';
  const E = window.Echo,
    { rail: R, $, btn, icon, state: s } = E;
  const tools = {
    '.': '草地',
    '#': '松林',
    '^': '山石',
    '~': '水面',
    '-': '横桥',
    '|': '竖桥',
    P: '包裹',
    '*': '星星',
    S: '起点',
    E: '终点',
  };
  const seasons = ['春花', '盛夏', '金秋', '初雪', '星夜'];
  function studio() {
    const prev = R.decode(s.railway.studio?.code);
    const seed = prev || R.lines[0];
    const snapshots = [];
    let selected = '#',
      cells = seed.cells,
      season = seed.season,
      valid = null;
    E.open(
      '松针小铁道 · 造景室',
      '<header class="rail-head">' +
        btn('railBook', icon('back', 17) + '车票夹', 'rail-book') +
        '<div class="rail-title"><b>造景室</b></div>' +
        '<select id="rail-season" aria-label="季节">' +
        R.lines
          .map((line, i) => '<option value="' + line.season + '">' + seasons[i] + '</option>')
          .join('') +
        '</select>' +
        '</header><div class="rail-work"><div class="rail-field">' +
        '<canvas id="rail-land" width="' +
        R.W +
        '" height="' +
        R.H +
        '" aria-label="铁路设计图"></canvas>' +
        '<div id="rail-grid" role="group" aria-label="点一格替换地形"></div></div>' +
        '<div class="rail-tools"><div id="rail-palette" role="group" aria-label="画笔"></div>' +
        '<p id="rail-advice">选画笔，再点地图。起点在最左列，终点在最右列。</p>' +
        '<div class="rail-keys"><button class="rail-key" id="rail-undo">撤回</button><button class="rail-key" id="rail-sheet">图纸</button></div></div></div>' +
        '<div class="rail-desk"><div class="rail-guide"><div><b role="status" id="rail-valid"></b><p>保存会更新唯一的自建线路。想留住旧版，先复制图纸。</p></div></div>' +
        '<button id="rail-play" class="rail-key rail-go">保存并试车</button></div>' +
        '<section id="rail-exchange" hidden><div><b>离线图纸</b><button id="rail-fold">收起 ' +
        icon('close', 16) +
        '</button></div>' +
        '<p>复制给朋友，或粘贴一份 PINE1 图纸预览。图纸不含铺好的轨道。</p>' +
        '<input id="rail-code" maxlength="60" type="text" aria-label="图纸短码" autocomplete="off" spellcheck="false" placeholder="PINE1-…">' +
        '<div class="rail-keys"><button class="rail-key" id="rail-copy">复制当前图纸</button><button class="rail-key rail-go" id="rail-read">预览图纸</button></div>' +
        '<p role="status" id="rail-result"></p></section>',
      { cls: 'rail-view rail-studio', noHead: true },
    );
    const ctx = $('rail-land').getContext('2d'),
      play = $('rail-play'),
      code = $('rail-code'),
      result = $('rail-result');
    const advice = $('rail-advice'),
      sheet = $('rail-exchange'),
      pick = $('rail-season');
    const note = (msg) => (advice.textContent = msg);
    function remember() {
      snapshots.push({ cells, season });
      if (snapshots.length > 60) snapshots.shift();
    }
    function edit(i) {
      if (cells[i] === selected) return;
      if (selected === 'S' && R.x(i) !== 0) return note('起点只能放在最左列。');
      if (selected === 'E' && R.x(i) !== 6) return note('终点只能放在最右列。');
      if ('SE'.includes(cells[i])) return note('先用对应的起点或终点画笔，把车站挪到新位置。');
      if (cells[i] === '*') return note('星星要保留一颗。先用星星画笔把它挪走。');
      if (selected === 'P' && cells.split('P').length > 3) return note('一列车最多能装下三个包裹。');
      remember();
      const chars = [...cells];
      if ('SE*'.includes(selected)) chars[chars.indexOf(selected)] = '.';
      chars[i] = selected;
      cells = chars.join('');
      note('选画笔，再点地图。改用草地就能擦掉地形。');
      paint();
    }
    const buttons = Array.from(cells, (_, i) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.onclick = () => edit(i);
      $('rail-grid').append(el);
      return el;
    });
    function select(mark) {
      selected = mark;
      for (const el of $('rail-palette').children)
        el.setAttribute('aria-pressed', el.dataset.mark === mark);
      note(
        {
          S: '点最左列，移动起点。',
          E: '点最右列，移动终点。',
          '*': '点一格，把星星移到那里。',
          '|': '竖桥只许上下直行。',
          '-': '横桥只许左右直行。',
          P: '放一到三个包裹。',
        }[selected] || '点地图画出' + tools[selected] + '。',
      );
    }
    Object.entries(tools).forEach(([mark, label]) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.dataset.mark = mark;
      el.textContent = label;
      el.setAttribute('aria-pressed', mark === selected);
      el.onclick = () => select(mark);
      $('rail-palette').append(el);
    });
    function paint() {
      valid = R.custom(cells, season);
      const line = valid || R.board({ season, rows: cells.match(/.{7}/g), limit: 22 });
      const path = [line.start];
      R.draw(
        ctx,
        R.landscape(line),
        R.curve(path, line),
        line,
        { pos: 68, path, options: [], ready: false, driving: false },
        1.7,
      );
      pick.value = season;
      $('rail-valid').textContent = valid
        ? '可以通车 · 摘星最少用 ' + valid.limit + ' 段轨道'
        : line.parcels.length
          ? '请留出一条能在 22 段内收齐包裹和星星的路。'
          : '至少放一个包裹。';
      play.disabled = $('rail-copy').disabled = !valid;
      $('rail-undo').disabled = !snapshots.length;
      for (const [i, el] of buttons.entries())
        el.setAttribute('aria-label', R.y(i) + 1 + ' 行 ' + (R.x(i) + 1) + ' 列，' + tools[cells[i]]);
      code.value = valid ? R.encode(valid) : '';
      result.textContent = '';
    }
    pick.onchange = () => {
      remember();
      season = pick.value;
      paint();
    };
    $('rail-undo').onclick = () => {
      if (!snapshots.length) return;
      ({ cells, season } = snapshots.pop());
      paint();
      note('已撤回上一次改动。');
    };
    $('rail-sheet').onclick = () => {
      sheet.hidden = false;
      code.value = valid ? R.encode(valid) : '';
      result.textContent = valid ? '' : '当前设计还不能分享。你可以粘贴其他图纸。';
      code.focus();
      code.select();
      sheet.scrollIntoView({ block: 'nearest' });
    };
    $('rail-fold').onclick = () => {
      sheet.hidden = true;
      $('rail-sheet').focus();
    };
    $('rail-copy').onclick = async () => {
      if (!valid) return;
      code.value = R.encode(valid);
      code.focus();
      code.select();
      try {
        await navigator.clipboard.writeText(code.value);
        result.textContent = '已复制图纸。';
      } catch {
        result.textContent = '图纸已经选中，请手动复制。';
      }
    };
    $('rail-read').onclick = () => {
      const layout = R.decode(code.value.trim().toUpperCase());
      if (!layout) {
        result.textContent = '这份图纸不完整或无法通车。原来的画没有改动。';
        return;
      }
      remember();
      cells = layout.cells;
      season = layout.season;
      paint();
      sheet.hidden = true;
      note('预览中。撤回可以还原，保存并试车后才会写入存档。');
      $('rail-sheet').focus();
    };
    play.onclick = () => {
      if (!valid) return;
      const id = R.encode(valid);
      if (s.railway.studio?.code !== id) s.railway.studio = { code: id, path: [valid.start] };
      E.save();
      E.run('rail:studio');
    };
    paint();
  }
  E.on({ railStudio: studio });
})();

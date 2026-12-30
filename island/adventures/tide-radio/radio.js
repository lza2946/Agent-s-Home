// Aki_L's independent, offline chapter: tune three signals and guide the lost lantern home.
(() => {
  'use strict';
  const E = window.Echo,
    { state: s, btn, icon, esc, goBtn } = E;
  const state = () => s.tideRadio; // Import/reset replaces the object; never retain a stale reference.
  const stations = {
    glass: {
      title: '花房 · 风的回声',
      symbol: '01',
      color: 'mint',
      target: [2, 1, 0],
      clue: 'Mori 把风铃旁的一段信号抄在叶片背面：宽宽的波，轻轻的起伏，从中央醒来。',
      found: '「风知道哪朵花还没有睡。」第一段回声辨出了浮灯的海域。',
    },
    cove: {
      title: '拾潮湾 · 潮的回声',
      symbol: '02',
      color: 'blue',
      target: [3, 2, 1],
      clue: 'Brine 从潮池边拾起一枚碎贝壳。刻纹又密又高，开头正朝上方涌去。',
      found: '「潮水把失联的灯往雾中推。」第二段回声记录了两条潮汐航道。',
    },
    attic: {
      title: '观星阁楼 · 星的回声',
      symbol: '03',
      color: 'violet',
      target: [1, 3, 2],
      clue: 'Nagi 把旧天线指向北方：稀疏而深的波纹，从低处向月光升起。',
      found: '「那不是星星，是还没有熄灭的灯。」第三段回声给出了终点。',
    },
  };
  const knobs = [
    { label: '波形密度', values: ['疏', '宽', '密'], codes: [1, 2, 3] },
    { label: '起伏幅度', values: ['轻', '高', '深'], codes: [1, 2, 3] },
    { label: '起始相位', values: ['中央', '高处', '低处'], codes: [0, 1, 2] },
  ];
  const defaults = () => [1, 1, 0];
  const drafts = new Map();
  const dial = (id) => {
    if (!drafts.has(id)) drafts.set(id, defaults());
    return drafts.get(id);
  };
  const ready = () => state().heard.length === Object.keys(stations).length;
  const nodes = {
    dock: { name: '拾潮湾泊位', short: '泊位', x: 13, y: 77, blurb: '小船系在木桩上。海图在膝头展开。' },
    reed: { name: '芦苇浅滩', short: '芦苇', x: 29, y: 45, blurb: '芦苇在风里指向远处的雾。' },
    reef: { name: '碎月礁', short: '碎月礁', x: 40, y: 81, blurb: '银白的礁石露出水面，像摔碎的月亮。' },
    fog: {
      name: '雾中航标',
      short: '航标',
      x: 53,
      y: 19,
      relay: true,
      blurb: '你找到了被雾遮住的航标。它的光指明了安全的海峡。',
    },
    buoy: {
      name: '铜铃浮标',
      short: '浮标',
      x: 72,
      y: 66,
      relay: true,
      blurb: '浮标旁有一小盒灯芯，和一封写着「给归航的人」的信。',
    },
    lantern: {
      name: '失联浮灯',
      short: '浮灯',
      x: 87,
      y: 21,
      blurb: '换上灯芯，对准航标。海面终于亮起一盏新的灯。',
    },
  };
  // Every edge is bidirectional. Waiting changes the tide freely, so no soft lock is possible.
  const routes = [
    ['dock', 'reed', 0],
    ['dock', 'reef', 1],
    ['reed', 'reef', 0],
    ['reed', 'fog', 1],
    ['reef', 'fog', 0],
    ['reef', 'buoy', 1],
    ['fog', 'buoy', 0],
    ['fog', 'lantern', 1],
    ['buoy', 'lantern', 0],
  ];
  const hasBoth = () => state().relays.length === 2;
  const connected = (a, b, tide) =>
    routes.some(([x, y, t]) => t === tide && ((a === x && b === y) || (a === y && b === x)));
  const canSail = (id) =>
    Object.hasOwn(nodes, id) &&
    state().node !== id &&
    connected(state().node, id, state().tide) &&
    (id !== 'lantern' || hasBoth());
  const tideName = (t = state().tide) => (t === 0 ? '退潮' : '涨潮');
  const progress = () =>
    state().lit ? '浮灯已点亮' : ready() ? '航线已开启' : state().heard.length + ' / 3 段信号';
  const actions = (...items) => '<div class="tr-actions">' + items.join('') + '</div>';
  const chip = (str, extra = '') => '<span class="tr-chip ' + extra + '">' + str + '</span>';
  const mapLink = () =>
    btn(
      'tideRadio',
      '<span class="tr-map-icon" aria-hidden="true">⌁</span><span><b>晚风潮汐电台</b><small>' +
        (state().lit ? '浮灯已经照亮夜航' : '海上传来一段陌生信号') +
        '</small></span>' +
        '<span class="tr-map-progress">' +
        progress() +
        ' ' +
        icon('right', 16) +
        '</span>',
      'tr-map-entry'
    );
  E.tideRadioMapLink = mapLink;
  E.tideRadioDecoration = (scene) =>
    scene === 'cove' && state().lit
      ? '<img class="tr-sea-lantern" src="island/adventures/tide-radio/lantern.svg" alt="" aria-hidden="true">'
      : '';
  E.tideRadioPoint = (scene) => {
    // Additive hotspots on unoccupied stretches of the existing illustrations.
    if (scene === 'home') return ['tideRadio', '电台来信', 650, 405, 130, 105, 'minor', 50, 45];
    if (scene === 'glass') return ['tideTune:glass', '接收风讯', 520, 300, 150, 125, 'minor', 50, 40];
    if (scene === 'attic') return ['tideTune:attic', '接收星讯', 1270, 280, 170, 115, 'minor', 50, 45];
    if (scene === 'cove')
      return ready()
        ? ['tideVoyage', state().lit ? '看望浮灯' : '潮汐号出航', 930, 410, 160, 110, 'minor', 50, 40]
        : ['tideTune:cove', '接收潮讯', 930, 410, 160, 110, 'minor', 50, 40];
    return null;
  };
  function stationCard(id, station) {
    const heard = state().heard.includes(id),
      here = s.scene === id;
    const command = heard || here ? 'tideTune:' + id : 'go:' + id;
    const label = heard ? '听回放' : here ? '开始调谐' : '前往' + E.places[id].name;
    return (
      '<article class="tr-station tr-' +
      station.color +
      '">' +
      '<div class="tr-number">' +
      station.symbol +
      '</div><div class="tr-station-copy"><b>' +
      station.title +
      '</b>' +
      '<small>' +
      (heard ? '已收录 · ' + esc(station.found) : '等待信号接收') +
      '</small></div>' +
      btn(
        command,
        label + icon('right', 15),
        'tr-station-btn',
        'aria-label="' + esc(station.title + ' ' + label) + '"'
      ) +
      '</article>'
    );
  }
  function dashboard() {
    const r = state();
    const hero =
      '<section class="tr-hero' +
      (r.lit ? ' tr-lit' : '') +
      '">' +
      '<img src="island/adventures/tide-radio/station.webp" alt="月光下的海边电台、小船与码头浮灯">' +
      '<div class="tr-hero-shade"></div><div class="tr-hero-copy"><span class="tr-kicker"><i></i> Aki_L · ECHO RADIO / 01</span>' +
      '<h3>' +
      (r.lit ? '今夜，浮灯亮了。' : '有一盏灯没有回来。') +
      '</h3><p>' +
      (r.lit
        ? '从此岛上的夜航，多了一颗可以循着回家的光。'
        : '睡前的电台传来三段断续的回声。帮我听清它们，再去海面找那盏迷路的浮灯。') +
      '</p></div><span class="tr-hero-status">' +
      progress() +
      '</span></section>';
    const stationsHtml =
      '<div class="tr-section-title"><div><span class="tr-kicker">FIELD NOTES</span><h3>收集三段海岛信号</h3></div>' +
      '<span class="tr-meter" aria-label="已收录 ' +
      r.heard.length +
      ' 段，共 3 段">' +
      Object.keys(stations)
        .map((id) => '<i class="' + (r.heard.includes(id) ? 'tr-on' : '') + '"></i>')
        .join('') +
      '</span></div>' +
      '<div class="tr-stations">' +
      Object.entries(stations)
        .map(([id, st]) => stationCard(id, st))
        .join('') +
      '</div>';
    const voyage =
      '<div class="tr-depart"><div><span class="tr-kicker">CHAPTER II · NIGHT VOYAGE</span><h3>' +
      (r.lit ? '浮灯日记' : '驶入未标记的海峡') +
      '</h3><p>' +
      (r.lit
        ? '你的航程留下了新的归航记录。'
        : ready()
          ? '三段信号拼出一张海图。去海湾登上潮汐号。'
          : '收齐三段信号后，夜航海图便会展开。') +
      '</p></div>' +
      (ready()
        ? btn(
            s.scene === 'cove' || r.lit ? 'tideVoyage' : 'go:cove',
            (r.lit ? '查看归航记录' : s.scene === 'cove' ? '展开航线' : '前往泊位') + icon('right', 17),
            'tr-primary'
          )
        : chip(icon('lock', 15) + ' 尚未解锁')) +
      '</div>';
    E.open(
      '晚风潮汐电台',
      hero +
        '<div class="tr-body">' +
        stationsHtml +
        voyage +
        actions(btn('map', '回航海图', 'link'), goBtn('home', '回客厅')) +
        '</div>',
      { cls: 'tide-radio tr-dashboard', noHead: true }
    );
  }
  // A visual oscilloscope, not audio synthesis. The dashed trace is the captured reference.
  function curve(values) {
    const [freq, amp, phase] = values;
    const shift = [0, Math.PI / 2, -Math.PI / 2][phase];
    const amplitude = [0, 14, 24, 34][amp];
    return Array.from({ length: 161 }, (_, i) => {
      const x = 20 + i * 2,
        y = 57 - amplitude * Math.sin((i / 160) * Math.PI * 2 * freq + shift);
      return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }).join(' ');
  }
  const wave = (target, current) =>
    '<svg class="tr-scope" viewBox="0 0 360 114" role="img" aria-label="虚线为参考波形，实线为当前波形">' +
    '<defs><pattern id="tr-grid" width="20" height="19" patternUnits="userSpaceOnUse"><path d="M20 0H0V19" fill="none" stroke="#8cbdcf" stroke-opacity=".13"/></pattern></defs>' +
    '<rect width="360" height="114" rx="9" fill="#0b2236"/><rect width="360" height="114" rx="9" fill="url(#tr-grid)"/>' +
    '<path d="M12 57H348" stroke="#7bb2c6" stroke-opacity=".36"/><path d="' +
    curve(target) +
    '" fill="none" stroke="#f8dda1" stroke-width="3" stroke-dasharray="6 6"/>' +
    '<path d="' +
    curve(current) +
    '" fill="none" stroke="#77f0dc" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const matched = (a, b) => a.filter((v, i) => v === b[i]).length;
  function tune(id, message = '', focus = '') {
    const st = stations[id];
    if (!Object.hasOwn(stations, id)) return dashboard();
    if (state().heard.includes(id)) {
      E.open(
        st.title,
        '<div class="tr-playback"><span class="tr-kicker">SIGNAL / ' +
          st.symbol +
          ' · ARCHIVED</span>' +
          wave(st.target, st.target) +
          '<p>' +
          esc(st.found) +
          '</p></div>' +
          actions(btn('tideRadio', '返回电台', 'tr-primary'), goBtn('home', '回家')),
        { cls: 'tide-radio tr-tuning', sub: '信号已经收录', back: 'tideRadio' }
      );
      return;
    }
    if (s.scene !== id) {
      E.open(
        st.title,
        '<p>只有抵达接收点，才能用当地的天线调谐这段信号。</p>' +
          actions(btn('tideRadio', '回电台', 'link'), goBtn(id, '去' + E.places[id].name)),
        { cls: 'tide-radio tr-tuning', back: 'tideRadio' }
      );
      return;
    }
    const values = dial(id),
      count = matched(values, st.target);
    const knobsHtml = knobs
      .map(
        (field, i) =>
          '<fieldset class="tr-knob"><legend>' +
          field.label +
          '</legend><div>' +
          field.values
            .map((label, j) =>
              btn(
                'tideSet:' + id + ':' + i + ':' + field.codes[j],
                label,
                'tr-dial-option' + (values[i] === field.codes[j] ? ' tr-selected' : ''),
                'aria-pressed="' + (values[i] === field.codes[j]) + '"'
              )
            )
            .join('') +
          '</div></fieldset>'
      )
      .join('');
    E.open(
      st.title,
      '<div class="tr-receiver tr-' +
        st.color +
        '"><div class="tr-receiver-top"><span class="tr-kicker">RECEIVER ' +
        st.symbol +
        '</span>' +
        '<span class="tr-match" role="status">匹配 ' +
        count +
        ' / 3</span></div>' +
        '<p class="tr-clue">' +
        esc(st.clue) +
        '</p>' +
        wave(st.target, values) +
        '<p class="tr-wave-key"><span>┄ 参考信号</span><span>━ 当前信号</span></p><div class="tr-knobs">' +
        knobsHtml +
        '</div>' +
        '<div class="tr-feedback" role="status">' +
        esc(
          message || (count === 3 ? '波形已重合，可以收录。' : '调整三个旋钮，让薄荷色实线与金色虚线重合。')
        ) +
        '</div>' +
        actions(
          btn('tideRadio', '回电台', 'link'),
          btn('tideConfirm:' + id, '收录信号 ' + icon('check', 17), 'tr-primary')
        ) +
        '</div>',
      { cls: 'tide-radio tr-tuning', sub: '现场接收 · 无需打开声音', back: 'tideRadio' }
    );
    if (focus) E.dialog.querySelector('[data-do="' + focus + '"]')?.focus({ preventScroll: true });
  }
  function setDial(arg) {
    const [id, k, v, ...rest] = arg.split(':');
    if (rest.length || !Object.hasOwn(stations, id) || s.scene !== id || state().heard.includes(id)) return;
    if (!['0', '1', '2'].includes(k) || !['0', '1', '2', '3'].includes(v) || !knobs[+k].codes.includes(+v))
      return;
    dial(id)[+k] = +v;
    tune(id, '', 'tideSet:' + id + ':' + k + ':' + v);
  }
  function capture(id) {
    if (!Object.hasOwn(stations, id) || s.scene !== id || state().heard.includes(id)) return tune(id);
    if (matched(dial(id), stations[id].target) !== 3)
      return tune(id, '还有旋钮没有对准。看一眼虚线的形状，再试试。');
    state().heard.push(id);
    drafts.delete(id);
    E.save();
    E.render?.();
    E.open(
      '收到了！',
      '<div class="tr-playback"><span class="tr-kicker">SIGNAL ' +
        stations[id].symbol +
        ' / LOCKED</span>' +
        wave(stations[id].target, stations[id].target) +
        '<h3>' +
        esc(stations[id].title) +
        '</h3><p>' +
        esc(stations[id].found) +
        '</p>' +
        '<p class="small">' +
        (ready()
          ? '三段回声已经拼成海图。下一站：拾潮湾。'
          : '还剩 ' + (3 - state().heard.length) + ' 段信号。') +
        '</p></div>' +
        actions(
          btn('tideRadio', '回电台', 'tr-primary'),
          ready() ? goBtn('cove', '去泊位') : btn('map', '打开地图', 'link')
        ),
      { cls: 'tide-radio tr-tuning', back: 'tideRadio', sub: progress() }
    );
  }
  function chart() {
    const r = state();
    const lines = routes
      .map(([a, b, t]) => {
        const live = t === r.tide,
          here = a === r.node || b === r.node;
        return (
          '<line x1="' +
          nodes[a].x * 10 +
          '" y1="' +
          nodes[a].y * 5 +
          '" x2="' +
          nodes[b].x * 10 +
          '" y2="' +
          nodes[b].y * 5 +
          '" class="tr-route ' +
          (live ? 'tr-route-live' : 'tr-route-sleep') +
          (here && live ? ' tr-route-near' : '') +
          '"/>'
        );
      })
      .join('');
    const pins = Object.entries(nodes)
      .map(([id, node]) => {
        const here = r.node === id,
          relay = r.relays.includes(id),
          reachable = canSail(id);
        const symbol = here ? '●' : relay ? '✓' : id === 'lantern' ? '✦' : node.relay ? '◇' : '○';
        return (
          '<span class="tr-pin ' +
          (here ? 'tr-here ' : '') +
          (reachable ? 'tr-reachable ' : '') +
          (relay ? 'tr-relay-found ' : '') +
          (id === 'lantern' ? 'tr-lantern' : '') +
          '" style="--x:' +
          node.x +
          '%;--y:' +
          node.y +
          '%">' +
          btn(
            'tideSail:' + id,
            '<span aria-hidden="true">' + symbol + '</span><small>' + node.short + '</small>',
            'tr-node',
            'aria-label="' +
              esc(node.name + (here ? '，当前位置' : reachable ? '，可抵达' : '，当前不可抵达')) +
              '" ' +
              (reachable ? '' : 'disabled')
          ) +
          '</span>'
        );
      })
      .join('');
    return (
      '<div class="tr-chart"><svg viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs><pattern id="tr-chart-grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#bbd4dc" stroke-opacity=".13"/></pattern>' +
      '<radialGradient id="tr-moon-glow"><stop stop-color="#f9e1a8" stop-opacity=".25"/><stop offset="1" stop-color="#f9e1a8" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="1000" height="500" fill="url(#tr-chart-grid)"/><circle cx="870" cy="105" r="125" fill="url(#tr-moon-glow)"/>' +
      '<path d="M0 325Q150 260 220 500H0Z M230 130Q330 70 373 155Q342 235 280 255Z M310 500Q390 332 480 500Z M455 0Q520 130 620 50L655 0Z M650 500Q720 290 810 360L935 500Z M890 0Q1000 110 1000 0Z" fill="#2e5464" stroke="#557e83" stroke-width="3"/>' +
      '<g>' +
      lines +
      '</g><g transform="translate(920 430)" stroke="#b8c7b9" fill="none"><circle r="27"/><path d="M0-22L8 0 0 22-8 0Z M-22 0H22" stroke-width="1.5"/></g></svg>' +
      '<span class="tr-chart-north">北 · N</span>' +
      pins +
      '</div>'
    );
  }
  function voyage(notice = '') {
    if (!ready()) return dashboard();
    if (state().lit) return ending(notice);
    if (s.scene !== 'cove') {
      E.open(
        '潮汐号的航线',
        '<p>小船还在泊位。去拾潮湾登船，航行中的位置和潮水都会等你回来。</p>' +
          actions(btn('tideRadio', '回电台', 'link'), goBtn('cove', '去泊位')),
        { cls: 'tide-radio tr-tuning', back: 'tideRadio' }
      );
      return;
    }
    const r = state();
    const available = Object.keys(nodes).filter(canSail);
    const list = available
      .map((id) =>
        btn('tideSail:' + id, '驶向' + nodes[id].name + ' ' + icon('right', 16), 'tr-route-button')
      )
      .join('');
    E.open(
      '潮汐号 · 遗失的浮灯',
      '<div class="tr-voyage"><div class="tr-voyage-head"><div><span class="tr-kicker">NAUTICAL CHART · 02</span><h3>未标记的海峡</h3></div>' +
        '<div class="tr-tide tr-tide-' +
        r.tide +
        '"><b>' +
        tideName() +
        '</b><small>航程 ' +
        r.steps +
        ' 步</small></div></div>' +
        chart() +
        '<div class="tr-chart-legend"><span><i></i> 当前潮位的航道</span><span><i></i> 另一潮位的航道</span></div>' +
        '<div class="tr-checkpoints">' +
        chip((r.relays.includes('fog') ? '✓' : '◇') + ' 雾中航标', r.relays.includes('fog') ? 'tr-met' : '') +
        chip(
          (r.relays.includes('buoy') ? '✓' : '◇') + ' 铜铃浮标',
          r.relays.includes('buoy') ? 'tr-met' : ''
        ) +
        '</div>' +
        '<p class="tr-voyage-log" role="status"><b>' +
        nodes[r.node].name +
        '：</b>' +
        esc(notice || nodes[r.node].blurb) +
        '</p>' +
        '<p class="small">实线为当前可通行的潮道。航行一站或等潮，潮位都会翻转；先寻到两个中继点才可登临浮灯。没有时间限制。</p>' +
        '<div class="tr-routes">' +
        list +
        btn('tideWait', '停泊等潮 ' + icon('replay', 16), 'tr-route-button tr-wait') +
        '</div>' +
        '<div class="tr-exit">' +
        btn('tideRadio', '暂停航行 · 回电台', 'link') +
        goBtn('home', '回客厅') +
        '</div></div>',
      { cls: 'tide-radio tr-voyage-dialog', noHead: true }
    );
  }
  const flip = () => {
    const r = state();
    r.tide = 1 - r.tide;
    r.steps = Math.min(999, r.steps + 1);
  };
  function sail(id) {
    if (!ready() || state().lit || s.scene !== 'cove' || !canSail(id)) return;
    const r = state();
    r.node = id;
    flip();
    if (nodes[id].relay && !r.relays.includes(id)) r.relays.push(id);
    if (id === 'lantern') {
      r.lit = true;
      E.save();
      E.render?.();
      return ending('浮灯重新亮起。晚风会把这段新的航线留在你的存档里。');
    }
    E.save();
    voyage();
  }
  function waitTide() {
    if (!ready() || state().lit || s.scene !== 'cove') return;
    flip();
    E.save();
    voyage('海风换了方向。现在是' + tideName() + '，看看哪条航路露出了水面。');
  }
  function ending(notice = '') {
    if (!state().lit) return dashboard();
    const r = state();
    E.open(
      '浮灯归航',
      '<section class="tr-hero tr-lit"><img src="island/adventures/tide-radio/station.webp" alt="暖灯重新亮起的月夜海岛">' +
        '<div class="tr-hero-shade"></div><div class="tr-hero-copy"><span class="tr-kicker"><i></i> ECHO RADIO · SIGNAL RESTORED</span>' +
        '<h3>每一盏灯，都值得被等候。</h3><p>你找到了航标，拾回灯芯，让迷路的浮灯重新成为海上的星星。</p></div>' +
        '<span class="tr-hero-status">航线已点亮</span></section><div class="tr-body">' +
        '<div class="tr-finale-stats">' +
        chip('✓ 三段回声', 'tr-met') +
        chip('✓ 两个中继', 'tr-met') +
        chip('共 ' + r.steps + ' 步') +
        '</div>' +
        '<div class="tr-letter"><span class="tr-kicker">Aki_L 留在电台的字条</span><p>谢谢你陪我听完今夜。世界很大，不过走到再远的地方，也记得给自己留条回家的路。</p></div>' +
        '<div class="tr-message"><label for="tr-message">给下一位夜航者的一句话</label><p class="small">只留在本地存档里，不会发送给任何模型或其他人。</p>' +
        '<input id="tr-message" type="text" maxlength="48" placeholder="例如：慢慢来，海会等你。" value="' +
        esc(r.message) +
        '">' +
        actions(btn('tideSaveMessage', '把话留在浮灯里', 'tr-primary')) +
        '<p role="status" class="tr-message-status">' +
        esc(notice || (r.message ? '已经留下：' + r.message : '')) +
        '</p></div>' +
        actions(btn('tideRadio', '回电台', 'link'), btn('map', '回航海图', 'link'), goBtn('home', '回客厅')) +
        '</div>',
      { cls: 'tide-radio tr-dashboard', noHead: true }
    );
  }
  function saveMessage() {
    if (!state().lit) return;
    const el = E.dialog.querySelector('#tr-message');
    if (!el) return;
    state().message = el.value.trim().slice(0, 48);
    E.save();
    ending(state().message ? '已将你的话留在浮灯里。' : '已清空浮灯留言。');
  }
  E.on({
    tideRadio: dashboard,
    tideTune: (id) => tune(id),
    tideSet: setDial,
    tideConfirm: capture,
    tideVoyage: () => voyage(),
    tideSail: sail,
    tideWait: waitTide,
    tideSaveMessage: saveMessage,
  });
})();

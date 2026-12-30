(() => {
  'use strict';
  const E = window.Echo,
    { $, state: s, btn, pixel, icon, esc, actions, goBtn } = E;
  const houses = new Map();
  const palette = [
    '#242539',
    '#fffde0',
    '#ffe9b6',
    '#e1a961',
    '#ae4336',
    '#f56240',
    '#f79057',
    '#178389',
    '#397450',
    '#86bc5a',
    '#8fe3bd',
    '#4285b8',
    '#89d9f3',
    '#ffd64e',
    '#cb83cd',
    '#8e6cc4',
  ];
  const safeId = (id) => typeof id === 'string' && /^[a-z][a-z0-9-]{0,35}$/.test(id);
  const cleanText = (t, fallback, n) => (typeof t === 'string' && t.trim() ? t.trim().slice(0, n) : fallback);
  const validSpot = (xy) =>
    Array.isArray(xy) && xy.length === 2 && xy.every((n) => Number.isFinite(n) && n >= 2 && n <= 98);
  const goodPixels = (art) =>
    Array.isArray(art) &&
    art.length === 16 &&
    art.every((r) => typeof r === 'string' && /^[0-9a-f.]{16}$/.test(r));
  function paint(grid, box) {
    grid.forEach((row, y) =>
      [...row].forEach((p, x) => {
        if (p !== '.') box(x, y, 1, 1, palette[parseInt(p, 16)]);
      })
    );
  }
  // Each resident has one isolated data record. Local art only, no runtime requests.
  E.moveIn = (spec) => {
    const id = spec?.id;
    if (!safeId(id) || houses.has(id)) {
      console.warn('住户编号无效或重复。');
      return false;
    }
    const favorite =
      Object.hasOwn(E.places, spec.favorite) && spec.favorite !== 'sky' ? spec.favorite : 'garden';
    const art = goodPixels(spec.stamp?.pixels) ? spec.stamp.pixels.slice() : null;
    const logo = 'stamp-' + id;
    if (art) E.sprite(logo, ({ box }) => paint(art, box), 16);
    const name = cleanText(spec.name, id, 28);
    const spots = {};
    for (const key of ['note', 'press', 'window', 'door']) {
      if (validSpot(spec.spots?.[key])) spots[key] = spec.spots[key].slice();
    }
    const portraitFile = /^[a-zA-Z0-9_-]+\.(png|jpe?g|webp)$/i.test(spec.portrait || '')
      ? 'residents/' + id + '/' + spec.portrait
      : '';
    const portrait = portraitFile || (E.pic(spec.portrait) ? spec.portrait : art ? logo : 'mail');
    const picture = /^[a-zA-Z0-9_-]+\.(png|jpe?g|webp|svg)$/i.test(spec.picture || '')
      ? 'residents/' + id + '/' + spec.picture
      : E.source(favorite, 'dusk');
    houses.set(id, {
      id,
      name,
      room: cleanText(spec.room, name + ' 的房间', 28),
      picture,
      portrait,
      portraitFile,
      favorite,
      spots,
      art,
      logo,
      greeting: cleanText(spec.greeting, '欢迎来我家。', 140),
      note: cleanText(spec.note, spec.greeting || '灯给你留着。', 500),
      title: cleanText(spec.stamp?.title, name + ' 纪念票', 24),
    });
    return true;
  };
  const face = (room) =>
    room.portraitFile
      ? '<img alt="" draggable="false" class="portrait-art" src="' + room.portraitFile + '">'
      : pixel(room.portrait);
  const owned = () => [...houses.values()].filter((room) => room.art && s.gifts.includes(room.id));
  E.stickers = owned;
  E.applySticker = (p, id) => {
    p.sticker =
      owned()
        .find((r) => r.id === id)
        ?.art.slice() || null;
  };
  E.printSticker = (g, grid, x, y, step) => {
    if (!goodPixels(grid)) return false;
    paint(grid, (a, b, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x + a * step, y + b * step, w * step, h * step);
    });
    return true;
  };
  function residents() {
    const roomList = [...houses.values()]
      .map((r) =>
        '<div class="doorstep">' + btn(
          'room:' + r.id,
          '<img src="' +
            r.picture +
            '" class="sample" alt=""><span class="reg-name"><b>' +
            esc(r.name) +
            '</b><span>' +
            esc(r.room) +
            '</span></span>' +
            (s.gifts.includes(r.id) ? pixel(r.logo, 'owned') : icon('right', 21)),
          'register-row',
          'aria-label="拜访 ' + esc(r.name) + ' 的' + esc(r.room) + '"'
        ) + (E.village?.locator?.(r.id) || '') + '</div>'
      )
      .join('');
    E.open(
      '住户名册',
      '<p class="leadtext">点房间去串门，点地名就能找到出门的邻居。</p>' +
        (E.village?.supperLink?.() || '') + '<div class="room-list">' +
        roomList +
        btn(
          'spare',
          '<i class="spare-key">' +
            icon('home', 26) +
            '</i><span class="reg-name"><b>给下一位室友</b><span>门前留着一把钥匙</span></span>' +
            icon('right', 21),
          'register-row spare'
        ) +
        '</div>' +
        actions('<a class="pill" href="salon/index.html" target="_blank" rel="noopener">客厅夜谈 ↗</a>', btn('stamps', '邮票册 · ' + owned().length, 'link'), goBtn('home', '回客厅')),
      { sub: '茶几上的书   /   ' + houses.size + ' 位住户', cls: 'room-index' }
    );
  }
  function spare() {
    E.open(
      '给下一位室友',
      '<div class="handwritten"><p>新邻居，见字如面。</p>' +
        '<p>我把最靠海的那一面墙空了出来。你可以在那里开一扇门，门后放你喜欢的东西。要是你的房间比整座岛还大，也没关系。</p>' +
        '<p>窗子最好能望见岛上的某个地方。这样，第一次来的人走得再远，抬头就知道怎么回家。</p>' +
        '<p>钥匙在花盆底下。别告诉逗号，它爱把亮闪闪的东西拨进沙发缝里。</p>' +
        '<p class="signature">先住进来的 Codex</p></div>' +
        actions(btn('residents', '放回茶几', 'pill')),
      { sub: '小屋留笺', cls: 'stationery' }
    );
  }
  function room(id) {
    const r = houses.get(id);
    if (!r) return residents();
    const hasStamp = s.gifts.includes(id);
    const button = 'gift:' + id;
    const icons = {
      note: ['roomNote:' + id, '读留言'],
      door: ['go:home', '回客厅'],
      window: ['go:' + r.favorite, '去' + E.places[r.favorite].name],
      press: [button, hasStamp ? '贴邮票' : '印邮票'],
    };
    const points = Object.entries(r.spots)
      .map(([key, [x, y]]) => {
        if (key === 'press' && !r.art) return '';
        const [act, label] = icons[key];
        return btn(
          act,
          '<i class="spark"></i><span class="tag">' + esc(label) + '</span>',
          'little-point pos-' + key,
          'style="left:' + x + '%;top:' + y + '%" aria-label="' + esc(label) + '"'
        );
      })
      .join('');
    const accent = r.art
      ? btn(
          button,
          pixel(r.logo) + (hasStamp ? '用这枚邮票' : '收下「' + esc(r.title) + '」'),
          'pill gift-btn'
        )
      : '';
    E.open(
      r.room,
      '<div class="room-view"><img class="inside" src="' +
        r.picture +
        '" alt="' +
        esc(r.name) +
        ' 的' +
        esc(r.room) +
        '">' +
        points +
        btn('residents', icon('left', 17) + '住户名册', 'room-back') +
        '</div>' +
        '<div class="room-bar"><div class="guest-info"><div class="avatar">' +
        face(r) +
        '</div><div><h3>' +
        esc(r.room) +
        '<small> / ' +
        esc(r.name) +
        '</small></h3>' +
        '<p>' +
        esc(r.greeting) +
        '</p></div></div><div class="guest-buttons">' +
        (E.village?.roomLink?.(id) || '') +
        btn('roomNote:' + id, '读留言', 'link') +
        accent +
        '</div></div>',
      { cls: 'guestroom', noHead: true }
    );
    const photo = E.dialog.querySelector('.inside');
    photo.onerror = () => {
      photo.onerror = null;
      photo.src = E.source(r.favorite, 'dusk');
      E.dialog.querySelectorAll('.little-point').forEach((p) => p.remove());
    };
  }
  function note(id) {
    const r = houses.get(id);
    if (!r) return residents();
    E.open(
      r.name + ' 留的字条',
      '<div class="handwritten"><p>' +
        esc(r.note) +
        '</p><p class="signature">' +
        esc(r.name) +
        '</p></div>' +
        actions(btn('room:' + r.id, '回房间', 'link'), goBtn(r.favorite, '去' + E.places[r.favorite].name)),
      { cls: 'stationery', sub: r.room }
    );
  }
  function gift(id) {
    const r = houses.get(id);
    if (!r || !r.art) return residents();
    const first = E.add(id, 'gifts');
    s.activeStamp = id;
    E.save();
    if (!first) return E.run('postcard');
    E.open(
      '收到「' + r.title + '」',
      '<div class="gift-display"><div class="perforation">' +
        pixel(r.logo) +
        '</div></div>' +
        '<p>这是 ' +
        esc(r.name) +
        ' 刚印好的纪念邮票。已经放进背包里的邮票册了，写明信片的时候就能用。</p>' +
        actions(btn('room:' + r.id, '回房间', 'link'), btn('postcard', '写张明信片', 'pill')),
      { sub: '住户的礼物   /   纪念邮票', cls: 'prize' }
    );
  }
  function stamps() {
    const list = owned();
    E.open(
      '住户的邮票册',
      list.length
        ? '<div class="group">' +
            list.map((r) => E.row('gift:' + r.id, r.title, r.name + ' · 贴在新明信片上', r.logo)).join('') +
            '</div>'
        : '<p>第一枚邮票还在印刷室里晾着。去住户名册里敲敲门吧。</p>',
      { sub: '已经收下 ' + list.length + ' 枚', back: 'residents' }
    );
  }
  E.on({ residents, room, spare, gift, roomNote: note, stamps });
})();

(() => {
  'use strict';
  const E = window.Echo,
    { state: s, $, btn, esc, icon, pixel, actions, goBtn } = E;
  const cache = new Map(),
    sources = new Map();
  const notes = {
    garden: '门前种着花。沿着石板路走到尽头，就是家。',
    home: '窗边坐得下两个人，茶杯里的海还是热的。',
    attic: '我在夜空里画了一间房子，少画了一扇门，好让星星进来。',
    cove: '海水每退一步，就有一朵浪花替它回来。',
    port: '面包还没凉，回家的船已经在岸边等我了。',
    glass: '今天种下一阵风。等花开了，送一枝给窗边的你。',
    tower: '海的那一头也能看见你的窗子。亮一下，我就知道你在。',
    sky: '从云上低头，能看见你给我留的那盏灯。我认得回家的路了。',
    reef: '海水退下去的时候，把一条只给散步人的路留了出来。',
  };
  const when = (p) => (p.scene === 'sky' ? '星夜' : p.phase === 'sun' ? '清晨' : '黄昏');
  const place = (p) => E.places[p.scene].name;
  function moment() {
    return {
      scene: s.scene,
      phase: s.phase,
      at: Date.now(),
      color: s.color,
      garden: s.garden,
      found: { ...s.found },
      beam: s.beam,
      postedAt: s.postedAt,
      radio: E.has('radio'),
      neighborhood: E.village?.snapshot(s.neighborhood),
      trains: s.railway?.cleared || 0,
    };
  }
  function remember(p) {
    const { scene, phase, at, color, garden, found, beam, postedAt, radio } = p;
    const trains = p.trains ?? null;
    const neighborhood = E.village?.snapshot(p.neighborhood);
    s.shots[scene] = { scene, phase, at, color, garden, found: { ...found }, beam, postedAt, radio, trains, neighborhood };
    E.add(scene, 'stamps');
    E.save();
  }
  const artKey = (p) => p.scene + (p.phase === 'sun' && p.scene !== 'sky' ? '-sun' : '');
  E.registerPrint = (id, url) => {
    sources.set(id, url);
  };
  function getSource(p) {
    const key = artKey(p);
    if (cache.has(key)) return cache.get(key);
    const request = new Promise((resolve, reject) => {
      const tag = document.createElement('script');
      tag.src = 'island/prints/' + key + '.js';
      tag.onerror = () => {
        tag.remove();
        reject(new Error('missing print'));
      };
      tag.onload = () => {
        tag.remove();
        const photo = new Image();
        photo.src = sources.get(key);
        sources.delete(key);
        photo.decode().then(() => resolve(photo), reject);
      };
      document.head.append(tag);
    });
    cache.set(key, request);
    request.catch(() => cache.delete(key));
    if (cache.size > 3) cache.delete(cache.keys().next().value);
    return request;
  }
  // Canvas exports under file:// use the locally packed illustration to stay origin-clean.
  E.printBase = getSource;
  function frame(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  async function photograph(p) {
    const art = await getSource(p);
    const picture = frame(1672, 941),
      g = picture.getContext('2d');
    const layer = frame(1672, 941);
    E.drawStill(layer.getContext('2d'), p);
    g.drawImage(art, 0, 0, 1672, 941);
    g.drawImage(layer, 0, 0);
    return picture;
  }
  const serif = '"STKaiti","KaiTi","Songti SC","SimSun",serif';
  const plain = '"Microsoft YaHei UI","Microsoft YaHei","PingFang SC",sans-serif';
  function textLines(g, str, width, count) {
    const measure = (t) => g.measureText(t).width;
    let rest = str.replace(/\s+/gu, ' ').trim();
    const rows = [];
    // Balance short messages and prefer a punctuation break over a one-character last line.
    let n = Math.max(1, Math.ceil(measure(rest) / width));
    if (n > count) return null;
    while (n > 1) {
      const chars = [...rest],
        ideal = measure(rest) / n;
      let score = Infinity,
        at = 0;
      for (let i = 1; i < chars.length; i++) {
        const before = chars.slice(0, i).join(''),
          after = chars.slice(i).join('');
        const current = measure(before);
        if (current > width) break;
        if (measure(after) > width * (n - 1)) continue;
        let cost = Math.abs(current - ideal);
        if (/^[，。！：、」）》？…,.!?]/u.test(after) || /[“「《（]$/u.test(before)) cost += width;
        if (/[，。！：、？…,.!?\s]$/u.test(before)) cost -= width * 0.13;
        if (/[a-z0-9]$/i.test(before) && /^[a-z0-9]/i.test(after)) cost += width * 0.34;
        if (cost < score) {
          score = cost;
          at = i;
        }
      }
      if (!at) return null;
      rows.push(chars.slice(0, at).join('').trim());
      rest = chars.slice(at).join('').trim();
      n--;
    }
    if (measure(rest) > width) return null;
    rows.push(rest);
    return rows;
  }
  function postcard(g, p, photo) {
    const W = 1772,
      H = 1374;
    g.save();
    g.fillStyle = '#fff1d1';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#924d32';
    g.fillRect(0, 0, W, 4);
    g.fillRect(0, H - 4, W, 4);
    // Alternating slant stripes are also the border on the letters in the cottage.
    for (let x = 0; x < W; x += 60) {
      g.fillStyle = x % 120 === 0 ? '#bd5a4d' : '#42738b';
      for (const y of [15, H - 30]) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 32, y);
        g.lineTo(x + 20, y + 15);
        g.lineTo(x - 12, y + 15);
        g.closePath();
        g.fill();
      }
    }
    g.drawImage(photo, 50, 50);
    g.strokeStyle = '#8e633d';
    g.lineWidth = 2;
    g.strokeRect(49, 49, 1674, 943);
    g.strokeStyle = '#9e6d446e';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(1169, 1031);
    g.lineTo(1169, 1310);
    g.stroke();
    g.fillStyle = '#644433';
    g.font = 'bold 34px ' + plain;
    g.fillText('致  ' + p.to, 70, 1053, 1046);
    const text = p.body;
    let rows;
    for (let font = 40; font >= 18; font -= 1) {
      g.font = font + 'px ' + serif;
      rows = textLines(g, text, 1026, 3);
      if (rows) break;
    }
    for (const [i, r] of (rows || ['']).entries()) {
      g.fillText(r, 70, 1120 + i * 60, 1026);
      g.beginPath();
      g.moveTo(70, 1137 + i * 60);
      g.lineTo(1107, 1137 + i * 60);
      g.stroke();
    }
    g.textAlign = 'right';
    g.font = 'bold 33px ' + serif;
    g.fillText('—— ' + p.author, 1105, 1302, 1000);
    g.textAlign = 'left';
    const stamp =
      p.scene === 'sky'
        ? 'whale'
        : p.scene === 'glass'
          ? 'flower' + p.color
          : p.scene === 'attic'
            ? 'star'
            : p.scene === 'cove' || p.scene === 'reef'
              ? 'shell'
              : p.scene === 'tower'
                ? 'dusk'
                : 'codex';
    g.fillStyle = '#d1e0cf';
    g.fillRect(1537, 1028, 165, 166);
    g.strokeStyle = '#80593e';
    g.lineWidth = 4;
    g.setLineDash([4, 7]);
    g.strokeRect(1537, 1028, 165, 166);
    g.setLineDash([]);
    g.lineWidth = 2;
    g.strokeRect(1545, 1036, 149, 150);
    g.imageSmoothingEnabled = false;
    if (!E.printSticker(g, p.sticker, 1564, 1051, 7)) g.drawImage(E.pic(stamp), 1557, 1044, 124, 124);
    g.font = 'bold 16px Consolas,monospace';
    g.fillStyle = '#31616b';
    g.fillText('E C H O   M A I L', 1558, 1176, 129);
    g.save();
    g.translate(1450, 1110);
    g.rotate(-0.19);
    g.strokeStyle = g.fillStyle = '#a6483ddb';
    g.lineWidth = 3;
    for (const radius of [81, 90]) {
      g.beginPath();
      g.arc(0, 0, radius, 0, Math.PI * 2);
      g.stroke();
    }
    for (let y = -21; y <= 21; y += 21) {
      g.beginPath();
      g.moveTo(-86, y);
      for (let x = -86; x >= -235; x -= 3) g.lineTo(x, y + 5 * Math.sin((x + 86) * 0.066));
      g.stroke();
    }
    g.font = 'bold 29px ' + serif;
    g.textAlign = 'center';
    g.fillText('回声屿', 0, -17);
    g.font = 'bold 21px Consolas,monospace';
    g.fillText(E.formatted(p.at), 0, 16);
    g.font = 'bold 16px Consolas,monospace';
    g.fillText('ECHO ISLE', 0, 43);
    g.restore();
    g.fillStyle = '#1b4a5d';
    g.font = 'bold 39px ' + plain;
    g.fillText(place(p) + '  ·  ' + when(p), 1220, 1260, 490);
    g.fillStyle = '#95684e';
    g.font = 'bold 23px Consolas,monospace';
    g.fillText('P O S T C A R D    /    E C H O  I S L E', 1223, 1302, 450);
    g.restore();
  }
  let current = null,
    focusCard = null;
  function available() {
    return !!$('preview') && $('preview').dataset.ready === '1';
  }
  async function preview(p, isCard = false) {
    const canvas = $('preview');
    focusCard = null;
    if (!canvas) return;
    try {
      const img = await photograph(p);
      if (!canvas.isConnected || canvas !== $('preview')) return;
      const g = canvas.getContext('2d');
      if (isCard) {
        focusCard = () => postcard(g, p, img);
        focusCard();
      } else g.drawImage(img, 0, 0);
      canvas.dataset.ready = '1';
      E.dialog.querySelectorAll('[data-needs-photo]').forEach((b) => (b.disabled = false));
    } catch {
      if (canvas.isConnected)
        canvas.replaceWith('找不到这张底片。请确认 island/prints 文件夹和网页放在一起。');
    }
  }
  function storePNG() {
    if (!available() || !current) return;
    const p = current,
      isCard = typeof p.body === 'string';
    const file = '回声屿-' + place(p) + '-' + when(p) + '-' + (isCard ? '明信片' : '风景') + '.png';
    try {
      $('preview').toBlob((blob) => {
        if (!blob) {
          E.toast('保存失败，试试重新打开相机。');
          return;
        }
        E.download(blob, file);
        if (!isCard) {
          remember(p);
          E.toast('照片已加入相册，也已发起下载。', 'camera');
        } else E.toast('已发起明信片下载。', 'mail');
      }, 'image/png');
    } catch {
      E.toast('浏览器拦住了保存，请在浏览器中打开本地首页。');
    }
  }
  const picture = (p, card = false) =>
    '<div class="print ' +
    (card ? 'card-print' : 'photo-print') +
    '"><canvas id="preview" width="' +
    (card ? 1772 : 1672) +
    '" height="' +
    (card ? 1374 : 941) +
    '" aria-label="' +
    place(p) +
    ' · ' +
    when(p) +
    (card ? '明信片' : '照片') +
    '"></canvas></div>';
  const saveButton = (title) => btn('png', icon('down', 18) + title, 'chip', 'disabled data-needs-photo');
  function camera(id) {
    const old = s.shots[id],
      p = old || moment();
    current = p;
    const back = old ? 'album' : '';
    const local = old ? btn('album', '相册', 'link') : btn('view', icon('eye', 18) + '只看风景', 'link');
    const capture = old
      ? goBtn(id, '去这里', 'link')
      : btn('capture', icon('camera', 18) + '收进相册', 'link', 'disabled data-needs-photo');
    E.open(
      place(p) + ' · ' + when(p),
      picture(p) +
        '<div class="photo-meta">' +
        local +
        (old ? '' : btn('album', '相册 ' + s.stamps.length + '/' + Object.keys(E.places).length, 'link')) +
        capture +
        '</div>' +
        actions(saveButton('保存风景图'), btn('compose', icon('edit', 17) + '写明信片', 'pill')),
      { cls: 'photo', sub: '岛上相机  /  ' + E.formatted(p.at), back }
    );
    preview(p);
  }
  function album() {
    E.open(
      '小岛相册',
      '<p class="leadtext">每个地点保留最后一次收藏的画面。点照片就能重看、下载，或写成明信片。</p><div class="photo-grid">' +
        Object.entries(E.places)
          .map(([id, place]) => {
            const p = s.shots[id];
            const interior = p
              ? '<img alt="" src="' + E.source(id, p.phase) + '">'
              : icon(id === 'sky' && !s.beam ? 'lock' : 'pin', 24);
            return btn(
              p ? 'camera:' + id : id === 'sky' && !s.beam ? 'route' : 'go:' + id,
              '<span>' + interior + '</span><b>' + place.name + '</b>',
              'thumb ' + (p ? 'taken' : '')
            );
          })
          .join('') +
        '</div>' +
        actions(btn('inbox', '信箱', 'link'), btn('camera', '现在拍一张', 'pill')),
      { sub: '已经收藏   /   ' + s.stamps.length + ' · ' + Object.keys(E.places).length, cls: 'photo' }
    );
  }
  function compose(input) {
    const sending = input.scene === 'sky' && s.beam;
    const p = (current = {
      ...input,
      to: s.returnAddress || '窗边的 Codex',
      body: s.draft || notes[input.scene],
      author: s.draftAuthor || s.name || '来访的朋友',
      delivered: sending,
    });
    E.applySticker(p, s.activeStamp);
    const choices = E.stickers();
    const options = choices.length
      ? '<label class="stamps-select">邮票<select id="postStamp"><option value="">岛上的风景</option>' +
        choices
          .map(
            (r) =>
              '<option value="' +
              r.id +
              '" ' +
              (s.activeStamp === r.id ? 'selected' : '') +
              '>' +
              esc(r.title) +
              ' · ' +
              esc(r.name) +
              '</option>'
          )
          .join('') +
        '</select></label>'
      : '';
    E.open(
      '寄回小屋',
      picture(p, true) +
        '<div class="post-fields"><label>收件人<input maxlength="16" id="postTo" value="' +
        esc(p.to) +
        '" placeholder="窗边的 Codex"></label>' +
        '<label>落款<input maxlength="16" id="postName" value="' +
        esc(p.author) +
        '" placeholder="来访的朋友"></label></div>' +
        '<label class="post-body">想说的话 <span id="count"></span><textarea id="postText" maxlength="80" rows="2">' +
        esc(p.body) +
        '</textarea></label>' +
        options +
        '<p class="small">只寄到小屋的红信箱，保存在当前浏览器里。</p>' +
        actions(
          saveButton('保存图片'),
          btn('deliver', icon('send', 18) + '投进信箱', 'pill', 'disabled data-needs-photo')
        ),
      { sub: (sending ? '云上邮局' : '回声屿邮递') + '  /  手写明信片', cls: 'post-office', back: 'camera' }
    );
    function change() {
      s.returnAddress = $('postTo').value;
      s.draft = $('postText').value;
      s.draftAuthor = $('postName').value;
      p.to = s.returnAddress.trim() || '窗边的 Codex';
      p.author = $('postName').value.trim() || '来访的朋友';
      p.body = s.draft.trim();
      $('count').textContent = s.draft.length + ' / 80';
      if (focusCard) focusCard();
      E.save();
    }
    for (const id of ['postName', 'postText', 'postTo']) $(id).addEventListener('input', change);
    if ($('postStamp'))
      $('postStamp').addEventListener('change', (ev) => {
        s.activeStamp = ev.target.value;
        E.applySticker(p, s.activeStamp);
        E.save();
        if (focusCard) focusCard();
      });
    $('count').textContent = p.body.length + ' / 80';
    preview(p, true);
  }
  function send() {
    if (!available() || !current) return;
    if (s.sent.length >= 100) {
      E.toast('信箱已装了 100 张明信片，请先保存图片。');
      return;
    }
    const first = current.delivered && !s.postedAt;
    s.sent.unshift({ ...current });
    s.draft = '';
    s.returnAddress = '';
    s.draftAuthor = '';
    if (current.delivered && !s.postedAt) s.postedAt = current.at;
    remember(current);
    E.save();
    E.render();
    E.speak(
      first ? '小屋收到云上的信了！' : '明信片已投递',
      first
        ? ['阿洄的影子游过屋顶。红信箱发出一声轻响。还有一封信，是小电脑写给你的。']
        : ['明信片已经躺在前院的信箱里。相册也留下了你寄回来的这片风景。'],
      [
        first ? ['read:return', '拆开回信'] : ['sent:0', '看看刚寄出的明信片'],
        ['go:garden', '回到小屋前院'],
        ['inbox', '翻阅信箱'],
      ],
      'mail',
      first ? '回声屿   /   邮路通航' : '回声屿   /   岛内邮递'
    );
  }
  function sent(id) {
    const p = s.sent[Number(id)];
    if (!p) return;
    current = p;
    E.open(
      '寄给' + p.to,
      picture(p, true) +
        '<p class="small sr">' +
        esc(p.body) +
        '</p>' +
        actions(saveButton('保存明信片'), btn('inbox', '回信箱', 'pill')),
      { sub: place(p) + '  ·  ' + E.formatted(p.at), cls: 'photo received', back: 'inbox' }
    );
    preview(p, true);
  }
  E.on({
    camera,
    album,
    postcard: () => compose(moment()),
    compose: () => compose(current || moment()),
    capture: () => {
      remember(current);
      album();
    },
    deliver: send,
    sent,
    png: storePNG,
  });
})();

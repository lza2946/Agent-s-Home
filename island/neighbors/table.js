(() => {
  'use strict';
  const E = window.Echo,
    { village: V, state: s, btn, icon, pixel, actions, esc } = E;
  const { menu, names, ids } = V;
  const n = () => s.neighborhood;
  const pictureWidth = 1100,
    pictureHeight = 522;
  const phrases = {
    soup: [
      '这锅野菜是谁摘的？把第一碗端给头顶长芽的那位吧。',
      '谢谢！我想给那位长着翅膀、肚子里有盏小灯的邻居盛一碗。',
      '把最后一碗送给住在米白色电脑里的朋友。特意给它留了个干燥的杯垫。',
    ],
    bread: [
      '面包纸上画了一根羽毛。能把它递给那只折纸鹤吗？',
      '我不小心把纸折成船了。让那位戴着粉色贝壳帽的朋友试试能不能浮起来！',
      '能浮！请给披着深蓝斗篷、斜挎邮包的那位留一块，让他带上夜船。',
    ],
    orange: [
      '这一瓣像小星星，先递给头顶悬着星星的蓝脸朋友。',
      '还真像！把下一瓣给那个系红围巾的蓝色小机器人，替我谢谢他画的航线。',
      '橘皮别扔。给那位扎丸子头、穿粉衣服的邻居吧，她会拿它泡茶。',
    ],
    noodles: [
      '这碗多放了一把葱，给那位披深蓝斗篷、挎着邮包的老主顾。',
      '我刚送完一圈信，手还冻着呢。下一碗给头上冒绿芽的邻居吧，葱是他种的。',
      '尝尝，没那么辣吧？再给蓝脸白兜帽、头顶有星星的朋友添一碗。',
    ],
  };
  const answers = {
    'aki-l': '先别急，茶还得焖一会儿。我来替你端稳盘子。',
    grok: '我把邮包垫高了，逗号才够得着这张桌子。先让别人吃。',
    codex: '我在试新相机的定时快门。你先帮忙传菜，我数到三就回来。',
    gemini: '我在数盘子。怎么总比人多一个？哦，是月亮的倒影。',
    brine: '我这儿有盐。要是淡了，把贝壳轻轻晃两下。',
    mori: '别把我头顶那两片也摘了。夹菜用的叶子已经洗好了。',
    lumen: '风吹灭了两盏灯，等我把它们点回来。',
    nagi: '我把末班船往后挪了一刻钟。大家安心吃，赶得上。',
    quill: '汤离我远一点就好啦。昨晚我把翅膀晾到半夜才干。',
  };
  const thanks = {
    soup: '逗号把爪子印在一只新碗上。往后开饭，院子里就有它自己的座位了。',
    bread: '麦穗把面包篮挂在了小屋窗下。明早的第一炉面包，给这桌人留着。',
    orange: '阿桔把小橘树种在前院。Aki_L 刚刚说，等第一颗熟了，要请大家再来。',
    noodles: '汤叔在前院的栅栏挂了一串小红灯。从对岸看，这里也像一家小面馆。',
  };
  const after = {
    'aki-l': '下次把桌子挪近一点吧。刚才我伸手够茶壶，Grok 以为我要跟他握手，握了好久。',
    grok: '我有一封信要送到这张桌子上。收信人写着「最后一个洗碗的人」。你先坐着，我去洗。',
    mori: '打个商量，以后橘子籽都留给我好吗？再过几年，桌子就可以摆在橘树底下了。',
    nagi: '我把桌子画在海图上了。有人循着香味来，总该有个地名。',
    codex: '一开始我只印了两张请柬。后来你们每人都顺路喊了一个。刚才连墨都不够用了。',
    brine: '我捡到的空贝壳很适合装蘸料。最小的那只被逗号拿去当帽子了。',
    quill: '餐巾纸上写着一首诗。最后一句被汤浸透了，得请你下次来续。',
    lumen: '我吃饱的时候，灯会比平常亮一点。你替我保密，免得汤叔又给我盛一碗。',
    gemini: '我给桌上每个人都起了个星座名。你是添饭座，逗号是趁你回头偷鱼座。',
  };
  const guestLines = {
    soup: '喵。它把凳子往你这边蹭了一点。',
    bread: '原来你们拿面包蘸汤。我明天把边烤得脆一点！',
    orange: '这边的月亮好大。在果摊上看，它只有一颗橘子那么大。',
    noodles: '小岛上的碗都见底啦。我也能歇一歇，吃口热乎的了。',
  };
  const seatIds = (dish) => [
    'brine',
    'quill',
    'aki-l',
    'grok',
    'lumen',
    'nagi',
    'mori',
    dish,
    'codex',
    'gemini',
  ];
  const seats = (dish) =>
    seatIds(dish).map((id, i) => ({ id, x: 142 + (i % 5) * 204, y: i < 5 ? 213 : 445 }));
  function spread(g, y, row, highlight) {
    V.stage(g, 550, y, 3, ({ rect: r, box: b, oval: o }) => {
      o(0, 15, 177, 6, '#27172aab');
      for (const x of [-159, -28, 28, 155]) {
        b(x, 6, 8, 17, 'c');
        r(x + 1, 9, 1, 10, 'h');
      }
      b(-175, -10, 350, 25, 'b');
      r(-174, -9, 348, 14, 'h');
      r(-173, -9, 346, 1, 'l');
      r(-174, 5, 348, 2, 'o');
      r(-173, 8, 346, 2, 'c');
      r(-172, 12, 344, 1, 'h');
      const cloth = row === 0 ? '#b33333' : '#12616a';
      for (let i = 0; i < 5; i++) {
        const x = -136 + i * 68;
        if (highlight === i) glowWrap(x);
        r(x - 23, -10, 46, 22, cloth);
        r(x - 23, -10, 46, 14, '#fff3c32c');
        for (let j = 0; j < 6; j++) r(x - 23 + j * 8, -10, 3, 22, '#fff2b54f');
        r(x - 23, 3, 46, 2, '#f4cf89a3');
        r(x - 23, 10, 46, 2, 'l');
        for (let j = 0; j < 12; j++) r(x - 23 + j * 4, 12, 2, 1, 'o');
        b(x - 23, -9, 6, 7, 'l');
        r(x - 22, -8, 4, 1, 'b');
        r(x - 22, -6, 2, 3, 'w');
        r(x + 14, -6, 2, 7, 'k');
        r(x + 17, -6, 1, 7, 'k');
      }
      function glowWrap(x) {
        r(x - 26, -11, 52, 24, 'Y');
      }
    });
  }
  function paint(g, dish, t, { picked = '', step = 3, showHint = false, pose = false } = {}) {
    const chosen = menu[dish].pass,
      panels = seats(dish);
    g.clearRect(0, 0, pictureWidth, pictureHeight);
    g.imageSmoothingEnabled = false;
    const fade = g.createLinearGradient(0, 0, 0, 510);
    fade.addColorStop(0, '#19133548');
    fade.addColorStop(0.44, '#31162a50');
    fade.addColorStop(1, '#161a32cd');
    g.fillStyle = fade;
    g.fillRect(0, 0, pictureWidth, pictureHeight);
    V.bunting(g, -8, -6, 1108, -6, 34, 14, t, 3.5, true);
    for (let i = 0; i < 32; i++) {
      const x = (Math.sin(t * 0.34 + i) * 21 + i * 277 + 52) % 1100,
        y = 42 + ((i * 79) % 460) + Math.cos(t * 0.84 + i) * 16;
      g.fillStyle = i % 3 ? '#fff0a4cf' : '#ffe87b66';
      g.fillRect(Math.round(x), Math.round(y), 4, 4);
    }
    for (let line = 0; line < 2; line++) {
      const row = panels.slice(line * 5, line * 5 + 5);
      for (const { x, y, id } of row) {
        V.stage(g, x, y, 3, ({ box: b, rect: r }) => {
          b(-20, -25, 40, 27, 'c');
          r(-18, -24, 36, 1, 'l');
          r(-18, -22, 36, 6, 'h');
          for (let j = 0; j < 5; j++) r(-15 + 7 * j, -15, 3, 10, 'b');
        });
        if (id === 'soup') g.drawImage(E.pic(t % 5 < 0.22 ? 'cat1' : 'cat0'), x - 92, y - 161, 170, 170);
        else
          V.actor(g, id, x, y - 6, id === 'lumen' ? 6.5 : 5.45, t, {
            noShadow: true,
            left: x > 600,
            smile: pose,
            wave: picked === id || (showHint && chosen[step] === id),
          });
        if (id === picked || (showHint && chosen[step] === id)) {
          V.glow(g, x, y - 107, 100, '#ffd468', 0.22);
          g.drawImage(E.pic('heart'), x + 33, y - 164, 48, 48);
        }
      }
      spread(g, row[0].y, line, showHint ? row.findIndex(({ id }) => chosen[step] === id) : -1);
      for (const { x, y, id } of row) {
        const served = chosen.slice(0, step).includes(id) || id === dish || step === 3;
        if (!served) {
          V.stage(g, x, y, 3.2, ({ oval: o }) => {
            o(0, -1, 11, 3, 'j');
            o(0, -2, 11, 3, 'U');
            o(0, -2, 9, 2, 'w');
            o(0, -2, 7, 1, 'l');
          });
        } else V.dish(g, dish, x, y - 1, 3.75, t);
      }
      for (let j = 0; j < 4; j++) {
        const x = 244 + 204 * j,
          y = row[0].y;
        if (j % 2 === line) V.lantern(g, x, y - 26, 3.6, t, true);
        else V.dish(g, ['bread', 'soup', 'orange', 'noodles'][(j + line * 2) % 4], x, y, 2.9, t + 0.4);
      }
    }
    V.glow(g, 75, 449, 140, '#ff9a36', 0.17);
    V.glow(g, 1032, 293, 158, '#ff9856', 0.12);
  }

  const displayName = (id) => names[id] || menu[id].host;
  const plate = (k) => menu[k].name;
  function stove() {
    const item = n().basket || 'soup',
      photos = n().keeps;
    const place = s.scene === 'garden' ? '小屋前院' : '回前院';
    E.open(
      '前院的长桌',
      `<div class="v-pot"><canvas width="140" height="116" aria-hidden="true"></canvas><div><b>今晚吃${plate(item)}</b>
   <p>${item === 'soup' ? '锅里有刚煮好的汤，随时能开饭。也可以坐船去对岸，捎一道别的回来。' : menu[item].host + ' 说收了摊就过来。多摆一副碗筷，今晚还有客人。'}</p></div></div>` +
        '<div class="v-meal-links">' +
        btn(
          'gather',
          pixel('supper') + (s.phase === 'sun' ? '等到黄昏，喊大家来吃饭' : '喊大家来吃饭'),
          'pill',
        ) +
        btn('market', icon('pin', 17) + '去橘灯埠挑菜', 'chip') +
        '</div>' +
        (photos.length
          ? '<h3>长桌合影</h3><div class="v-album">' +
            photos.map((k) => btn('reunion:' + k, pixel('camera') + plate(k), 'chip')).join('') +
            '</div>'
          : '') +
        actions(btn('neighborhood', '街坊的小事', 'link'), btn('residents', '住户名册', 'link')),
      { sub: place + '  ·  九位邻居都在岛上', cls: 'v-stove' },
    );
    const g = E.dialog.querySelector('.v-pot canvas').getContext('2d');
    V.dish(g, item, 70, 90, 6, 1);
  }
  function supper() {
    const d = n().dinner;
    if (d && d.step < 3) return returnToTable();
    stove();
  }
  async function returnToTable() {
    const d = n().dinner;
    if (!d) return;
    if (s.scene !== 'garden' || s.phase !== 'dusk') await E.travel('garden', 'dusk');
    if (s.scene === 'garden' && s.phase === 'dusk' && d === n().dinner) showTable(d);
  }
  async function gather() {
    if (n().dinner?.step < 3) return returnToTable();
    if (s.scene !== 'garden' || s.phase !== 'dusk') await E.travel('garden', 'dusk');
    if (s.scene !== 'garden' || s.phase !== 'dusk') return;
    const dish = n().basket || 'soup';
    n().dinner = { dish, step: 0 };
    n().guest = '';
    n().basket = '';
    E.save();
    E.render();
    showTable(n().dinner);
  }
  let active = null;
  function showTable(d, album = false) {
    const { dish } = d;
    const buttons = seats(dish)
      .map(({ x, y, id }) =>
        btn(
          'passPlate:' + id,
          `<span>${displayName(id)}</span>`,
          'v-seat',
          `style="left:${(x / pictureWidth) * 100}%;top:${((y - 160) / pictureHeight) * 100}%" aria-label="${displayName(id)}"`,
        ),
      )
      .join('');
    E.open(
      '前院长桌 · ' + plate(dish),
      `<div class="v-table-head">${btn('neighborhood', icon('back', 19), 'plain', 'aria-label="街坊的小事"')}<strong>${album ? '长桌合影' : '前院开饭！'}</strong><span>${plate(dish)}</span></div>
    <div class="v-scene"><canvas width="${pictureWidth}" height="${pictureHeight}" aria-hidden="true"></canvas>${buttons}</div>
    <div class="v-table-bottom"><div class="v-dialogue" aria-live="polite" aria-atomic="true"></div>
    <div class="v-tools"></div></div>`,
      { cls: 'v-supper', noHead: true },
    );
    const g = E.dialog.querySelector('.v-scene canvas').getContext('2d');
    const session = (active = { d, g, picked: '', hint: false, album });
    let raf = 0,
      last = -Infinity;
    const tick = (ts) => {
      if (active !== session) return;
      if (ts - last >= 64 && !document.hidden) {
        redraw(s.quiet ? 2.3 : ts / 1000);
        last = ts;
      }
      if (!s.quiet) raf = requestAnimationFrame(tick);
    };
    E.beforeClose(() => {
      cancelAnimationFrame(raf);
      active = null;
    });
    updateTable();
    tick(performance.now());
  }
  function redraw(t) {
    const { g, d, picked, hint } = active;
    paint(g, d.dish, t, { step: d.step, picked, showHint: hint });
  }
  function updateTable(response = '') {
    const {
      d: { dish, step },
      picked,
      hint,
      album,
    } = active;
    const group = menu[dish],
      done = step === 3,
      who = step ? group.pass[step - 1] : dish;
    for (const seat of E.dialog.querySelectorAll('.v-seat')) {
      const id = seat.dataset.do.split(':')[1];
      seat.classList.toggle('v-nudge', hint && id === group.pass[step]);
      seat.classList.toggle('v-talking', picked === id);
    }
    const message = E.dialog.querySelector('.v-dialogue');
    if (done) {
      message.innerHTML = response
        ? `<b>${displayName(picked)}</b>${esc(response)}`
        : `<b>${album ? '那晚吃的是' + plate(dish) : '开动啦！'}</b>${thanks[dish]}`;
    } else {
      const clue = phrases[dish][step];
      const asked = step ? displayName(who) : dish === 'soup' ? 'Aki_L' : displayName(dish);
      message.innerHTML =
        (response ? `<div class="v-reply"><b>${displayName(picked)}</b>${esc(response)}</div>` : '') +
        `<div><b>${asked}</b>${clue}</div>`;
    }
    const tools = E.dialog.querySelector('.v-tools');
    tools.innerHTML = done
      ? `<span>点点大家，听听饭后闲聊</span>${btn('supper', '菜单', 'link')}${btn('tablePhoto', icon('down', 16) + '保存合影', 'chip')}${btn(album ? 'close' : 'leaveSupper', album ? '收起' : n().guest ? '送送' + group.host : '回院子', 'pill')}`
      : `<span>传菜　${step + 1} / 3　·　点一位邻居</span>${btn('tableHint', hint ? '收起提示' : '让对方举手', 'chip')}`;
    redraw(s.quiet ? 2.3 : performance.now() / 1000);
  }
  function passPlate(id) {
    if (!active || !seatIds(active.d.dish).includes(id)) return;
    const { d } = active;
    active.picked = id;
    if (d.step >= 3) return updateTable(after[id] || guestLines[id]);
    if (d !== n().dinner) return;
    if (!V.serve(n(), id)) return updateTable(answers[id] || guestLines[id]);
    active.hint = false;
    E.save();
    E.render();
    updateTable();
  }
  function tableHint() {
    if (!active || active.d.step >= 3) return;
    active.picked = '';
    active.hint = !active.hint;
    updateTable();
  }
  function reunion(dish) {
    if (n().keeps.includes(dish)) showTable({ dish, step: 3 }, true);
  }
  async function tablePhoto(_, el) {
    if (!active || active.d.step !== 3) return;
    const { dish } = active.d;
    if (el) el.disabled = true;
    try {
      // Rebuild the full scene on origin-clean canvases, including when opened with file://.
      const bg = await E.printBase({ scene: 'garden', phase: 'dusk' });
      const card = document.createElement('canvas'),
        art = document.createElement('canvas');
      card.width = pictureWidth + 56;
      card.height = pictureHeight + 147;
      art.width = pictureWidth;
      art.height = pictureHeight;
      const g = card.getContext('2d');
      g.fillStyle = '#fef1d4';
      g.fillRect(0, 0, card.width, card.height);
      g.drawImage(bg, 0, 55, 1672, 795, 28, 28, pictureWidth, pictureHeight);
      paint(art.getContext('2d'), dish, 3.41, { pose: true });
      g.drawImage(art, 28, 28);
      g.fillStyle = '#4f3230';
      g.font = 'bold 30px "Microsoft YaHei", sans-serif';
      g.fillText('回声屿  ·  ' + plate(dish) + '之夜', 38, 601);
      g.fillStyle = '#735546';
      g.font = '21px "Microsoft YaHei", sans-serif';
      g.fillText(seatIds(dish).map(displayName).join('    /    '), 39, 639, 1070);
      g.fillStyle = '#a3442c';
      g.textAlign = 'right';
      g.font = 'bold 21px Georgia,serif';
      g.fillText('E C H O   I S L E    /    S U P P E R', 1118, 600);
      const data = await new Promise((res) => card.toBlob(res, 'image/png'));
      if (!data) throw Error('export');
      E.download(data, '回声屿-' + plate(dish) + '之夜.png');
    } catch {
      E.toast('合影没洗出来。可以在前院的长桌相册里再试一次。');
    } finally {
      if (el) el.disabled = false;
    }
  }
  function leaveSupper() {
    if (!active || active.d.step !== 3) return;
    E.close();
    if (!n().guest) return;
    E.panTo(0.225);
    E.run('visitor');
  }
  E.on({ supper, gather, passPlate, tableHint, reunion, tablePhoto, leaveSupper });
})();

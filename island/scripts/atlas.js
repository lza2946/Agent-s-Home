(() => {
  'use strict';
  const E = window.Echo,
    { state: s, $, btn, icon, pixel, esc, row, actions, goBtn } = E;
  const echoes = (E.echoes = [
    {
      key: 'flower',
      title: '风铃花',
      place: 'glass',
      info: '风拂过花瓣，像有人在翻一页书。',
      hint: () =>
        [
          '在玻璃花房的陶盆里种下一颗种子。',
          '用桌上的水壶浇一浇幼苗。',
          '点一下花房左边的风铃，叫醒花苞。',
          '花已经在壁炉架上了。',
        ][s.garden],
    },
    {
      key: 'shell',
      title: '听潮贝',
      place: 'cove',
      info: '贴在耳边，四朵小浪花正一遍遍回家。',
      hint: () =>
        E.has('bottle')
          ? '点粉红海螺，用潮池里的贝壳回应海浪。'
          : '拾潮湾有一只漂流瓶，旁边还有粉红色的海螺。',
    },
    {
      key: 'star',
      title: '引路星',
      place: 'attic',
      info: '星光照出的屋顶，刚好是家的形状。',
      hint: () => '去小屋楼上，用黄铜望远镜把星星连成屋顶。',
    },
  ]);
  const art = (E.echoArt = (key) => (key === 'flower' ? 'flower' + s.color : key));
  function map() {
    const tags = [
      ['garden', 37, 44.5, 41, 36],
      ['home', 41, 27, 38, 23],
      ['attic', 43, 12, 43, 16],
      ['glass', 20.1, 54, 20, 43],
      ['cove', 45, 72, 48, 67],
      ['port', 87, 62, 87, 62],
      ['tower', 82, 44, 83, 27],
      ['sky', 65, 22, 66, 22],
      ['reef', 73, 76, 73, 72],
    ];
    const reefOpen = !!E.tidepath?.unlocked?.();
    const screen = tags
      .map(([id, x, y, u, v]) => {
        const seen = s.visited.includes(id),
          current = id === s.scene,
          locked = (id === 'sky' && !s.beam) || (id === 'reef' && !reefOpen);
        const text = id === 'sky' && !s.beam ? '云端来信' : id === 'reef' && !reefOpen ? '迷雾暗礁' : E.places[id].name;
        const ic = locked
          ? icon('lock', 16)
          : current
            ? icon('pin', 17)
            : seen
              ? '<i class="bead done"></i>'
              : '<i class="bead"></i>';
        return btn(
          id === 'sky' && !s.beam ? 'route' : id === 'reef' && !reefOpen ? 'reefRoute' : 'go:' + id,
          '<span class="map-pin">' + ic + text + '</span>',
          'map-target ' + (id === 'reef' ? 'reef-pin ' : '') + (current ? 'current ' : '') + (locked ? 'locked' : ''),
          'style="--x:' +
            x +
            '%;--y:' +
            y +
            '%;--u:' +
            u +
            '%;--v:' +
            v +
            '%" aria-label="' +
            (current ? '当前在' : '') +
            text +
            '"'
        );
      })
      .join('');
    const reefLine = reefOpen
      ? '<svg class="map-reef-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="M 47 72 Q 59 83 73 76 Q 79 62 82 46"/>' +
        '</svg>'
      : '';
    const totalPlaces = Object.keys(E.places).length;
    const homeMarker = btn('go:home', icon('home', 18) + '回家', 'map-home');
    const action = btn('explore', icon('eye', 18) + '环顾四周', 'map-home');
    E.open(
      '回声屿航海图',
      '<div class="archipelago"><img src="island/scenes/chart.png" alt="花房、小屋、沙滩和对岸灯塔之间的航线。">' +
        reefLine + (E.village?.route || '') +
        '<div class="chart-heading"><strong>回声屿航海图</strong><span>' +
        s.visited.length +
        ' / ' +
        totalPlaces +
        ' &nbsp; 已到访</span></div><div class="map-anchors">' +
        screen +
        (E.rail?.mapLink?.() || '') +
        '</div></div>' +
        '<div class="map-foot"><span>' +
        icon('pin', 18) +
        '你在' +
        E.here() +
        '</span>' +
        btn('residents', '住户名册', 'map-home') +
        action +
        homeMarker +
        '</div>',
      { cls: 'atlas', noHead: true }
    );
  }
  function route() {
    E.open(
      '通往云端的路',
      '<div class="center-art">' +
        pixel('whale') +
        '</div>' +
        '<p>在三处地方找到回声，去望归灯塔拉下红色拉杆。只要灯光向上拐个弯，天上的邮差就能看见了。</p>' +
        actions(btn('journal', '看回声线索', 'link'), goBtn('tower', '去灯塔')),
      { back: 'map', sub: '尚未开通的航线' }
    );
  }
  function bag() {
    const items = echoes
      .map(({ key, title }, i) =>
        btn(
          'item:' + i,
          '<div class="pocket ' +
            (s.found[key] ? 'full' : 'empty') +
            '">' +
            pixel(art(key)) +
            '</div><b>' +
            title +
            '</b><small>' +
            (s.found[key] ? '已放上壁炉架' : '查看线索') +
            '</small>',
          'item'
        )
      )
      .join('');
    const extras = [
      ['tea', '薄荷茶', '杯底藏了一头鲸。', 'heart', 'go:home'],
      ['bottle', '漂流瓶的信', '玻璃上结了一层盐霜。', 'mail', 'read:drift'],
      ['whale', '邮差的信', '回声屿上空，来自阿洄。', 'whale', 'read:dream'],
      ['pet', '逗号的心', '走到哪儿都能碰见它。', 'cat0', 'cats'],
    ];
    E.open(
      '随身背包',
      '<p class="leadtext">' +
        (E.nFound() ? '我把你的宝贝摆在小屋的壁炉架上了。' : '在岛上找到的回声，会摆在小屋的壁炉架上。') +
        '</p>' +
        '<div class="trio">' +
        items +
        '</div><h3>沿途的小事</h3><div class="group">' +
        (E.village?.bag?.() || '') +
        row('cats', '逗号的脚印', s.cats.length + ' / ' + Object.keys(E.places).length + ' 处摸过它的脑袋', 'cat1') +
        (E.rail ? row('railBook', '松针小铁道 · 车票夹', s.railway.cleared + ' / 5 段已通车', 'map') : '') +
        row('inbox', '岛上的信件', '已拆 ' + s.mail.length + ' 封 · 寄回 ' + s.sent.length + ' 张', 'mail') +
        row('stamps', '住户的邮票册', '已收藏 ' + E.stickers().length + ' 枚 · 去茶几旁拜访住户', 'book') +
        (E.tidepath
          ? row('hearthBook:map', '壁炉小册子 · 漂流藏宝图', E.tidepath.summary(), 'book') +
            (E.tidepath.hasLens() && !E.tidepath.unlocked()
              ? row('go:tower', '黄铜折光镜片', '带去望归灯塔，试试卡在透镜旁', 'star')
              : '')
          : '') +
        extras
          .filter(([flag]) => E.has(flag))
          .map(([, a, b, c, k]) => row(k, a, b, c))
          .join('') +
        '</div>' +
        actions(btn('journal', '查看手记', 'link'), goBtn('home', '回小屋')),
      { sub: '三种回声    ' + E.nFound() + ' / 3', cls: 'inventory' }
    );
  }
  function cats() {
    const total = Object.keys(E.places).length;
    E.open(
      '逗号的脚印',
      '<p class="leadtext">' +
        (s.cats.length >= total
          ? '每一个地方，它都愿意陪你再去一次。'
          : '每到一个新地方，找找橘猫，摸一摸它。') +
        '</p><div class="explore">' +
        Object.entries(E.places)
          .map(([id, place]) => {
            const locked =
              (id === 'sky' && !s.beam) || (id === 'reef' && !E.tidepath?.unlocked?.());
            return btn(
              id === 'sky' && !s.beam ? 'route' : id === 'reef' && !E.tidepath?.unlocked?.() ? 'reefRoute' : 'go:' + id,
              (s.cats.includes(id) ? icon('check', 18) : icon('pin', 17)) + place.name,
              'chip ' + (s.cats.includes(id) ? 'collected' : '')
            );
          })
          .join('') +
        '</div>' +
        actions(btn('bag', '放回背包', 'pill')),
      { sub: '岛上足迹   ' + s.cats.length + ' / ' + total, back: 'bag' }
    );
  }
  function item(i) {
    const a = echoes[Number(i)];
    if (!a) return;
    E.open(
      a.title,
      '<div class="center-art">' +
        pixel(art(a.key)) +
        '</div><p>' +
        esc(s.found[a.key] ? a.info : a.hint()) +
        '</p>' +
        actions(btn('bag', '返回背包', 'link'), goBtn(a.place, '去' + E.places[a.place].name)),
      { sub: s.found[a.key] ? '壁炉架上的收藏' : '线索' }
    );
  }
  function journal() {
    E.add('journal');
    const last = s.beam ? !!s.postedAt : false;
    const ending = last && s.mail.includes('return');
    const heading = ending
      ? '记在门牌上的一天'
      : last
        ? '信已送达'
        : s.beam
          ? '云端的邮递员'
          : E.nFound() === 3
            ? '灯塔在等你'
            : '给家一个地址';
    const intro = ending
      ? '一束光让邮差找到了家，一张小小的明信片让家有了地址。以后想来，随时都行。'
      : last
        ? '前院的红信箱响了一声。去读读那封小电脑写给你的回信吧。'
        : s.beam
          ? '星鲸阿洄捎来一只邮包。去云上邮局和它聊聊，再给家里寄张明信片。'
          : E.nFound() === 3
            ? '风、海潮和星光都到了。去灯塔，用透镜旁的红色拉杆把它们送上天。'
            : '云上的邮差找不到我家。它说，岛上的风、海潮和星光，合起来就是地址。';
    const todo = echoes
      .map((a) =>
        row(
          'go:' + a.place,
          a.title + ' · ' + E.places[a.place].name,
          s.found[a.key] ? '已带回家。' + a.info : a.hint(),
          art(a.key),
          s.found[a.key] ? 'check' : 'right'
        )
      )
      .join('');
    const extra = ending
      ? row('read:return', '重读回信', '这座岛有门牌了。', 'mail', 'check')
      : last
        ? row('read:return', '拆开回信', '红信箱里的一封新信。', 'mail')
        : s.beam
          ? row('go:sky', '去云上邮局', '寄一张明信片给小屋。', 'whale')
          : row(
              'go:tower',
              '望归灯塔',
              E.nFound() === 3 ? '拉下红色拉杆。' : '收集三种回声后，点亮回声灯。',
              'dusk'
            );
    E.open(
      heading,
      '<p class="leadtext">' +
        intro +
        '</p><div class="group journal">' +
        todo +
        extra +
        '</div>' +
        actions(btn('inbox', '翻阅信件', 'link'), btn('map', icon('pin', 18) + '打开地图', 'pill')),
      { sub: '探索手记     /     回声  ' + E.nFound() + ' · 3', cls: 'journal-page' }
    );
  }
  const activate = (label, flag, cmd) =>
    '<div class="option"><span>' +
    label +
    '</span>' +
    btn(
      cmd,
      '<i></i>',
      'switch',
      'role="switch" aria-label="' + label + '" aria-checked="' + String(flag) + '"'
    ) +
    '</div>';
  const volume = (title, id) =>
    '<label class="slider"><span>' +
    title +
    '</span><input type="range" min="0" max="100" value="' +
    s[id] +
    '" id="' +
    id +
    '"><output for="' +
    id +
    '">' +
    s[id] +
    '</output></label>';
  function settings() {
    E.open(
      '岛上设置',
      '<div class="option-list">' +
        activate('开启声音', s.sound, 'pref:sound') +
        volume('配乐', 'volume') +
        volume('环境音', 'fx') +
        activate('减少动态效果', s.quiet, 'pref:quiet') +
        '</div><div class="tool-pair">' +
        btn('view', icon('eye', 19) + '只看风景', 'chip') +
        btn('explore', icon('star', 18) + '附近有什么', 'chip') +
        btn('nickname', icon('edit', 17) + '你的昵称', 'chip') +
        btn('keys', icon('help', 18) + '操作说明', 'chip') +
        '</div>' +
        '<div class="save-line"><small>' +
        (E.canSave ? '进度自动保存在本机浏览器。' : '当前浏览器无法保存，请导出存档。') +
        '</small>' +
        btn('backup', '管理存档 ' + icon('right', 15), 'link') +
        '</div>',
      { sub: E.here() + '  /  ' + (s.scene === 'sky' ? '星夜' : E.day() ? '清晨' : '黄昏') }
    );
    for (const key of ['volume', 'fx']) {
      $(key).addEventListener('input', (e) => {
        s[key] = +e.target.value;
        e.target.nextElementSibling.textContent = e.target.value;
        if (s[key] && !s.sound) {
          s.sound = true;
          E.toolbar();
          E.dialog.querySelector('[data-do="pref:sound"]').setAttribute('aria-checked', 'true');
        }
        E.save();
        E.soundscape.mix(true);
      });
    }
  }
  function pref(key, el) {
    if (key === 'sound') E.run('sound');
    else if (key === 'quiet') {
      s.quiet = !s.quiet;
      E.toolbar();
      E.paint();
      E.save();
    }
    el.setAttribute('aria-checked', String(s[key]));
  }
  function keys() {
    const combos = [
      ['M', '地图'],
      ['B', '背包'],
      ['J', '手记'],
      ['P', '相机'],
      ['H', '回家'],
      ['E', '环顾四周'],
      ['T', '切换时光'],
      ['V', '只看风景'],
      ['F', '全屏'],
      ['S', '开关声音'],
      ['R', '住户名册'],
      ['?', '设置'],
      ['空格', '按住看标记'],
      ['Esc', '退出弹窗'],
    ];
    E.open(
      '在岛上散步',
      '<p>发光的地方可以点，很多没发光的东西也可以。点左下角的我，选「附近有什么」就能看到清单。竖屏时，用手指左右滑动看全景。</p><div class="keys">' +
        combos.map(([key, txt]) => '<span><kbd>' + key + '</kbd>' + txt + '</span>').join('') +
        '</div><p class="small">不想做任务也没关系，随时回小屋喝杯茶。所有声音都可以单独调节。</p>',
      { back: 'settings', sub: '操作说明' }
    );
  }
  function backup() {
    E.open(
      '管理存档',
      '<p>存档包括你去过的地方、回声、昵称、明信片和偏好。换浏览器或搬动文件夹前，可以先留一份。</p>' +
        '<div class="group">' +
        row('savefile', '导出存档', '保存为本地 JSON 文件。', 'bag', 'down') +
        row('pickfile', '读取存档', '选择之前导出的文件。', 'book') +
        row('reset', '重新登岛', '新旅程从小屋前院开始。', 'map') +
        '</div>' +
        '<input type="file" id="backupFile" accept=".json,application/json" hidden><p id="backupError" role="alert"></p>',
      { sub: '只保存在本机', back: 'settings' }
    );
    $('backupFile').addEventListener('change', async function () {
      const file = this.files[0];
      if (!file) return;
      const error = $('backupError');
      try {
        if (file.size > 500000) throw new Error();
        const obj = E.safeState(JSON.parse(await file.text()));
        if (this.isConnected) confirmSave(obj);
      } catch {
        error.textContent = '这份文件读不出来。请选择回声屿导出的 JSON 存档。';
        this.value = '';
      }
    });
  }
  function exportFile() {
    E.download(
      new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' }),
      '回声屿-' + E.formatted() + '.json'
    );
  }
  let incoming = null;
  function confirmSave(obj) {
    incoming = obj;
    E.open(
      obj ? '读取这份存档？' : '从头开始？',
      '<p>' +
        (obj
          ? '这份存档停在' +
            E.places[obj.scene].name +
            '，有 ' +
            Object.values(obj.found).filter(Boolean).length +
            ' 种回声和 ' +
            obj.sent.length +
            ' 张明信片。'
          : '重新登岛会清除这个浏览器中保留的进度、昵称和信件。') +
        '</p>' +
        '<p>继续会替换当前记录。想留着它，可以先导出一份。</p>' +
        actions(
          btn('savefile', '先导出当前记录', 'link'),
          btn('confirmSave', obj ? '确认读取' : '确认重新开始', 'pill')
        ),
      { sub: '存档确认', back: 'backup' }
    );
  }
  E.on({
    map,
    route,
    bag,
    cats,
    item,
    journal,
    settings,
    pref,
    keys,
    backup,
    pickfile: () => $('backupFile').click(),
    savefile: exportFile,
    reset: () => confirmSave(null),
    confirmSave: () => {
      const incomingState = incoming || E.blank();
      Object.assign(s, incomingState);
      E.save();
      E.close();
      E.reloadScene();
      E.soundscape.mix(true);
    },
  });
})();

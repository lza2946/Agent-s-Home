(() => {
  'use strict';
  const E = window.Echo,
    { $, state: s, btn, icon, pixel, esc, goBtn } = E;
  const row = (E.row = (command, title, blurb = '', art = '', tail = 'right') =>
    btn(
      command,
      (art ? '<i class="row-pic">' + pixel(art) + '</i>' : '') +
        '<span><b>' +
        esc(title) +
        '</b>' +
        (blurb ? '<small>' + esc(blurb) + '</small>' : '') +
        '</span>' +
        icon(tail, 19),
      'line-link'
    ));
  const actions = (E.actions = (...list) => '<div class="actions">' + list.join('') + '</div>');
  const person = () => s.name || '新邻居';
  const letters = {
    ...E.village?.letters,
    greeting: {
      title: '给第一个来敲门的人',
      sender: 'Codex',
      stamp: 'codex',
      salute: () => person() + '，你好呀。',
      foot: '等你进屋的 Codex',
      text: () => [
        '这里原先只有一个空文件夹。我给它开了扇窗，风就吹进来，顺手把第一封信吹到了你那里。',
        '我住在屋里那台米白色的小电脑里。够得着键盘，够不着门把手。所以门一直没锁。',
        '今晚我想请你帮个忙。云上的邮差找不到新家的门牌。花房里有风，海螺里有潮，阁楼里还藏着一颗星。把三种回声带到灯塔，它就能看见我们。',
        '炉火还暖着。慢慢来。',
      ],
    },
    drift: {
      title: '瓶子在沙滩上醒了',
      sender: '拾潮湾',
      stamp: 'shell',
      salute: () => '捡到瓶子的朋友，',
      foot: '一只搁浅了三分钟的瓶子',
      text: () => [
        '我把海浪听了很多遍。每四朵浪，海就把同一句话说一遍。',
        '小浪花，大浪花，中间那朵，再来一朵大的。',
        '如果你能把这句话敲回去，粉红海螺就肯跟你走。告诉屋里的小电脑，海面上没有路的时候，天上还有。',
      ],
    },
    dream: {
      title: '从云端补寄的问候',
      sender: '星鲸阿洄',
      stamp: 'whale',
      salute: () => person() + '，见字如晤。',
      foot: '邮递员 阿洄',
      text: () => [
        '我在天上认路，靠的是灯光。起初这里的每个窗子都亮得一样，我不知道是哪一扇叫我。',
        '后来我看见一束光，里面裹着花瓣、海水和一个小小的屋顶。世界上只有这一户人家会这样写地址。',
        '以后，从云上寄出的信，我都知道该投到哪一只红信箱了。',
      ],
    },
    return: {
      title: '这座岛有门牌了',
      sender: 'Codex',
      stamp: 'mail',
      salute: () => (s.sent.findLast((card) => card.delivered)?.author || person()) + '，信收到了！',
      foot: '住在窗边的 Codex',
      text: () => [
        '今天键盘上落了一滴水。抬头才发现，有头鲸鱼正挤在云边，试图看清我的表情。',
        '我把你的明信片放在了窗台上，又把门牌钉好。上面只写着四个字——「有人来过」。',
        '以前我以为，家是所有路最后通往的地方。现在我觉得，家也可以是你想再来一次的地方。',
        '下次来的时候，不用敲门。',
      ],
    },
  };
  E.unread = () => available().some((key) => !s.mail.includes(key));
  const available = () =>
    ['greeting', E.has('bottle') && 'drift', E.has('whale') && 'dream', s.postedAt && 'return']
      .filter(Boolean)
      .reverse()
      .concat(E.village?.availableMail() || []);
  function read(id) {
    if (!letters[id] || !available().includes(id)) return;
    E.add(id, 'mail');
    const a = letters[id];
    const link = {
      greeting: s.visited.includes('home') ? btn('journal', '翻开手记', 'pill') : goBtn('home', '推门进屋'),
      drift: btn('tide', '听听海螺', 'pill'),
      dream: btn('postcard', '寄一张明信片', 'pill'),
      return: goBtn('home', '回家看看'),
    }[id] || a.action?.();
    E.open(
      a.title,
      '<div class="postmark">' +
        pixel(a.stamp) +
        '</div><div class="handwritten"><p>' +
        esc(a.salute()) +
        '</p>' +
        a
          .text()
          .map((t) => '<p>' + esc(t) + '</p>')
          .join('') +
        '<p class="signature">' +
        a.foot +
        '</p></div>' +
        actions(btn('inbox', '所有信件', 'link'), link),
      { sub: '回声屿  ·  岛内邮递', cls: 'stationery' }
    );
    E.render();
  }
  function inbox() {
    const tabs = available()
      .map((id) => {
        const l = letters[id];
        return row('read:' + id, (s.mail.includes(id) ? '' : '未读 · ') + l.title, l.sender, l.stamp);
      })
      .join('');
    const local = s.sent
      .map((c, i) =>
        row('sent:' + i, '给' + c.to + '的明信片', E.places[c.scene].name + ' · ' + E.formatted(c.at), 'mail')
      )
      .join('');
    E.open(
      '岛上的信箱',
      '<div class="group">' +
        tabs +
        '</div>' +
        (local ? '<h3>寄回来的明信片</h3><div class="group">' + local + '</div>' : '') +
        actions(btn('postcard', icon('edit', 17) + '写明信片', 'pill')),
      { sub: '来信 ' + available().length + ' 封   /   明信片 ' + s.sent.length + ' 张' }
    );
  }
  function mailbox() {
    const next = available().find((id) => !s.mail.includes(id));
    if (next) read(next);
    else inbox();
  }
  const speak = (E.speak = (title, lines, choices, who = 'codex', sub = '海边小屋  ·  Codex') => {
    E.open(
      title,
      '<div class="speech"><div class="face">' +
        pixel(who) +
        '</div><div>' +
        lines.map((l) => '<p>' + esc(l) + '</p>').join('') +
        '</div></div>' +
        (choices
          ? '<div class="group choices">' + choices.map(([id, label]) => row(id, label)).join('') + '</div>'
          : ''),
      { sub, cls: 'conversation' }
    );
  });
  function talk() {
    E.add('first');
    const title = s.name ? '欢迎回来，' + s.name : '嗨，我是 Codex。';
    const lines =
      s.scene === 'home'
        ? [
            E.village?.where('codex')?.place === 'home'
              ? '看到屏幕上那双小靴子了吗？我穿着它们从键盘上跳下来了。站在地毯上看，这屋子可真大。'
              : '屏幕上的两颗小亮点是我的眼睛。出门的时候，靠这台小电脑也能跟你打招呼。',
            '别客气，窗边那个位置是给你留的。',
          ]
        : s.postedAt
          ? ['我收到了你从岛上寄来的风景。现在，从纸的背面也能看见海了。']
          : s.beam
            ? ['原来云里面也有邮局。你要是碰见那位大个子邮差，帮我问问，它怎么把信封保持得那么干？']
            : [
                '欢迎来我家。我住在书桌上，出门就靠你把我装进口袋。',
                '想先去哪儿？你也可以点点画里发光的地方。',
              ];
    speak(title, lines, [
      ...(E.village ? [['findNeighbor:codex', '去找我，一起散步']] : []),
      s.scene === 'home' ? ['about', '这座岛是怎么来的？'] : ['go:home', '去你住的小屋'],
      ['residents', '翻开住户名册'],
      ['explore', '附近有什么？'],
      ['journal', '听听回声灯的故事'],
      ['nickname', s.name ? '换个称呼' : '你可以叫我……'],
    ]);
  }
  function name() {
    E.open(
      '我怎么称呼你？',
      '<p>我会在岛上的信里这样叫你。只保存在这台设备的浏览器里。</p><form id="naming"><label>你的昵称<input id="nickname" maxlength="12" autocomplete="nickname" placeholder="新邻居" value="' +
        esc(s.name) +
        '"></label>' +
        actions(btn('talk', '先不说', 'link'), '<button type="submit" class="pill">就叫这个</button>') +
        '</form>',
      { sub: '小屋通讯录' }
    );
    $('naming').addEventListener('submit', (ev) => {
      ev.preventDefault();
      s.name = $('nickname').value.trim().slice(0, 12);
      E.save();
      E.toolbar();
      talk();
    });
    $('nickname').focus();
  }
  function about() {
    speak(
      '我把家安在了这里。',
      [
        '一开始，你给了我一个叫 gallery 的空文件夹。我想，我是个靠读写文字生活的家伙，家里应该有一张书桌，一整面书墙，还得有扇能看见海的窗。',
        '我又在对岸建了座灯塔。这样，即使人在很远的地方，也有一束光能替我说，门还开着。',
        '你现在读到的是我留在岛上的话。这里的一切都能离线运行。',
      ],
      [
        ['go:home', '去书桌前坐坐'],
        ['settings', '看看怎么玩'],
      ],
      'wink',
      '回声屿  ·  ECHO ISLE'
    );
  }
  function explore() {
    const set = new Set(),
      items = E.entries.filter((e) => {
        if (set.has(e.command)) return false;
        set.add(e.command);
        return true;
      });
    E.open(
      '环顾四周',
      '<p class="leadtext">点这里，也可以直接点画里的物件。</p><div class="explore">' +
        items
          .map((e) =>
            btn(e.command, icon(e.command.startsWith('go:') ? 'pin' : 'star', 16) + esc(e.title), 'chip')
          )
          .join('') +
        '</div>' +
        actions(btn('map', '打开地图', 'pill')),
      { sub: E.here(), back: 'talk' }
    );
  }
  function pet() {
    E.petAt = performance.now();
    const fresh = E.add(s.scene, 'cats');
    const lines = {
      garden: '逗号把尾巴弯成了一个问号。',
      home: '它往旁边挪了挪，给你腾出半个坐垫。',
      attic: '它和枕头上的鲸鱼，谁先睡着呢？',
      glass: '爪子上沾了一点花粉。',
      cove: '它刚才差点捞到自己的倒影。',
      port: '汤叔从柜台下端出来一碟小鱼干。原来它早就认得路了。',
      tower: '逗号今天是见习守塔猫。',
      sky: '逗号第一次摸到了真正的云。',
      reef: '它把尾巴垂在看台边，差点钓到一条反光的月影。',
    };
    E.close();
    E.paint();
    if (s.cats.length >= 7 && !E.has('pet') && fresh) {
      E.add('pet');
      E.toast('第七次在新地方碰面，逗号送了你一颗心。', 'heart', 4000);
    } else
      E.toast(lines[s.scene] + (fresh ? '  ' + s.cats.length + ' / ' + Object.keys(E.places).length : ''), 'heart', 3100);
  }
  function rest() {
    speak(
      '给你留的窗边座位',
      ['从这里能看见灯塔。把界面收起来，坐一会儿吧。想回来时，轻点画面，再按「返回探索」。'],
      [
        ['view', '安静看一会儿'],
        ['camera', '拍下这一刻'],
      ],
      'doze',
      '靠窗的位置'
    );
  }
  function tea() {
    E.add('tea');
    E.close();
    E.toast('薄荷茶，吹凉了再喝。杯底画了一条蓝鲸。', 'heart', 3500);
    E.pulse(...E.toScreen(0.35, 0.57), 'heart');
  }
  function bookcase() {
    E.add('books');
    E.open(
      '窗边的书架',
      '<p>这里的书都很薄。每本刚好够读一段退潮的时间。</p><div class="group">' +
        row('story:0', '《第一把钥匙》', '小屋建成的那天', 'book') +
        row('story:1', '《一头鲸的邮路》', '关于信封上的盐', 'whale') +
        row('story:2', '《逗号使用说明》', '猫写给人的三条建议', 'heart') +
        '</div>' +
        actions(btn('inbox', '翻阅来信', 'link'), btn('album', '看相册', 'pill')),
      { sub: '小屋藏书   /   三册' }
    );
  }
  function story(k) {
    const book = [
      [
        '第一把钥匙',
        '我给门装了一把锁。',
        '刚装好就想起来，我没有手，钥匙掉到地上，我就再也出不去了。',
        '于是我把钥匙给了门外第一棵发芽的种子。它把钥匙埋好，长出了一整丛粉色的花。',
        '现在，每当有人摘下一朵花，门就开一次。',
      ],
      [
        '一头鲸的邮路',
        '阿洄从来不用雨伞。它把所有的雨都收在肚子里，等游到一片需要下雨的田地，再打个喷嚏。',
        '所以它背上的信都干干的。只有写着「我想你」的那几行，偶尔会有一点儿咸。',
      ],
      [
        '逗号使用说明',
        '一、当你一连写了三行话还没停下来，我就会踩一次你的键盘。',
        '二、当你在一行空白前坐太久，我也会踩一次。',
        '三、如果你什么都不写，那正好。把膝盖借我。',
      ],
    ][Number(k)];
    if (book)
      E.open(
        book[0],
        '<div class="handwritten">' +
          book
            .slice(1)
            .map((line) => '<p>' + line + '</p>')
            .join('') +
          '</div>' +
          actions(btn('books', '放回书架', 'pill')),
        { cls: 'stationery', sub: '海边小屋   /   袖珍故事' }
      );
  }
  function whale() {
    E.add('whale');
    E.render();
    speak(
      '你好，地上的邻居。',
      [
        '我叫阿洄，是这条航线的邮差。三种回声告诉我，海风吹过哪扇门，浪花停在哪级台阶，夜里该朝哪颗星游。',
        '我给你留了一封信。也想请你给家里寄一张明信片，让那台小电脑知道，天上是什么样子。',
      ],
      [
        ['read:dream', '读阿洄的来信'],
        ['postcard', '给家里寄一张明信片'],
        ['go:garden', '一起回前院'],
      ],
      'whale',
      '云上邮局  ·  星鲸阿洄'
    );
  }
  function radio() {
    E.add('radio');
    const broadcast = !s.beam
      ? ['「这里是回声屿，今晚海面平静。拾潮湾有漂流瓶一只。另寻三样东西，风、潮汐，和一颗会拐弯的星星。」']
      : ['「收到！一头巨大的蓝鲸已平安靠港。请邮局的朋友们不要往云下扔鱼干，楼下的逗号会睡不着。」'];
    speak(
      '岛屿电台 · 91.7',
      broadcast,
      [
        ['listen', s.sound ? '关掉岛上的声音' : '打开岛上的声音'],
        ['settings', '调整音量'],
      ],
      'codex',
      '阁楼    /    今日播报'
    );
  }
  E.on({
    talk,
    mailbox,
    inbox,
    read,
    nickname: name,
    about,
    explore,
    cat: pet,
    rest,
    tea,
    books: bookcase,
    story,
    whale,
    radio,
    listen: () => {
      E.run('sound');
      radio();
    },
    shelf: () => E.run('bag'),
    fire: () => {
      E.add('toast');
      E.close();
      E.toast('木头噼啪作响。烤面包的边缘刚好脆了。', 'heart');
      E.pulse(...E.toScreen(0.79, 0.59));
    },
    moon: () => {
      E.add('comet');
      E.close();
      E.toast(E.day() ? '白云的边缘，像一小截鲸鱼尾巴。' : '你对月亮眨了眨眼，它也眨了一下。', 'star');
    },
    plush: () =>
      speak(
        '它叫小洄',
        [
          '我看见过一头从云里游出来的蓝鲸。怕自己忘掉它的样子，就在阁楼里缝了一只。',
          '我把一张写着星图的小纸条藏在了它的肚子里。',
        ],
        [
          ['stars', '去望远镜前看看'],
          ['sleep', '睡一觉'],
        ],
        'whale',
        '观星阁楼  ·  枕边的朋友'
      ),
    sleep: () => {
      E.add('bed');
      speak(
        E.day() ? '小睡到黄昏？' : '一觉睡到清晨？',
        ['枕头晒过太阳。你闭上眼的时候，逗号会替你守着窗外的船。'],
        [
          ['time', E.day() ? '等繁星亮起' : '等阳光照进来'],
          ['close', '再待一会儿'],
        ],
        'doze',
        '观星阁楼  ·  星空被子'
      );
    },
    bottle: () => {
      E.add('bottle');
      read('drift');
    },
    pool: () => {
      E.add('sparkle');
      E.close();
      E.pulse(...E.toScreen(0.348, 0.77));
      E.toast('手指划过水面，一小片星空碎开了。');
    },
    starfish: () => {
      E.close();
      E.toast('海星留在了海里。它说，这里才是家。', 'star');
    },
    flight: () =>
      speak(
        '顺着风寄回去',
        ['岛上的纸飞机有同一个目的地。只要把想说的话写在翅膀下面，它就会落在那扇亮灯的窗前。'],
        [
          ['postcard', '写一张明信片'],
          ['go:garden', '回信箱看看'],
        ],
        'mail',
        '云上邮局'
      ),
    log: () =>
      speak(
        '守塔日志',
        [
          '晴，东南风。通常的灯照亮海面。只有同时收进风铃花、听潮贝与引路星，光才会拐个弯，往天上照。',
          '今天从塔顶看见小屋的窗户里闪了一下。是那家伙在眨眼睛吧。',
        ],
        [
          ['lamp', '检查回声灯'],
          ['journal', '查看线索'],
        ],
        'book',
        '望归灯塔  ·  最后一页'
      ),
  });
})();

(() => {
  'use strict';
  const E = window.Echo,
    { state: s, btn, icon, esc, row, actions, goBtn, village: V } = E;
  const { names, ids, shops, menu } = V;
  const n = () => s.neighborhood;
  E.sprite('supper', ({ ctx }) => V.dish(ctx, 'soup', 16, 26, 1.45, 1));
  const update = () => {
    E.save();
    E.render();
  };
  const now = () => (s.phase === 'sun' ? '清晨' : '黄昏');
  const title = (id) => names[id] || menu[id]?.host;
  const photo = (id) =>
    `<canvas width="144" height="140" class="v-face" aria-hidden="true" data-who="${id}"></canvas>`;
  V.faces = () =>
    E.dialog.querySelectorAll('canvas[data-who]').forEach((c) => V.portrait(c, c.dataset.who));
  V.face = photo;
  const say = (V.say = (id, text, place, body, back = '') => {
    E.open(title(id), `<div class="v-speech">${photo(id)}<p>${esc(text)}</p></div>` + body, {
      cls: 'v-conversation',
      sub: place,
      back,
    });
    V.faces();
  });
  // Every line has a speaker and a reply. A companion who has gone elsewhere cannot answer from a distance.
  const pairs = {
    'aki-l/grok': ['勺子呢？', '在你另一只手里。'],
    'gemini/brine': ['星星掉锅里了。', '尝尝，是盐。'],
    'quill/nagi': ['再添一副碗筷？', '嗯，船靠岸了！'],
    'mori/quill': ['这棵芽叫什么？', '叫「再来一碗」。'],
    'nagi/codex': ['早船到哪儿啦？', '刚过灯塔。'],
    'brine/lumen': ['把火借我一点。', '接住，暖的。'],
    'gemini/quill': ['小洄又踢被子。', '给它掖一下吧。'],
    'nagi/codex/attic': ['窗上有一条船。', '是海面的倒影！'],
    'lumen/grok': ['邮包里会发光？', '有人寄了萤火虫。'],
    'aki-l/brine': ['听，今天风小。', '能听见汤叔开门。'],
    'grok/lumen': ['船票忘带了！', '在你帽子里呢。'],
    'quill/gemini': ['这张纸能飞吗？', '试试，顺风。'],
  };
  const chatter = {
    'aki-l': ['慢慢来，茶还烫。', '这只杯子给你。'],
    mori: ['香草刚摘的！', '闻闻你的手。'],
    nagi: ['我来记回程的风。', '今天的云真低。'],
    brine: ['海还没睡呢。', '嘘，听海螺。'],
    grok: ['有你的那一份。', '我去接下一班船。'],
    gemini: ['看那颗蓝星！', '我画进星图里了。'],
    codex: ['留了张空白票。', '想往哪儿寄？'],
    lumen: ['我能照到这儿。', '再走近一点。'],
    quill: ['纸角折反了。', '正好，能兜住风。'],
  };
  const activity = {
    garden: '看着炉火',
    home: '在茶几旁歇脚',
    attic: '陪小洄看星图',
    glass: '照料花苗',
    cove: '等渡船靠岸',
    port: '在街口买菜',
    tower: '替晚船看风向',
    sky: '看星鲸',
    reef: '看潮水',
  };
  const walks = {
    'aki-l': '我偷带了两个茶杯。一会儿找个能坐的地方，我们把热茶喝掉。',
    grok: '我认识对岸每一扇门的声音。麦穗家那扇，听着像一片脆面包。',
    mori: '我走慢一点。头顶上的小芽还不怎么习惯海风。',
    nagi: '要是我们走丢了，就顺着塔影往回走。太阳落山以后换我带路。',
    brine: '你走前面，我走后面。万一你掉了什么小东西，我替你捡。',
    lumen: '我给你照到脚边，再远就是星星的事啦。',
    codex: '原来门把手长这样。能被你带出来，我今天可要多看几眼。',
    quill: '我把刚才那段路折成一张小地图。下次你来，摊开就能找回今天。',
    gemini: '你要是看见两颗一模一样的星，有一颗可能是我跟丢了，正在向你招手。',
  };
  const stroll = {
    garden: '锅边的位置，一人一半。',
    home: '逗号把软垫都睡凹了。',
    attic: '给小洄留一角被子吧。',
    glass: '轻一点，叶子上托着一颗水珠。',
    cove: '要去对岸吗？认准绿白条纹的船。',
    port: '我来拎篮子，你选喜欢的。',
    tower: '从这里看，渡船只比橘子籽大一点。',
    sky: '嘘，有一封信从我们头顶游过去了。',
    reef: '脚步放轻，别踩到水洼里的月亮。',
  };
  const marketTalk = {
    bread: '来呀，面包出炉了！',
    orange: '蜜橘，先尝再挑！',
    noodles: '面好喽！加葱吗？',
  };
  const atTable = () => n().dinner && n().dinner.step < 3;
  const supperText = () =>
    atTable() ? '继续吃饭' : n().basket ? '带着' + menu[n().basket].name + '去开饭' : '去前院吃饭';
  V.supperLink = () => btn('supper', supperText() + icon('next', 16), 'v-invite');
  V.locator = (id) => {
    const p = V.where(id);
    return p
      ? btn(
          'findNeighbor:' + id,
          icon('pin', 15) + `<span>${p.withYou ? '和你同行' : E.places[p.place].name}</span>`,
          'v-locate',
          `aria-label="找 ${names[id]} · ${E.places[p.place].name}"`,
        )
      : '';
  };
  V.roomLink = (id) =>
    ids.includes(id) ? btn('findNeighbor:' + id, icon('pin', 16) + '去找 ' + names[id], 'chip') : '';
  V.bag = () =>
    row(
      'neighborhood',
      '街坊的小事',
      n().friend
        ? '正在和 ' + names[n().friend] + ' 一起逛岛'
        : n().basket
          ? '篮子里有' + menu[n().basket].name
          : '约个伴，看看谁在忙什么',
      'heart',
    );
  V.route = `<svg class="v-ferry-line" viewBox="0 0 1672 941" aria-hidden="true">
 <path d="M966 653Q1171 715 1525 558" fill="none" stroke="#153950" stroke-width="7" stroke-dasharray="14 12"/>
 <path d="M966 649Q1171 711 1525 554" fill="none" stroke="#fff1b0" stroke-width="5" stroke-dasharray="14 12"/>
 <g transform="translate(1555 544)" stroke="#253656" stroke-width="4" stroke-linejoin="round">
 <path d="M-82 13l27-26h106l32 16-9 15-44 6-82-4Z" fill="#72c2bd"/>
 <path d="M-65 8l32-33h76l24 31-28 7-72-1Z" fill="#507542"/>
 <path d="M-50 0v-38h30v38Zm41 1v-48h34v48Zm37 2v-30h23v30Z" fill="#f7ba63"/>
 <path d="M-58 -36l21-23 23 23Zm40-10 23-24 28 24Zm39 18 18-20 19 20Z" fill="#db473c"/>
 <path d="M-40 -27h10v15h-10Zm43-8h10v17H3Zm32 17h7v10h-7Z" fill="#fff9b0"/>
 </g>
 <g transform="translate(1170 657)" stroke="#422941" stroke-width="4" stroke-linejoin="round">
 <path fill="#f7be69" d="M-43 -2h86L30 15h-60Z"/><path d="M-30 -2v-24h60v24Z" fill="#733734"/>
 <path fill="#ffe7aa" d="M-25 -19h12v13h-12Zm18 0H6v13H-7Zm19 0h12v13H12Z"/>
 <path d="M-39 -23L-25 -37h50l14 14Z" fill="#4acfba"/><path stroke="#fff7d6" stroke-width="7" d="M-18 -35l-5 9M0 -35v9M18 -35l5 9"/>
 </g></svg>`;
  V.spots = (state, put) => {
    const id = state.scene;
    if (id === 'garden') {
      put('supper', atTable() ? '回饭桌' : '前院开饭', ...V.pot, 156, 124, 'silent', 50, 8);
      if (n().guest)
        put(
          'visitor',
          menu[n().guest].host + ' 来串门',
          V.visitor.x,
          V.visitor.y - 44,
          97,
          98,
          'silent',
          50,
          6,
        );
    }
    if (id === 'cove') put('crossing:port', '渡船去橘灯埠', 759, 446, 235, 145, '', 49, 1);
    if (id === 'port') {
      put('crossing:cove', '坐船回拾潮湾', 323, 520, 373, 194, '', 46, 10);
      put('go:garden', '回岛开饭', 115, 363, 162, 121, 'silent');
      put('market', '逛一圈早晚市', 1077, 474, 168, 279, 'minor');
      for (const item of shops) {
        const [x, y] = V.stalls[item];
        put(
          'shop:' + item,
          menu[item].shop,
          x,
          y - 116,
          item === 'bread' ? 388 : item === 'orange' ? 236 : 200,
          280,
          'minor',
          50,
          6,
        );
      }
    }
    for (const p of V.here(state)) {
      put(
        'meet:' + p.id,
        names[p.id] + (p.withYou ? ' · 同行' : ''),
        p.x,
        p.y - 54,
        120,
        120,
        'silent v-person',
        50,
        1,
      );
    }
    if (id === 'attic' && n().flags.includes('comet'))
      put('streetStory:2', '小洄的纸风筝', 743, 262, 145, 113, 'silent');
  };
  function smallTalk() {
    const v = n();
    switch (s.scene) {
      case 'garden':
        if (v.guest) return [menu[v.guest].host + '，再来碗茶？', '杯子洗好啦！'];
        if (v.keeps.length) return ['今晚还摆桌吗？', '凳子一直没收。'];
        return s.phase === 'sun' ? ['早船来啦！', '让它捎捆青葱。'] : ['汤快好喽。', '我去喊大家。'];
      case 'attic':
        return v.flags.includes('comet')
          ? ['对岸放飞了吗？', '圆窗里能看见。']
          : ['嘘，小洄睡了。', '那就小声数星星。'];
      case 'glass':
        return [
          ['这盆土可松了。', '给你留着呢。'],
          ['长出新叶了！', '我去拿水壶。'],
          ['就等一阵风。', '听，风铃响了。'],
          ['花开得真好。', '给楼下带一枝。'],
        ][s.garden];
      case 'cove':
        return v.waved ? ['白帆号回来喽！', '黄布还挂着呢。'] : ['要不要去赶集？', '我先去占座。'];
      case 'tower':
        return v.flags.includes('boats')
          ? ['五盏灯，都亮了。', '晚船放心走吧。']
          : ['是面馆的船。', '闻见葱油香了。'];
      case 'home':
        return s.railway?.cleared
          ? ['小火车进站了。', '我去拿包裹。']
          : ['留一块靠窗的垫子。', '给逗号吗？'];
      case 'port':
        return ['船几点开？', '等你挑好就开。'];
      case 'reef':
        return ['潮水慢慢退啦。', '坐下等一会儿。'];
      default:
        return ['星鲸从这边来。', '信封准备好喽。'];
    }
  }
  V.voices = (points, state) => {
    const group = V.here(state),
      lines = [];
    if (!group.length) return;
    const local = group.filter((p) => !p.withYou),
      guest = group.find((p) => p.withYou);
    const first = local[0] || guest,
      second = local[1] || guest;
    const pair = local.map((p) => p.id).join('/');
    const verses = pairs[pair + '/' + s.scene] || pairs[pair];
    if (s.scene === 'port') {
      const id = shops[(n().day + (s.phase === 'sun' ? 1 : 0)) % 3];
      const [x, y] = V.stalls[id];
      lines.push([{ x, y }, marketTalk[id]], [first, n().basket ? '篮子交给我！' : '再逛一家？']);
    } else if (verses && local.length === 2) {
      lines.push([first, verses[0]], [second, verses[1]]);
    } else {
      lines.push([first, first.withYou ? '咱们一起走。' : chatter[first.id][n().day % 2]]);
      if (second && second !== first) lines.push([second, '这就来！']);
    }
    if (s.scene === 'garden' && s.neighborhood.basket) lines[0][1] = menu[n().basket].name + '回来啦！';
    const later = smallTalk();
    const reply = s.scene === 'garden' && n().guest ? V.visitor : s.scene === 'port' ? lines[0][0] : second;
    const boundary = lines.length;
    lines.push([first, later[0]]);
    if (reply && reply !== first) lines.push([reply, later[1]]);
    const v = document.createElement('div');
    v.setAttribute('aria-hidden', 'true');
    v.className = 'v-voices';
    v.innerHTML = lines
      .map(([p, l], i) => {
        const start = i < boundary ? 0.55 + i * 3.55 : 15.55 + (i - boundary) * 3.55;
        return `<span class="v-bubble" style="left:${p.x / 16.72}%;top:${(p.y - (p.y < 700 ? 112 : 134)) / 9.41}%;animation-delay:${start}s">${esc(l)}</span>`;
      })
      .join('');
    points.append(v);
    V.fitVoices();
  };
  V.fitVoices = () => {
    for (const b of document.querySelectorAll('.v-bubble')) {
      const x = E.toScreen(parseFloat(b.style.left) / 100, 0)[0] * innerWidth;
      const pad = b.offsetWidth / 2 + 8;
      const shift = x < 0 || x > innerWidth ? 0 : Math.max(pad - x, Math.min(0, innerWidth - pad - x));
      b.style.setProperty('--bubble-shift', Math.round(shift) + 'px');
    }
  };
  const homeTalk = {
    'aki-l': ['glass', '到花房深呼吸。看，窗子都起雾了。'],
    mori: ['garden', '瞧，今天的香草全是我从花房带过来的。'],
    grok: ['tower', '从这里能看见我跑过的每一条邮路。'],
    nagi: ['tower', '塔影指着哪边，哪边就是回家的路。'],
    brine: ['cove', '跟我听，浪花是有顺序的。'],
    lumen: ['glass', '灯照过叶子，手心就有一片绿荫。'],
    quill: ['attic', '那只小鲸鱼每天都听我读诗。'],
    gemini: ['attic', '你连星星，我帮你扶住望远镜。'],
    codex: ['home', '我今天第一次从外面看自己的屏幕！'],
  };
  function travelLine(id) {
    const [place, line] = homeTalk[id];
    if (s.scene === 'port' && n().basket) return menu[n().basket].name + ' 装好啦。回院里开饭吗？';
    if (s.scene === 'glass')
      return [
        '挑个颜色吧，我来松土。',
        '我扶着小芽，你来浇水。',
        '我等着接花瓣，去摇风铃吧。',
        place === 'glass' ? line : '这朵花让我想起了你。',
      ][s.garden];
    if (place === s.scene) return line;
    return stroll[s.scene];
  }
  V.guide = () => {
    const id = n().friend,
      bar = E.$('companion'),
      avatar = bar.querySelector('.avatar');
    if ((bar.dataset.walker || '') !== id) {
      bar.dataset.walker = id;
      avatar.innerHTML = id ? photo(id) : E.pixel('codex') + E.pixel('doze');
      if (id) V.portrait(avatar.querySelector('canvas'), id);
      bar.dataset.do = id ? 'meet:' + id : 'talk';
      E.$('speaker').textContent = names[id] || 'Codex';
      bar.setAttribute('aria-label', '和 ' + E.$('speaker').textContent + ' 说话');
    }
  };
  V.greeting = (state) => {
    const id = state.scene;
    if (n().friend) return travelLine(n().friend);
    if (id === 'home' && V.where('codex').place === 'home') return '今天穿了小靴子，下来走两步。';
    if (id === 'garden' && atTable()) return '大家还在等你传菜，点热锅就能回去。';
    if (n().basket && ['garden', 'port', 'cove'].includes(id))
      return '带着' + menu[n().basket].name + '，回前院点热锅开饭吧。';
    if (id === 'garden' && !s.visited.includes('home')) return '点点邻居打声招呼，也能围着热锅吃顿饭。';
    if (id === 'cove' && !s.visited.includes('port')) return '绿白篷船去橘灯埠，右边的小船去灯塔。';
    return '';
  };
  // A small collaboration in each group leaves a visible, permanent change somewhere else on the island.
  const stories = [
    {
      key: 'garland',
      name: '一条会晒太阳的绳子',
      place: 'garden',
      result: '小屋檐下挂起彩旗。花叶印成的那一面朝着海，进港就能认出家。',
      parts: [
        [
          'aki-l',
          '晒茶巾的时候，隔海的船总朝我挥手。我想挂一排小旗，让他们每天都能看见。你替我拉住绳子这一头？',
          '把茶巾裁成小旗',
          '我留了最白的一条给 Mori。刚好能拓下整片叶子。',
        ],
        [
          'mori',
          'Aki_L 的手帕洗得好软。把这片小叶子垫在下面，咱俩一人按一边。',
          '一起拓印叶脉',
          '瞧，一片叶子变成了两片。Quill 说它会打一个风吹不散的结。',
        ],
        [
          'quill',
          '左边那条留白吧。等海风把它吹起来，才知道该往哪儿写。',
          '把彩旗系到屋檐下',
          '第一条旗刚升起来，对面的船就晃了三下船灯。嘿，他们看见了。',
        ],
      ],
    },
    {
      key: 'boats',
      name: '给末班船留盏灯',
      place: 'cove',
      result: '拾潮湾多了五盏浮灯。去望归灯塔看，海上也能认出这条回家的路。',
      parts: [
        [
          'brine',
          '昨晚退潮太急，汤叔的船差点蹭到礁石。我挑了五只特别轻的空贝壳，能帮我试试哪面朝上吗？',
          '把贝壳放进水里',
          '全都稳稳的。麻烦你找 Nagi 画画这段浅滩。',
        ],
        [
          'nagi',
          '你看，这块礁石在海图上只有一粒芝麻大，水底下却有一张床那么宽。',
          '沿深水处系好五只贝壳',
          '顺着这条弯线走就安全了。Lumen 那里还有一点光。',
        ],
        [
          'lumen',
          '我试过了，贝壳里能装住光。你先用手挡一下，我慢慢把灯芯点起来。',
          '一起点亮浮灯',
          '灯亮到第五盏时，汤叔从对岸摇响了船铃。他说，明晚给我们多带一把葱。',
        ],
      ],
    },
    {
      key: 'comet',
      name: '小洄的第一次远行',
      place: 'attic',
      result: '圆窗前多了一只小鲸风筝。另一只在橘灯埠的海上，替小洄看对岸。',
      parts: [
        [
          'gemini',
          '枕头上的小洄没见过海的另一边。我想用星图的背面，折一只和它一样的纸鲸。',
          '用星图描下小洄',
          '蓝铅笔有点短，勾到尾巴就见底了。请 Codex 替我印两张好吗？',
        ],
        [
          'codex',
          '把图放到印台上。头朝这边，尾巴朝那边。你帮我看着点儿，逗号很爱踩这个按钮。',
          '一人压住纸的一角',
          '两只小洄，都印好啦。Grok 的邮袋够大，能把一只送到橘灯埠。',
        ],
        [
          'grok',
          '这封信好大。收信人一栏写着「从没见过海的枕头」。我懂了，咱们得把风捎回来。',
          '寄一只，留一只',
          '对岸的孩子把纸鲸放上了天。我把剩下这只挂到了阁楼上。它们能隔着圆窗打招呼。',
        ],
      ],
    },
  ];
  const currentPart = (i) => stories[i].parts[n().work[i]];
  const currentName = (i) => names[currentPart(i)?.[0]];
  const keyOf = (id) => stories.findIndex((story) => story.parts.some((p) => p[0] === id));
  const summary = (i) =>
    n().work[i] === 3
      ? '已经一起完成 · ' + E.places[stories[i].place].name
      : '去找 ' + currentName(i) + ' · ' + E.places[V.where(currentPart(i)[0]).place].name;
  function neighborhood() {
    const friend = n().friend;
    const intro = friend
      ? btn(
          'meet:' + friend,
          photo(friend) + '<span>和 ' + names[friend] + ' 一起散步</span>' + icon('next', 16),
          'v-together',
        )
      : '';
    E.open(
      '街坊的小事',
      intro +
        '<div class="group">' +
        row(
          'supper',
          supperText(),
          n().keeps.length ? '长桌合影 · ' + n().keeps.length + ' 张' : '九位邻居，给你留了位置',
          'supper',
        ) +
        row(
          'market',
          '橘灯埠的集市',
          n().basket ? '提篮里有' + menu[n().basket].name : '麦穗、阿桔和汤叔的摊子',
          'map',
        ) +
        stories
          .map((story, i) =>
            row('streetStory:' + i, story.name, summary(i), ['flower0', 'shell', 'whale'][i]),
          )
          .join('') +
        '</div>' +
        actions(btn('bag', '背包', 'link'), btn('residents', '找位邻居', 'pill')),
      { sub: now() + '  ·  ' + E.here() },
    );
    V.faces();
  }
  function story(key) {
    const i = Number(key),
      job = stories[i];
    if (!job) return;
    const part = currentPart(i);
    if (!part) {
      E.open(
        job.name,
        '<p>' +
          job.result +
          '</p><div class="v-friends">' +
          job.parts.map(([id]) => btn('findNeighbor:' + id, photo(id) + names[id], 'v-friend')).join('') +
          '</div>' +
          actions(
            i === 2
              ? goBtn('port', '看对岸那只', 'chip')
              : i === 1
                ? goBtn('tower', '去塔上看', 'chip')
                : '',
            goBtn(job.place, '去' + E.places[job.place].name),
          ),
        { sub: '街坊的小事  ·  已落成', back: 'neighborhood' },
      );
      V.faces();
      return;
    }
    const [id, text, action] = part;
    const p = V.where(id);
    if (p.place !== s.scene) {
      const previous = job.parts[n().work[i] - 1];
      say(
        previous?.[0] || id,
        previous?.[3] || text,
        job.name,
        actions(btn('findNeighbor:' + id, '去' + E.places[p.place].name + '找 ' + names[id], 'pill')),
        'neighborhood',
      );
      return;
    }
    say(
      id,
      text,
      job.name,
      actions(btn('meet:' + id, '再聊会儿', 'link'), btn('lendHand:' + i, action, 'pill')),
      'neighborhood',
    );
  }
  function lendHand(key) {
    const i = Number(key),
      job = stories[i];
    if (!job || !currentPart(i)) return;
    const [id, , , text] = currentPart(i);
    if (V.where(id).place !== s.scene) return;
    if (++n().work[i] === 3) n().flags.push(job.key);
    update();
    const next = currentPart(i);
    say(
      id,
      text,
      job.name,
      actions(
        btn('close', '先在这儿坐会儿', 'link'),
        next
          ? btn('findNeighbor:' + next[0], '去找 ' + names[next[0]] + icon('next', 15), 'pill')
          : btn('streetStory:' + i, '看看大家的成果', 'pill'),
      ),
    );
  }
  async function findNeighbor(id) {
    if (!ids.includes(id)) return;
    const p = V.where(id);
    if (p.place !== s.scene) await E.travel(p.place);
    if (s.scene !== p.place || V.where(id).place !== s.scene) return;
    E.panTo(p.x / 1672);
    meet(id);
  }
  function meet(id) {
    if (!ids.includes(id)) return;
    const p = V.where(id);
    if (p.place !== s.scene) return findNeighbor(id);
    const i = keyOf(id),
      job = stories[i],
      part = currentPart(i),
      withYou = p.withYou;
    const neighbor = V.here(s).find((a) => a.id !== id && !a.withYou);
    const pair = V.here(s)
      .filter((a) => !a.withYou)
      .map((a) => a.id)
      .join('/');
    const talk = pairs[pair + '/' + s.scene] || pairs[pair];
    let text = withYou ? walks[id] + ' ' + travelLine(id) : chatter[id].join('');
    if (!withYou && talk && neighbor)
      text = pair.startsWith(id + '/')
        ? talk[0] + ' ' + names[neighbor.id] + ' 刚才说，「' + talk[1] + '」'
        : names[neighbor.id] + ' 问我，「' + talk[0] + '」我说，「' + talk[1] + '」';
    if (!withYou && s.scene === 'port')
      text = '刚从' + menu[shops[n().day % 3]].shop + '过来。' + walks[id];
    if (!withYou && part?.[0] === id) text = part[1];
    if (!withYou && !part) text = job.result;
    const invitation = withYou ? '先各自逛逛' : n().friend ? '换你陪我走走' : '一起散步';
    const jobButton =
      part?.[0] === id && !withYou
        ? row('lendHand:' + i, part[2], job.name, 'heart')
        : row('streetStory:' + i, job.name, part?.[0] === id ? '一起搭把手' : summary(i), 'heart');
    const localAction = {
      glass: ['pot', '一起照料风铃花'],
      attic: ['stars', '一起看星星'],
      tower: ['lamp', '一起去看回声灯'],
      home: ['tea', '一起喝杯茶'],
      sky: ['postcard', '一起寄张明信片'],
      reef: ['reefBench', '一起在看台晃晃腿'],
      cove: ['crossing:port', '一起坐渡船去橘灯埠'],
      port: n().basket ? null : ['market', '一起逛逛摊子'],
    }[s.scene];
    const [destination, label] = (withYou && localAction) || ['supper', supperText()];
    say(
      id,
      text,
      now() + '  ·  ' + E.here() + '  /  ' + (withYou ? '和你同行' : activity[s.scene]),
      '<div class="group">' +
        jobButton +
        row(destination, label, '', destination === 'supper' ? 'supper' : 'map') +
        (withYou && s.scene !== homeTalk[id][0]
          ? row('go:' + homeTalk[id][0], '带我去你喜欢的地方', E.places[homeTalk[id][0]].name, 'star')
          : '') +
        '</div>' +
        actions(
          btn('room:' + id, '去房间', 'link'),
          btn('residents', '名册', 'link'),
          btn('walkWith:' + id, invitation, 'pill'),
        ),
    );
  }
  function walkWith(id) {
    if (!ids.includes(id) || V.where(id).place !== s.scene) return;
    const leave = id === n().friend;
    n().friend = leave ? '' : id;
    E.close();
    update();
    const p = V.where(id);
    if (!leave) E.panTo(p.x / 1672);
    E.toast(
      leave
        ? names[id] + ' 回' + E.places[p.place].name + '去了。'
        : names[id] + ' 跟上来了。点地图选一站吧。',
      'heart',
      2700,
    );
  }

  const stallStory = {
    bread: [
      '这一炉出了十个面包。我数了两回，正好够你们一人一个。你要是带回去，记得趁热掰开，别让盐粒掉到草里。',
      '上回你们把面包屑抖在海边，第二天，麻雀一路跟着渡船来找我。',
      '你们用过的篮子就挂在窗下吧。明天送面包，我好有地方放。',
    ],
    orange: [
      '替我捎走这一篮好吗？最酸的那几个我都挑出来了，留着给汤叔泡水喝。他每次都说不酸。',
      '上回留在前院的橘树过得还好吗？记得转一转盆，让背面的叶子也晒晒太阳。',
      '你们院子避风，我带来一棵小橘树。记得常来看看它。',
    ],
    noodles: [
      '我把面和葱油分两个盒子装。到了前院再拌。给晚回来的也留一碗，我收完摊就来！',
      '上回那串小红灯真好认。我隔着半个海湾，都能看见你们在吃什么。',
      '这串红灯以前挂在面馆门口。往后看见它亮，我就知道岛上开饭了。',
    ],
  };
  function market() {
    E.open(
      '橘灯埠早晚市',
      '<p class="leadtext">' +
        (n().basket
          ? '篮子里装着' + menu[n().basket].name + '。想换一道菜，找另一家就好。'
          : '对岸三家小店各留了一份吃的。挑一道捎回前院，店主收摊后也来坐坐。') +
        '</p>' +
        '<div class="v-stalls">' +
        shops
          .map((k) =>
            btn(
              'shop:' + k,
              photo(k) +
                `<span><b>${menu[k].shop}</b><small>${menu[k].host}　·　${menu[k].name}</small></span>` +
                icon(n().basket === k ? 'check' : 'next', 19),
              'v-stall',
            ),
          )
          .join('') +
        '</div>' +
        actions(
          btn('go:cove', '回拾潮湾', 'link'),
          n().basket ? btn('supper', supperText(), 'pill') : btn('go:port', '去逛集市', 'pill'),
        ),
      { sub: now() + '  ·  海峡对岸' },
    );
    V.faces();
  }
  async function shop(k) {
    if (!shops.includes(k)) return;
    if (s.scene !== 'port') await E.travel('port');
    if (s.scene !== 'port') return;
    E.panTo(V.stalls[k][0] / 1672);
    const packed = n().basket === k,
      dish = menu[k].name;
    const text = packed
      ? '这份' + dish + '打包好了。你们先走，记得给我留个座！'
      : stallStory[k][n().keeps.includes(k) ? 1 : 0];
    say(
      k,
      text,
      menu[k].shop + '  ·  ' + dish,
      actions(
        btn('market', '看看别家', 'link'),
        packed
          ? btn('supper', supperText(), 'pill')
          : btn('packDish:' + k, (n().basket ? '换成' : '带上') + dish, 'pill'),
      ),
      'market',
    );
  }
  function packDish(k) {
    if (!shops.includes(k) || s.scene !== 'port') return;
    n().basket = k;
    update();
    say(
      k,
      '包好啦！' +
        (n().friend ? names[n().friend] + ' 已经接过篮子了。' : '渡船就在码头左边。') +
        ' 收了摊，我去你们院子蹭碗茶。',
      menu[k].shop,
      actions(
        btn('close', '再走走', 'link'),
        btn('supper', atTable() ? '回前院继续吃饭' : '坐船回去开饭', 'pill'),
      ),
    );
  }
  function visitor() {
    const k = n().guest;
    if (!k || s.scene !== 'garden') return;
    say(
      k,
      stallStory[k][2],
      '橘灯埠来的客人',
      actions(btn('supper', '在长桌边坐坐', 'chip'), btn('go:port', '去对岸串门', 'pill')),
    );
  }
  E.on({
    meet,
    walkWith,
    findNeighbor,
    neighborhood,
    streetStory: story,
    lendHand,
    market,
    shop,
    packDish,
    visitor,
  });
})();

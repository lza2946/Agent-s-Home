// A day advances when the island goes from dusk to morning. No wall clock, online accounts or timers.
(() => {
  'use strict';
  const E = window.Echo,
    V = (E.village = {});
  const names = (V.names = {
    'aki-l': 'Aki_L',
    grok: 'Grok',
    mori: 'Mori',
    nagi: 'Nagi',
    codex: 'Codex',
    lumen: 'Lumen',
    gemini: 'Gemini',
    quill: 'Quill',
    brine: 'Brine',
  });
  const ids = (V.ids = Object.keys(names));
  const menu = (V.menu = {
    soup: {
      name: '野菜汤',
      host: '逗号',
      shop: '院里的灶',
      gift: '一只爪印碗',
      pass: ['mori', 'lumen', 'codex'],
    },
    bread: {
      name: '海盐面包',
      host: '麦穗',
      shop: '红篷面包铺',
      gift: '一只面包篮',
      pass: ['quill', 'brine', 'grok'],
    },
    orange: {
      name: '蜜橘',
      host: '阿桔',
      shop: '青篷果摊',
      gift: '一盆小橘树',
      pass: ['gemini', 'nagi', 'aki-l'],
    },
    noodles: {
      name: '葱油面',
      host: '汤叔',
      shop: '巷口面馆',
      gift: '一串小红灯',
      pass: ['grok', 'mori', 'gemini'],
    },
  });
  const shops = (V.shops = Object.keys(menu).slice(1));
  const valid = (list, value) => (list.includes(value) ? value : '');
  const collected = (items, known) =>
    Array.isArray(items) ? [...new Set(items.filter((i) => known.includes(i)))] : [];
  const int = (n, max = 999999) => (Number.isInteger(n) && n >= 0 && n <= max ? n : 0);
  // A photograph only needs visible props, never the player's progress through a conversation.
  V.snapshot = (raw) => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    return {
      day: int(raw.day),
      friend: valid(ids, raw.friend),
      basket: valid(shops, raw.basket),
      waved: raw.waved === true,
      guest: valid(shops, raw.guest),
      keeps: collected(raw.keeps, Object.keys(menu)),
      flags: collected(raw.flags, ['garland', 'boats', 'comet']),
    };
  };
  V.restore = (raw) => {
    const state = V.snapshot(raw) || V.snapshot({});
    state.work = ['garland', 'boats', 'comet'].map((k, i) =>
      state.flags.includes(k) ? 3 : int(raw?.work?.[i], 2),
    );
    const dish = valid(Object.keys(menu), raw?.dinner?.dish);
    state.dinner = dish ? { dish, step: int(raw.dinner.step, 3) } : null;
    if (state.dinner?.step === 3 && !state.keeps.includes(dish)) state.keeps.push(dish);
    return state;
  };
  // Each itinerary is a permutation of all nine residents. A travel companion leaves their usual spot.
  const slots = {
    garden: [
      [688, 839],
      [974, 854],
    ],
    home: [[1058, 813]],
    glass: [[979, 855]],
    attic: [
      [846, 810],
      [1050, 828],
    ],
    cove: [
      [547, 620],
      [351, 687],
    ],
    tower: [[953, 805]],
    port: [[1110, 730]],
  };
  const morning = ['garden', 'garden', 'home', 'glass', 'attic', 'cove', 'cove', 'tower', 'port'];
  const evening = ['garden', 'garden', 'home', 'glass', 'attic', 'attic', 'cove', 'tower', 'port'];
  const visits = {
    sun: [
      ['mori', 'quill', 'codex', 'lumen', 'gemini', 'aki-l', 'brine', 'nagi', 'grok'],
      ['nagi', 'codex', 'aki-l', 'mori', 'quill', 'grok', 'lumen', 'gemini', 'brine'],
      ['brine', 'lumen', 'grok', 'aki-l', 'nagi', 'quill', 'gemini', 'codex', 'mori'],
    ],
    dusk: [
      ['aki-l', 'grok', 'codex', 'mori', 'gemini', 'quill', 'brine', 'lumen', 'nagi'],
      ['gemini', 'brine', 'mori', 'lumen', 'nagi', 'codex', 'quill', 'grok', 'aki-l'],
      ['quill', 'nagi', 'brine', 'gemini', 'lumen', 'grok', 'codex', 'aki-l', 'mori'],
    ],
  };
  const extra = {
    garden: [405, 754],
    home: [726, 854],
    attic: [1182, 739],
    glass: [1108, 811],
    cove: [677, 628],
    tower: [788, 770],
    port: [611, 803],
    sky: [802, 713],
    reef: [747, 688],
  };
  V.schedule = ({ phase, scene, neighborhood: n }) => {
    if (!n) return [];
    const used = {};
    const order = phase === 'sun' ? morning : evening;
    return visits[phase][n.day % 3].map((id, i) => {
      const place = order[i],
        point = slots[place][used[place] || 0];
      used[place] = (used[place] || 0) + 1;
      const withYou = id === n.friend;
      const [x, y] = withYou ? extra[scene] : point;
      return { id, place: withYou ? scene : place, x, y, withYou };
    });
  };
  V.here = (s) => V.schedule(s).filter((p) => p.place === s.scene);
  V.where = (id, s = E.state) => V.schedule(s).find((p) => p.id === id);
  V.morning = (n) => {
    n.day = (n.day + 1) % 1000000;
    n.guest = '';
  };
  V.serve = (n, id) => {
    const d = n.dinner;
    if (!d || d.step >= 3 || menu[d.dish].pass[d.step] !== id) return false;
    if (++d.step === 3) {
      if (!n.keeps.includes(d.dish)) n.keeps.push(d.dish);
      n.guest = valid(shops, d.dish);
    }
    return true;
  };
})();

// A track is an ordered list of cells. One sleeper bundle pays for one edge.
// This file has no DOM dependencies, so the save reader and the tests use the same rules.
(() => {
  'use strict';
  const width = 7,
    height = 5;
  const x = (i) => i % width;
  const y = (i) => Math.floor(i / width);
  const at = (col, row) => (col >= 0 && col < width && row >= 0 && row < height ? col + row * width : -1);
  const levels = [
    {
      name: '风铃花圃',
      from: '篱笆口',
      season: 'spring',
      limit: 12,
      letter: '花房订了一袋会响的种子。过弯时轻一点，别让它们提前开花。',
      arrival: '最后一粒种子滚进了枕木缝。第二天，前院的车站多了一小丛花。',
      rows: ['##..*.#', '#..P...', 'S..^..E', '..#..~~', '^...#~~'],
    },
    {
      name: '蓝莓溪',
      from: '风铃花圃',
      season: 'summer',
      limit: 14,
      letter: '溪水漫过了草甸。木桥上只能直行，带两篮蓝莓去对岸吧。',
      arrival: '一篮送去熬果酱，一篮分给修桥的人。车厢里还留着一串紫脚印。',
      rows: ['..*~..E', '.P.-.#.', '.^.~.P.', 'S..-...', '#..~#.^'],
    },
    {
      name: '栗子坡',
      from: '蓝莓溪',
      season: 'fall',
      limit: 17,
      letter: '山上的炉子刚生好火。收齐两袋栗子，趁热送到坡下。',
      arrival: '烤栗子在纸袋里噼啪作响。逗号认定有只松鼠躲在里面。',
      rows: ['..P...*', 'S^.#...', '...~.#.', '.#.P.^.', '..^...E'],
    },
    {
      name: '雪松隘口',
      from: '栗子坡',
      season: 'snow',
      limit: 18,
      letter: '隘口下雪了。两座桥之间还有一户人家，别落下他们的厚手套。',
      arrival: '看守道口的小雪人也分到了一副。它举着绿旗，在雪里站得笔直。',
      rows: ['..#..PE', '.P.....', '~|~~|~~', '...P...', 'S....*.'],
    },
    {
      name: '窗灯终点站',
      from: '雪松隘口',
      season: 'night',
      limit: 22,
      letter: '最后一班车要捎上三盏灯。穿过松林，就能看见家里的窗户。',
      arrival: '车头那盏，车尾那盏，最后一盏挂在前院。从今往后，最晚的车也能找到家。',
      rows: ['.P.~..*', '...-...', 'S.#~..E', '..P-...', '#..~^P.'],
    },
  ];
  function board(level) {
    const cells = level.rows.join('');
    const indices = (mark) => Array.from(cells, (ch, i) => (ch === mark ? i : -1)).filter((i) => i >= 0);
    const start = cells.indexOf('S'),
      end = cells.indexOf('E');
    const links = Array.from(cells, (ch, i) => {
      if ('#^~E'.includes(ch)) return [];
      return [at(x(i) + 1, y(i)), at(x(i), y(i) - 1), at(x(i), y(i) + 1), at(x(i) - 1, y(i))].filter(
        (j) => {
          if (j < 0 || '#^~S'.includes(cells[j])) return false;
          const blocked = x(i) === x(j) ? '-' : '|';
          return ch !== blocked && cells[j] !== blocked;
        },
      );
    });
    return { ...level, cells, start, end, parcels: indices('P'), star: cells.indexOf('*'), links };
  }
  const lines = levels.map(board);
  function canAdd(line, path, index) {
    return path.length <= line.limit && !path.includes(index) && line.links[path.at(-1)].includes(index);
  }
  function ready(line, path) {
    return path.at(-1) === line.end && line.parcels.every((i) => path.includes(i));
  }
  // Iterative deepening gives a shortest continuation. Distances on the
  // unused track bed let us reject unreachable stations in custom maps early.
  function solve(line, prefix, withStar = false) {
    const path = prefix.slice();
    const targets = [...line.parcels];
    if (withStar) targets.push(line.star);
    const distances = new Map();
    for (const goal of [...targets, line.end]) {
      const dist = Array(width * height).fill(Infinity);
      dist[goal] = 0;
      const queue = [goal];
      for (const cell of queue) {
        for (const [previous, links] of line.links.entries()) {
          if (!links.includes(cell) || dist[previous] !== Infinity) continue;
          if (prefix.includes(previous) && previous !== prefix.at(-1)) continue;
          dist[previous] = dist[cell] + 1;
          queue.push(previous);
        }
      }
      distances.set(goal, dist);
    }
    const distance = (a, b) => distances.get(b)[a];
    const lower = (i, missing) =>
      missing.length
        ? Math.min(
            ...missing.map(
              (m) =>
                distance(i, m) +
                lower(
                  m,
                  missing.filter((v) => v !== m),
                ),
            ),
          )
        : distance(i, line.end);
    const cache = new Map();
    function search(budget, remaining) {
      const here = path.at(-1);
      if (here === line.end) return !remaining.length;
      const key = here + ':' + remaining.join(',');
      if (!cache.has(key)) cache.set(key, lower(here, remaining));
      if (cache.get(key) > budget) return false;
      for (const j of line.links[here]) {
        if (path.includes(j)) continue;
        path.push(j);
        if (
          search(
            budget - 1,
            remaining.filter((i) => i !== j),
          )
        )
          return true;
        path.pop();
      }
      return false;
    }
    const remaining = targets.filter((i) => !path.includes(i));
    for (let n = lower(path.at(-1), remaining); n <= line.limit + 1 - prefix.length; n += 2)
      if (search(n, remaining)) return path;
    return null;
  }
  // Portable layout codes contain only a palette and the 35 terrain symbols.
  const marks = '.#^~-|P*SE',
    alphabet = 'GTRWHVPASE';
  function encode(line) {
    const palette = lines.findIndex((l) => l.season === line.season);
    return 'PINE1-' + palette + '-' + Array.from(line.cells, (c) => alphabet[marks.indexOf(c)]).join('');
  }
  function custom(cells, season) {
    if (typeof cells !== 'string' || cells.length !== 35 || ![...cells].every((c) => marks.includes(c)))
      return null;
    if (!lines.some((l) => l.season === season)) return null;
    if (!['S', 'E', '*'].every((c) => cells.indexOf(c) >= 0 && cells.indexOf(c) === cells.lastIndexOf(c)))
      return null;
    if (x(cells.indexOf('S')) !== 0 || x(cells.indexOf('E')) !== width - 1) return null;
    const parcels = cells.split('P').length - 1;
    if (!parcels || parcels > 3) return null;
    const line = board({
      name: '我的小站',
      from: '造景室',
      season,
      rows: cells.match(/.{7}/g),
      limit: 22,
      letter: '顺着草地找包裹，把车开到小站。',
      arrival: '试车成功！把这条铁路的图纸留给下一位站长吧。',
    });
    const route = solve(line, [line.start], true);
    if (!route) return null;
    line.limit = route.length - 1;
    return line;
  }
  function decode(code) {
    if (typeof code !== 'string' || !/^PINE1-[0-4]-[GTRWHVPASE]{35}$/.test(code)) return null;
    return custom(
      Array.from(code.slice(8), (c) => marks[alphabet.indexOf(c)]).join(''),
      lines[Number(code[6])].season,
    );
  }
  function readPath(line, stored) {
    const path = [line.start];
    if (Array.isArray(stored) && stored[0] === line.start) {
      for (const j of stored.slice(1, line.limit + 1)) {
        if (!canAdd(line, path, j)) break;
        path.push(j);
      }
    }
    return path;
  }
  function restore(raw) {
    const integer = (v, max) => (Number.isInteger(v) && v >= 0 && v <= max ? v : 0);
    // Only validated, connected journeys unlock subsequent stations.
    const tickets = [];
    for (const [k, line] of lines.entries()) {
      const stored = raw?.tickets?.[k];
      const path = readPath(line, stored?.path);
      if (!ready(line, path)) break;
      tickets.push({ path, at: integer(stored?.at, 4102444800000) });
    }
    const cleared = tickets.length;
    const active = integer(raw?.active, Math.min(cleared, lines.length - 1));
    const tracks = lines.map((line, k) => readPath(line, k <= cleared ? raw?.tracks?.[k] : null));
    const line = decode(raw?.studio?.code);
    const studio = line ? { code: encode(line), path: readPath(line, raw.studio.path) } : null;
    return { cleared, active, tracks, tickets, studio };
  }
  window.Echo.rail = {
    width,
    height,
    at,
    x,
    y,
    lines,
    canAdd,
    ready,
    solve,
    restore,
    board,
    custom,
    encode,
    decode,
  };
})();

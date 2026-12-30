// Miniature street puppets. The same little actors pose for postcards and the supper photograph.
(() => {
  'use strict';
  const V = window.Echo.village;
  const { sin, cos, round, floor, PI } = Math;
  const colors = {
    k: '#321e34',
    K: '#161428',
    d: '#402d41',
    r: '#b73d3a',
    R: '#f36c43',
    o: '#ed993c',
    y: '#ffcf59',
    Y: '#ffec9a',
    w: '#fff7d7',
    l: '#fdd4a4',
    s: '#e29167',
    p: '#f28883',
    P: '#ffd2be',
    a: '#775056',
    b: '#68352c',
    c: '#9f5632',
    h: '#bf7244',
    g: '#348478',
    G: '#79c98a',
    t: '#51c5ba',
    T: '#bdf5d4',
    j: '#305768',
    n: '#39376b',
    m: '#635190',
    B: '#4b76ba',
    u: '#79bcdf',
    U: '#b8eaff',
    q: '#edb4bd',
    v: '#a36d89',
    i: '#fffaf2',
  };
  const sprites = {};
  function define(id, eye, pattern, ink = {}) {
    const data = pattern.trim().split(/\s+/);
    sprites[id] = {
      data,
      eye,
      palette: { ...colors, ...ink },
      width: Math.max(...data.map((row) => row.length)),
    };
  }
  define(
    'aki-l',
    'K',
    `
 ........kkkkk
 .......kdaaaddk
 .......kdaadddk
 ........krRRrk
 .....kkkpppqrkk
 ...kkdaaaddddkdkk
 ..kdaaaadddddddddk
 ..kddaddllllsdddddkk
 .kddddlwwllllddddkdk
 .kdddlwllllllldddkdk
 .kddslKlllllKlsdddk
 .kddslKlllllKlsdddk
 ..kkspppllllpppskk
 ...kdllllbblllldk
 ....kkssllllsskk
 .......kqllqk
 .....kkiqwwiqkk
 ....kiiiiwqiiiqk
 ...kiiqwppppqiqk
 ...kqsqwwiiiqlsk
 ...klskqqqqqkslk
 ...kplkRRrRrkklk
 ....kkdmmmmmmkk
 .....kdmmkmmmdk
 .....kdmkkkmdk
 .....kdmd.kmdk
 ....kwqqk.kwqqk
 ....kkkkk.kkkkk`,
  );
  define(
    'grok',
    'y',
    `
 ..........kkkk
 ........kknBBnkk
 ......kknnBnmmnnk
 .....knnmmnnnndnnk
 ....knnmnnnddddkndk
 ...knnnnddkkkkkkdnk
 ..knnndkkKKKKKKKddk
 ..knddkKKKKKKKKKKknk
 .knndkKKKKYKKKKYKKdk
 .knndkKKKyyKKKyyKKdk
 .knddkKKKyoKKKyoKKdk
 .kdnddkKKKKKKKKKKddk
 ..kdnnnkkKKKKKKkknnk
 ...kkdmmnnkkkknmnkk
 ....knchnnnmnnnyndk
 ...knnbhcddnnoyYYnk
 ..knndkbhnndnoyondk
 ..kndnkdchndnddddnk
 .knddnkdnbhyoooccbdk
 .knddkdnnnbhyyhhcbnk
 kndndknnndbcccccbddk
 kddkkkddndbbccbbknndk
 kkk.kddndddddnddkkdk
 ....kkkkkkkkkkkk
 .....kdabk.kbadk
 ....khhcck.kcchhk
 ....kkkkkk.kkkkkk`,
  );
  define(
    'mori',
    'j',
    `
 ......kkk....kkkk
 .....kgGGk..kGYGk
 .....kgGYGkkGYGgk
 ......kggGGkgggk
 ........kkggkk
 ..........kgk
 ....kkkkkkkkkkkk
 ...kgGTTTTTTTTGgk
 ..kgTYGGGGGGGGGggk
 ..kgGkkkkkkkkkkggk
 .kgGGkwwwwwwwwkGggk
 .kgGGkwjwwwwjwkGggk
 .kgGGkwjwwwwjwkGggk
 .kggGkwpwwwwpwkGggk
 .kggGkwwgjjgwwkgggk
 ..kggkkkkkkkkkkggk
 ...kkggggggggggkk
 .....koYyyYYyok
 ...kkgGTTTTTTggkk
 ..kgGgGTYTTTTGgGgk
 ..kgGgGGYGggGGgGgk
 ..kgGkgGGgggggkGgk
 ..kTgkgoohhoookTgk
 ...kkkgGGkgGGgkkk
 .....kgggkkgggk
 ....kwTwgkkgwTwk
 ....kkkkkkkkkkkk`,
    { G: '#92c870', g: '#3c735a' },
  );
  define(
    'nagi',
    'j',
    `
 ...........kkk
 ..........kwYyk
 ..........kyook
 ...........knk
 .........kkknkk
 ....kkkkkuuUUUkk
 ...kBUUUUUuuuuBBk
 ..kBuiiUUuuuuuuBBk
 .kkBuuBBBBBBBBBBnkk
 kunkBknnnnnnnnknknuk
 kubkBkUwwwwwwwkBkbuk
 kBBkBkUwjwwwjwkBkBBk
 knnkBkUwjwwwjwkBknnk
 .kkkBkUwwwwwwBkBkkk
 ...knkUUUjjUUUknk
 ....knBBBBBBBBnk
 .....krrRrrrrrk
 ....krRYYYyRrkkk
 ...kBBkurrruBkBBk
 ..kBukBuuUUuBkkBuk
 ..kBnkBuuuuuBnknBk
 ..kUuknBBBBBnkkUuk
 ...kkknnBnnBnkkkk
 .....knBk.kBnk
 .....knnk.knnk
 ....kuBBk.kBBuk
 ....kkkkk.kkkkk`,
  );
  define(
    'codex',
    'T',
    `
 ...........kkk
 ..........kyRrk
 ...........kak
 ....kkkkkkkkkkkkkk
 ...kwwwwwwwwwwwwwlk
 ..kwiwwwwwwwwwwwwlhk
 ..kwwaaaaaaaaaaawlsk
 ..kwakkkkkkkkkkkawsk
 ..kwakjjjjjjjjjkawsk
 .klwakjTTjjjTTjkawslk
 .klwakjTTjjjTTjkawshk
 .khwakjjjjjjjjjkawshk
 ..kwakjtjjjjjtjkawsk
 ..kwakjjtttttjjkawsk
 ..kwakkkkkkkkkkkawsk
 ..klwaaaaaaaaaaawksk
 ..kllllshhhlllGglshk
 ...khhhhhhhhhhhhhhk
 ....kkkaakakakakk
 ...klwwwwwwwwwwllk
 ..klhkwwlhlllwwkhsk
 ..kshkwslnnnlswkhsk
 ..kwlksslllllssklwk
 ...kkksakhhhkaakk
 .....kalk...klak
 ....kwwlk...klwwk
 ....kkkkk...kkkkk`,
    { j: '#093538', T: '#99ffd9', t: '#74e7b8' },
  );
  define(
    'gemini',
    'n',
    `
 ...........u
 ..........uYu
 .........uYwYu
 ..........uYu
 .......kkkkukkkk
 .....kkwiiiiiwylkk
 ....kwiwYYwwwlwwykk
 ...kiwwwwwwwwwwwwlk
 ..kiwwwwuBBBuUwwwylk
 ..kwwUuBUwwUUBuUwylk
 .kwwUuBuuUuuuuuBuwylk
 .kwUuBuuuuUuuuUuBuwlk
 .kwUuBunUuuuunUuBuwlk
 .kwUuBunnyuuunnyBuwlk
 ..kUuBupuuuuuuppBuwk
 ..klUuBuuuBBuuuBuwlk
 ...kklluuuuuuuUwlkk
 .....kYYylllllYyk
 ....kUwwwyoywwwUuk
 ...kBBuUnmYnmUuBBnk
 ..kBnmnnmYwYmnnmmnk
 ..kBlkBnmYUYmnnklnk
 .kuuknnBYUUUYBnnkuuk
 ..kkknmnnYUYnnmnkkk
 ....kBnmnywynmmmBk
 ...kBnnmywwwymnnnBk
 ...kyyyyyyyyyyyyyyk
 ....kkkkkkkkkkkkkk`,
  );
  define(
    'quill',
    'K',
    `
 ..............llwwk
 ............klwiwlk
 ...........klwwlllk
 ..........kwiwYYllk
 .........kwwwwKKwlsk
 ........klwlswKKwsk
 .......klwlsalllsk
 ......klllsakwwlk
 .....kllsak.klwlk
 ....klsak...klwlk
 ...ksk......klwlk
 ..kk........klwwlk
 ...........klwwilk
 ..........klwwiwlsk
 .........klwwiiwllsk
 ........klwwiiwwllsdk
 .......kBlwiwwwwlssuBk
 ......kBuUlllwwllsUuBBk
 .....kBuUBklllllsBkBuBBk
 ....kBUBnklslslslsnkBBBBk
 ...kBBnnkllslslsslskknnBk
 ..kBnnkksslslslslssk..knk
 ..kkk...kkksllllskk.....k
 ...........kkkakk
 ...........kb..kb
 ...........kb..kb
 .........kbbk.kbbk`,
  );
  define(
    'lumen',
    'K',
    `
 .......u.........u
 ........u.......u
 ........tu.....ut
 .UU......utTTTtu......UU
 .utUUU.utTwwwwTTtu.UUUtu
 .uUwUTtTwwwwwTwwTtTUwUu
 .utUUgTwwwwwwwwwTgUUtu
 ..gtUgTwKUwwwKUwTgUttg
 ..guTgTwKKwwwKKwTgTug
 ...gtgtwppwwwppwtgtg
 ....gggtTwjjjwwTtggg
 ..uTttggtTTwTTtggttTu
 .utwUgtTggyyyggTtgUwwtu
 .uTUtgTttYwYwYttTgtUTu
 .gUugtTtYwwwiwYtTtguUg
 ..ugggtTYwiwwwYTtgggu
 ....g.gtTYwwwYTtg.g
 .......gtTyyyTtg
 ........gtTTTtg
 .........ggggg`,
    { g: '#367285', t: '#79c7c4' },
  );
  define(
    'brine',
    'K',
    `
 ..............bbb
 ............bpqqpb
 ..........bbqwwqvpb
 .........bpqqpvvqqb
 .......bbqwwqvppvpb
 ......bpqlpvpqwwqvpb
 .....bpwqvvqwqpvpqqb
 ....bpwqvpqlpvpqqqvpb
 ...bqqppqpvvvvppppqqb
 ..bpqqvvvbbbcchhvvppqb
 ..bvvbbogGGgGGgggggbbb
 ..bbkgGgGGgGGgggjggggk
 ...kgGgtTttgttgGgGgggk
 ..kgGtttttttttttgGGggk
 ..kgGtTKKttttKKtttGggk
 .kgGtttKKttttKKttttgggk
 .kggttppttttttpptuggjggk
 kgTggttttjjjjttttgggTtggk
 kgttgggttttttttgggggttggk
 kgtgggjgggggggggggjggggjk
 .kjjjk.jjjjjjjjjjk.kjjjk
 ..kkk..kgjgggggjgk..kkk
 .......kkjjkkjjjkk
 ........kkk..kkk`,
    { t: '#879968', T: '#c3bd7f', g: '#526e53', G: '#90ab52', j: '#324d47', v: '#b2594a' },
  );
  // Three market regulars: a rabbit, a red panda and an otter.
  define(
    'bread',
    'K',
    `
 .....kkk.....kkk
 ....kwiwk...klilk
 ....kwppwk..klpplk
 ....kwppwk..klpplk
 ....kwppwk..klpplk
 ....kwppwk.klpplk
 ....klppwwkklpplk
 ....klwwwwwwwlwlk
 ...klwiwwwwwwwwllk
 ..klwiwwwiwwwwwwllk
 ..klwwwKwwwwwKwwllk
 ..klwwwKwwwwwKwwllk
 ..klwppwwwbwwwppslk
 ..kllwwwababwwwllsk
 ...klslllllllllssk
 ....kkrrrRRrrrrkk
 ...kRrllwyYywllrRk
 ..klrRllwwiwwllRrlk
 ..klikwwwwwwwwwkilk
 ..klkYyyylsslyyyYk
 ...kkwrRrRrRrRrkwk
 .....klllkklllkk
 ....kwiwwkkwiwwk
 ....kkkkkkkkkkkk`,
  );
  define(
    'orange',
    'K',
    `
 ....kk..........kk
 ...krRkk..Gg..kkRrk
 ..krllRkkgGggkkRllrk
 ..krldroyoRyoRrdlrrk
 ..krroYyYyoyyYyorrk
 ...krRowwwoyywwwoRrk
 ..kRooRrbRRoRRbrRook
 .kRowwrrraRoRarrrwwRk
 .kRlwrrKKrrrrrKKrrwlRk
 .krlwrrKKrwwwrKKrrwlrk
 .krlwwwwwbbbbbwwwwllrk
 ..krllllllbbbllllllrk
 ...kbbslllwlwlllssbk
 .....kkgtTTTTTtgkk
 ..kkkgrGgTTTTtgGgkkk
 .kookTgwwwwiwwwwgTgk
 krooykgwyYwggwwwlgRrk
 krrbokoRorrogwwwlkork
 .kobkkrrrrrlwwwwlkbk
 .krbkgllllliiiilllgk
 .kk.kggGGGggGGGgggk
 .....kkbrbk..kbrbk
 .....kcccbk..kbccck
 .....kkkkkk..kkkkkk`,
  );
  define(
    'noodles',
    'K',
    `
 .......kkkkkkkkk
 .....kkwiwwwwiwwkk
 ....kwwillllwwwwlwk
 ....kwillwwlllwwwwk
 .....kwwwwwwwwwwwk
 .....krRRRRyRRRrrk
 ..kkkbbhhhhhhhhhbbkkk
 .kchbcohoohhhhoohcbhck
 .kbbchhlhhhhhhhlhhcbbk
 ..kkchhKKhhhhhhKKhckk
 ...kchhKKllllllKKhck
 ..kkchlllbKKKbllllhckk
 .llkclllllbbbllllllckll
 ..kksllllssbssllllskk
 .....kbbssssssbbbk
 ....kBBkwRRrRwkkBBk
 ...kBhBkwwRRwwwkBhBk
 ..kBhhBkwwwwwwwkBhhBk
 ..kchhBkwwiyywwkBhhck
 ...kbbBkwwllllwkBbbk
 ....kkBkkkkkkkkkBkk
 .....knnbbnnnbbnnk
 .....kbbbk...kbbbk
 ....kchbbk...kbbhck
 ....kkkkkk...kkkkkk`,
  );

  const cache = new Map();
  const eyeLine = {
    'aki-l': 10,
    grok: 8,
    mori: 11,
    nagi: 11,
    codex: 9,
    gemini: 12,
    quill: 4,
    brine: 14,
    lumen: 7,
    bread: 10,
    orange: 8,
    noodles: 9,
  };
  function frame(id, blink, step) {
    const key = id + Number(blink) + step;
    if (cache.has(key)) return cache.get(key);
    const { data, width, eye, palette } = sprites[id],
      h = data.length;
    const c = document.createElement('canvas');
    c.width = width;
    c.height = h + 1;
    const b = c.getContext('2d');
    const line = eyeLine[id];
    data.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        let value = row[x];
        const onEye = y === line || y === line + 1;
        if (blink && onEye) {
          if (id === 'grok' && y === line && value === 'Y') value = 'K';
          if (id === 'grok' && y === line + 1 && value === 'y') value = 'K';
          if (value === eye && id !== 'grok' && y === line) value = data[y - 1][x];
        }
        if (!palette[value]) continue;
        b.fillStyle = palette[value];
        const raised = y >= h - 3 && ((step === 1 && x < width / 2) || (step === 2 && x >= width / 2));
        b.fillRect(x, y - (raised ? 1 : 0), 1, 1);
      }
    });
    cache.set(key, c);
    return c;
  }
  function glow(g, x, y, r, color, a) {
    const light = g.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, color + '00');
    g.save();
    g.globalAlpha *= a;
    g.fillStyle = light;
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.restore();
  }
  function brush(g) {
    const rect = (x, y, w, h, c) => {
      g.fillStyle = colors[c] || c;
      g.fillRect(round(x), round(y), w, h);
    };
    const oval = (x, y, w, h, c) => {
      for (let j = -h; j < h; j++) {
        const a = round(Math.sqrt(1 - ((j + 0.5) / h) ** 2) * w);
        if (a) rect(x - a, y + j, 2 * a, 1, c);
      }
    };
    const box = (x, y, w, h, c, edge = 'k') => {
      rect(x + 1, y, w - 2, h, edge);
      rect(x, y + 1, w, h - 2, edge);
      rect(x + 1, y + 1, w - 2, h - 2, c);
    };
    return { rect, oval, box };
  }
  function stage(g, x, y, size, draw) {
    g.save();
    g.translate(round(x), round(y));
    g.scale(size, size);
    draw(brush(g));
    g.restore();
  }
  function sparkle(g, x, y, k, t) {
    const arm = round(1 + Math.abs(sin(t * 2)) * 1.7);
    stage(g, x, y, k, ({ rect: r }) => {
      r(-arm, 0, 2 * arm + 1, 1, 'y');
      r(0, -arm, 1, 2 * arm + 1, 'Y');
      r(0, 0, 1, 1, 'i');
    });
  }
  const seed = (id) => id.charCodeAt(0) * 1.71 + id.length;
  V.actor = (g, id, x, y, scale, t, pose = {}) => {
    const beat = t + seed(id),
      flying = id === 'lumen' || id === 'gemini';
    const walk = pose.walk ? floor(beat * 5) % 4 : 0;
    const blink = !pose.smile && beat % 4.6 < 0.18;
    const a = frame(id, blink, walk === 1 ? 1 : walk === 3 ? 2 : 0);
    const lift = flying ? 3 + 1.4 * sin(beat * 2.5) : 0.46 + 0.46 * sin(beat * 3) + (walk % 2);
    if (!pose.noShadow)
      stage(g, x, y, scale, ({ oval: o }) => {
        o(0, 0, 11, 2, '#301d3a4a');
        o(0, 0, 7, 1, '#27112969');
      });
    const foot = round(y - lift * scale);
    if (id === 'lumen') glow(g, x, foot - 6 * scale, 17 * scale, '#feec82', 0.48);
    if (id === 'gemini') glow(g, x, foot - 26 * scale, 9 * scale, '#65f5ff', 0.45);
    g.save();
    g.imageSmoothingEnabled = false;
    g.translate(round(x), foot);
    if (pose.left) g.scale(-1, 1);
    const h = a.height - 1,
      spread = id === 'lumen' ? round(sin(beat * 9) * scale * 1.6) : 0;
    const w = round(a.width * scale + spread);
    g.drawImage(a, -round(w / 2), -h * scale, w, a.height * scale);
    if (id === 'lumen') glow(g, 0, -6 * scale, 6 * scale, '#ffffba', 0.5 + 0.2 * sin(beat * 2));
    if (id === 'gemini' || id === 'grok')
      sparkle(
        g,
        (id === 'gemini' ? 0 : 5) * scale,
        (id === 'gemini' ? -26 : -11) * scale,
        scale * 0.56,
        beat,
      );
    if (pose.wave) {
      const arm = round(-11 + sin(beat * 6) * 2);
      stage(g, 0, 0, scale, ({ box: b, rect: r }) => {
        const sleeve = ['mori', 'brine'].includes(id)
          ? 'g'
          : ['grok', 'nagi', 'gemini'].includes(id)
            ? 'n'
            : 'h';
        b(6, arm + 1, 5, -arm - 5, sleeve);
        b(8, arm - 1, 5, 5, sleeve === 'g' ? 'G' : 'l');
        r(9, arm, 2, 1, 'w');
      });
    }
    g.restore();
  };
  V.portrait = (canvas, id) => {
    if (!canvas || !sprites[id]) return;
    const g = canvas.getContext('2d');
    V.actor(g, id, canvas.width / 2, canvas.height - 10, 4, 2.1, { smile: true });
  };
  function steam(g, x, y, t, k = 1) {
    g.save();
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 5; i++) {
        const h = (((t * 0.45 + j * 0.31 - i * 0.032) % 1) + 1) % 1;
        const a = (1 - h) * 0.45;
        g.fillStyle = 'rgba(255,246,216,' + a + ')';
        const u = round((h * 7 + 3) * k);
        g.fillRect(round(x + k * (sin(h * 10 - j) * 7 + j * 9 - 10)), round(y - h * 63 * k), u, u);
      }
    g.restore();
  }
  function lantern(g, x, y, k, t, red = false) {
    glow(g, x, y, 11 * k, red ? '#ff8136' : '#ffd45b', 0.46 + 0.08 * sin(t + x));
    stage(g, x, y, k, ({ box: b, rect: r }) => {
      b(-3, -5, 7, 10, red ? 'r' : 'o', 'b');
      r(-3, -3, 7, 6, red ? 'R' : 'y');
      r(-2, -3, 2, 6, red ? 'o' : 'Y');
      r(-1, -2, 2, 4, red ? 'y' : 'w');
      r(-2, -5, 5, 1, 'k');
      r(-2, 4, 5, 1, 'k');
      r(0, 5, 1, 2, 'r');
      r(-1, 7, 3, 1, 'y');
    });
  }
  function bunting(g, ax, ay, bx, by, sag, count, t, size, lamps) {
    const curve = (u) => ay + (by - ay) * u + sag * 4 * u * (1 - u);
    const n = round((bx - ax) / size);
    for (let i = 0; i < n; i++) {
      g.fillStyle = '#482432';
      g.fillRect(round(ax + i * size), round(curve(i / n)), Math.ceil(size) + 1, Math.ceil(size));
    }
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count,
        x = ax + (bx - ax) * u,
        y = curve(u) + size;
      if (lamps) lantern(g, x, y + size * 4, size * 0.8, t, i % 2 === 0);
      else
        stage(g, x, y, size, ({ rect: r }) => {
          for (let j = 0; j <= 5; j++) {
            const w = 5 - j;
            const d = round(sin(t * 2 + i) * j * 0.42);
            r(-w + d, j, w * 2 + 1, 1, 'b');
            r(-w + d, j, 2 * w, 1, ['R', 'y', 't', 'w', 'p'][i % 5]);
          }
        });
    }
  }
  V.dish = (g, dish, x, y, size, t) => {
    stage(g, x, y, size, ({ box: b, rect: r, oval: o }) => {
      o(0, 1, 11, 3, '#35172e71');
      o(0, -1, 10, 3, 'j');
      o(0, -2, 10, 3, 'U');
      o(0, -2, 9, 2, 'w');
      if (dish === 'orange') {
        for (const [a, v] of [
          [-4, -4],
          [2, -4],
          [5, -5],
          [0, -7],
        ]) {
          o(a, v, 3, 3, 'c');
          o(a, v - 1, 3, 2, 'o');
          r(a - 1, v - 2, 2, 1, 'Y');
          r(a, v - 4, 3, 1, 'G');
          r(a, v - 3, 1, 1, 'g');
        }
      } else if (dish === 'bread') {
        o(0, -5, 8, 4, 'b');
        o(0, -6, 8, 4, 'h');
        o(-1, -7, 6, 3, 'o');
        for (let z = -5; z <= 3; z += 4) {
          r(z, -9, 2, 2, 'Y');
          r(z + 1, -7, 2, 1, 'y');
        }
      } else {
        b(-7, -7, 14, 7, dish === 'noodles' ? 'r' : 'g');
        r(-7, -6, 14, 2, 'w');
        r(-5, -2, 10, 1, 'u');
        o(0, -7, 7, 2, 'l');
        o(0, -7, 6, 2, 'h');
        for (let i = -4; i < 5; i += 2) r(i, -8 + (i % 3 === 0 ? 1 : 0), 2, 1, 'Y');
        r(-2, -9, 2, 2, 'G');
        r(2, -8, 3, 1, 'g');
        r(-5, -7, 2, 1, 'R');
        if (dish === 'noodles')
          for (let z = 0; z < 6; z++) {
            r(z + 2, -8 - z, 2, 1, 'k');
            r(z + 5, -8 - z, 1, 1, 'b');
          }
      }
    });
    if (dish !== 'orange') steam(g, x, y - size * 8, t, 0.22 * size);
  };
  Object.assign(V, { lantern, bunting, stage, steam, glow, sparkle });
  function garden(g, n, t, sun) {
    const x = 832,
      y = 849;
    if (n.flags.includes('garland')) bunting(g, 429, 440, 1029, 508, 60, 14, t, 2.7, false);
    if (n.keeps.includes('noodles')) bunting(g, 1032, 589, 1370, 629, 29, 6, t, 2.7, true);
    if (n.keeps.includes('orange'))
      stage(g, 478, 775, 3.5, ({ rect: r, box: b, oval: o }) => {
        o(0, 0, 12, 2, '#24162e5a');
        b(-6, -9, 12, 10, 'c');
        b(-7, -10, 14, 4, 'h');
        r(-4, -9, 6, 1, 'o');
        r(-2, -24, 4, 14, 'b');
        for (const [x, y] of [
          [-5, -17],
          [3, -17],
          [-4, -23],
          [4, -21],
          [0, -25],
        ]) {
          o(x, y, 7, 6, '#16483c');
          o(x, y - 2, 6, 5, '#427944');
          o(x - 2, y - 4, 4, 3, '#86b544');
          o(x + 2, y - 1, 2, 2, 'R');
          r(x + 1, y - 3, 2, 2, 'y');
        }
      });
    if (n.keeps.includes('soup')) V.dish(g, 'soup', 613, 829, 2, t);
    if (n.keeps.includes('bread'))
      stage(g, 380, 657, 2.4, ({ rect: r, box: b, oval: o }) => {
        o(0, -9, 8, 7, 'b');
        o(0, -9, 7, 6, '#ffcf6133');
        b(-11, -9, 22, 9, 'h');
        r(-9, -5, 18, 1, 'o');
        for (let i = -7; i <= 7; i += 5) {
          o(i, -10, 3, 4, 'c');
          o(i, -11, 2, 3, 'o');
          r(i - 1, -12, 2, 1, 'Y');
        }
      });
    // Low trestle with a checked cloth, soup pot and a hanging lamp.
    stage(g, x, y, 4, ({ rect: r, oval: o, box: b }) => {
      o(1, 0, 28, 4, '#1c102466');
      o(0, 0, 22, 2, '#2517258c');
      for (const p of [-18, 15]) {
        b(p, -11, 5, 12, 'c');
        r(p + 1, -8, 1, 7, 'h');
      }
      b(-22, -13, 45, 5, 'b');
      r(-21, -12, 43, 1, 'o');
      r(-19, -14, 41, 2, 'h');
      for (let i = -19; i < 21; i += 6) r(i, -14, 3, 2, 'l');
      b(-14, -15, 28, 10, 'r');
      r(-13, -14, 26, 3, 'q');
      r(-13, -7, 26, 1, 'q');
      for (let i = -13; i < 13; i += 5) {
        r(i, -14, 2, 8, '#ffe2bb89');
        r(i, -14, 2, 3, 'w');
        r(i, -11, 2, 1, 'R');
      }
      r(-20, -35, 2, 24, 'k');
      r(-19, -34, 1, 21, 'h');
      r(-22, -35, 12, 2, 'k');
      r(-21, -35, 11, 1, 'o');
      r(-13, -34, 1, 5, 'd');
      b(-8, -22, 16, 9, 'c');
      r(-7, -19, 14, 2, 'R');
      r(-6, -19, 5, 2, 'o');
      r(-5, -19, 2, 1, 'Y');
      b(-10, -21, 3, 3, 'o');
      b(7, -21, 3, 3, 'o');
      r(-7, -22, 14, 1, 'l');
      r(-6, -23, 12, 1, 'k');
      r(-2, -24, 4, 2, 'b');
      b(11, -20, 7, 6, 'U');
      r(12, -19, 5, 1, 'h');
      r(12, -18, 2, 3, 'w');
    });
    if (!sun) glow(g, x, y - 83, 104, '#ff961a', 0.28);
    lantern(g, x - 50, y - 104, 3.4, t, true);
    steam(g, x - 4, y - 94, t, 0.78);
    const dish = n.basket || n.guest;
    if (dish) V.dish(g, dish, x + 40, y - 55, 2.5, t);
  }
  function ferry(g, x, y, k, t, sun) {
    const h = y + round((sin(t * 2.4) * 2 * k) / 3);
    stage(g, x, h, k, ({ rect: r, oval: o, box: b }) => {
      o(0, 0, 36, 2, '#20153170');
      for (let i = 0; i < 10; i++) {
        r(-30 + ((i * 11 + t * 4) % 54), 1 + (i % 5), 4 + (i % 6), 1, i % 2 ? '#72f4efab' : '#fff4c090');
        r(-21 + sin(t * 2 + i) * 2, i, 4, 1, '#ffb23d88');
      }
      b(-25, -12, 48, 6, 'h');
      for (const z of [-21, -6, 9, 23]) {
        b(z, -26, 3, 21, 'c');
        r(z + 1, -24, 1, 15, 'o');
      }
      for (let i = 0; i < 3; i++) {
        b(-19 + i * 15, -13, 12, 5, 'c');
        r(-18 + i * 15, -12, 10, 1, 'o');
      }
      b(-5, -17, 11, 8, 'o');
      r(-4, -16, 9, 1, 'Y');
      r(0, -16, 1, 6, 'c');
      for (const z of [-15, 16]) {
        o(z, -16, 3, 3, 'k');
        o(z, -16, 2, 2, 'l');
        b(z - 4, -14, 8, 6, z < 0 ? 'r' : 'B');
        r(z - 3, -19, 6, 2, 'b');
      }
      for (let i = 0; i < 11; i++) {
        let a = -35 + round(i * 0.9),
          wide = 67 - i * 2;
        r(a, -11 + i, wide, 1, 'k');
        r(a + 2, -11 + i, wide - 4, 1, ['o', 'b', 'w', 'l', 'l', 'h', 'r', 'r', 'j', 'g', 'j'][i]);
      }
      r(-34, -12, 5, 2, 'b');
      r(-34, -12, 3, 1, 'y');
      r(-30, -10, 3, 1, 'h');
      for (const p of [-20, 21]) {
        o(p, -7, 3, 3, 'k');
        o(p, -7, 2, 2, 'u');
        o(p, -7, 1, 1, 'b');
      }
      for (let i = 0; i < 7; i++) {
        r(-19 - i, -32 + i, 38 + 2 * i, 1, 'k');
        for (let j = 0; j < 8; j++) {
          const a = round(-18 - i + (j * (36 + i * 2)) / 8),
            b = round(-18 - i + ((j + 1) * (36 + i * 2)) / 8);
          r(a, -32 + i, b - a, 1, j % 2 ? (i > 4 ? 'l' : 'w') : i > 4 ? 'g' : 't');
        }
      }
      b(-26, -26, 53, 3, 'c');
      for (let j = 0; j < 8; j++) {
        r(-25 + j * 6, -25, 5, 2, j % 2 ? 'l' : 'g');
        r(-24 + j * 6, -23, 3, 1, j % 2 ? 'h' : 'j');
      }
      r(-8, -42, 1, 11, 'k');
      r(-8, -42, 9, 5, 'r');
      r(-7, -41, 8, 2, 'R');
      r(-6, -41, 2, 2, 'Y');
    });
    for (const p of [-19, 21]) lantern(g, x + p * k, h - 20 * k, k * 0.65, t, !sun);
  }
  function fishingBoats(g, id, t, sun, waved) {
    const cove = id === 'cove';
    const x = cove ? 800 : 1205,
      y = cove ? 385 : 563;
    const u = t * 0.065;
    for (let i = 0; i < 2; i++) {
      const a = round(x + (i === 1 ? 1 : -1) * (105 + sin(u + i * 3) * 94)),
        b = y + 16 * i + sin(t * 2) * 2;
      stage(g, a, b, cove ? 1.6 : 1.25, ({ rect: r }) => {
        r(-11, 0, 23, 2, 'b');
        r(-9, 2, 19, 2, 'k');
        r(-5, 4, 13, 1, '#ffcf7d99');
        r(0, -18, 1, 18, 'k');
        for (let j = 0; j < 14; j++) r(-floor(j * 0.7), -16 + j, 1 + floor(j * 0.7), 1, i ? 'l' : 'w');
        r(1, -18, 5, 2, 'R');
        r(-11, 1, 19, 1, 'o');
        if (waved && !i) {
          r(1, -19, 9, 5, 'o');
          r(2, -19, 8, 3, 'Y');
        }
      });
      if (!sun) glow(g, a + 4, b - 2, 13, '#ffe477', 0.7);
    }
  }
  function floats(g, t, sun) {
    for (let i = 0; i < 5; i++) {
      const x = 955 + i * 45,
        y = 479 - i * 20 + sin(i * 3 + t * 2) * 3;
      stage(g, x, y, 2.7, ({ rect: r, oval: o }) => {
        o(0, 0, 6, 1, '#182b586e');
        r(-3, -3, 6, 3, 'b');
        r(-2, -4, 4, 2, 'R');
        r(-1, -9, 2, 5, 'k');
        r(-2, -10, 4, 3, 'y');
        r(-1, -10, 2, 2, 'w');
      });
      if (!sun) glow(g, x, y - 23, 31, '#ffb928', 0.55 + 0.4 * sin(t * 3 - i * 0.8));
    }
  }
  function whaleKite(g, x, y, k, t) {
    // A paper kite with a single forked tail, hung up by the attic friends.
    stage(g, x, y, k, ({ rect: r, oval: o }) => {
      o(0, 0, 10, 6, 'n');
      o(0, -1, 9, 5, 'B');
      o(2, -2, 6, 3, 'u');
      r(5, -1, 2, 2, 'K');
      r(6, -1, 1, 1, 'i');
      r(-4, 2, 12, 2, 'w');
      r(-2, 4, 7, 1, 'l');
      r(-1, 2, 3, 3, 'B');
      r(-12, -2, 5, 4, 'n');
      r(-11, -1, 3, 2, 'B');
      const a = round(1.2 * sin(t * 2));
      for (let i = 0; i < 5; i++) {
        r(-12 - i, -i + a, 3, 2, 'u');
        r(-12 - i, i + a, 3, 2, 'B');
      }
    });
  }
  function ornament(g, id, n, t, sun) {
    if (!n.flags.includes('comet')) return;
    if (id === 'attic') {
      const x = 743 + round(sin(t * 1.5) * 22),
        y = 262 + round(sin(t * 3) * 4);
      for (let i = 0; i <= 38; i++) {
        g.fillStyle = '#ffc766';
        g.fillRect(round(743 + ((x - 743) * i) / 38), round(127 + (i * (y - 127)) / 38), 2, 4);
      }
      whaleKite(g, x, y, 3.4, t);
      sparkle(g, x - 46, y + 28, 3, t);
    }
    if (id === 'port') {
      const x = 212 + cos(t * 0.33) * 110,
        y = 186 + sin(t * 0.84) * 28;
      whaleKite(g, x, y, 2.4, t);
      if (!sun) glow(g, x, y, 45, '#82e4ff', 0.25);
    }
  }
  const stalls = (V.stalls = { bread: [751, 696], orange: [1285, 717], noodles: [1527, 713] });
  V.visitor = { x: 292, y: 767 };
  V.pot = [832, 792];
  function market(g, t, sun) {
    steam(g, 1560, 485, t, 0.82);
    steam(g, 790, 516, t, 0.65);
    steam(g, 844, 118, t, 1.2);
    for (let j = 0; j < 18; j++) {
      g.fillStyle = j % 3 ? '#a7ffffaa' : '#ffe28caa';
      g.fillRect(14 + ((j * 49 + t * 9) % 122), 438 + 8 * j, 5 + round(sin(j + t) * 3), 2);
    }
    for (const [x, y] of [
      [553, 422],
      [862, 495],
      [1398, 400],
      [1110, 369],
      [972, 369],
      [1510, 265],
      [303, 485],
    ])
      if (!sun) glow(g, x, y, 54, '#ffad3a', 0.28 + 0.14 * sin(t * 3 + x));
    for (const id of V.shops) {
      const [x, y] = stalls[id];
      V.actor(g, id, x, y, 4.1, t, { left: id === 'noodles', wave: (t + seed(id)) % 9 < 2 });
    }
    // The school ferry lets two smaller passengers off in the lane.
    for (let i = 0; i < 2; i++) {
      const u = (1 + sin(0.43 * t + i * 3)) * 0.5;
      const x = 1030 + i * 52 + u * 23,
        y = 554 + u * 71;
      stage(g, x, y, 1.3 + u * 0.9, ({ oval: o, rect: r, box: b }) => {
        o(0, 0, 7, 1, '#43203959');
        r(-3, -6, 2, 6 + round(sin(t * 9 + i)), 'k');
        r(1, -6, 2, 6 - round(sin(t * 9 + i)), 'k');
        b(-5, -13, 10, 10, i ? 'g' : 'r');
        r(-4, -10, 8, 1, i ? 'y' : 'w');
        o(0, -16, 5, 5, 'b');
        o(0, -15, 4, 3, 'l');
        r(-6, -19, 12, 2, i ? 'n' : 'o');
        r(-4, -21, 8, 3, i ? 'B' : 'y');
        r(1, -16, 1, 1, 'k');
        r(-2, -16, 1, 1, 'k');
      });
    }
  }
  // Pause at the two ends of the walk to tend a pot, water seedlings or fold the next letter.
  function chores(g, id, x, y, t, s) {
    const { neighborhood: n } = s;
    const lift = round(sin(t * 3) * 3);
    if (id === 'garden') {
      if (x < 800) {
        const spoonX = 820 + round(8 * cos(t * 3)),
          spoonY = 764 + lift;
        const hx = x + 32,
          hy = y - 43 + lift;
        stage(g, 832, 762, 3.6, ({ oval: o, rect: r }) => {
          o(0, 0, 8, 2, 'k');
          o(0, 0, 7, 2, 'o');
          r(-4, -1, 4, 1, 'Y');
          r(2, 0, 2, 1, 'G');
        });
        for (let i = 0; i <= 22; i++) {
          const u = i / 22,
            px = round(hx + (spoonX - hx) * u),
            py = round(hy + (spoonY - hy) * u);
          g.fillStyle = '#4b2528';
          g.fillRect(px - 4, py - 5, 8, 10);
          g.fillStyle = '#ffc575';
          g.fillRect(px - 3, py - 5, 6, 5);
        }
        stage(g, spoonX, spoonY, 3, ({ oval: o }) => {
          o(0, 0, 3, 2, 'c');
          o(0, -1, 2, 1, 'l');
        });
        stage(g, hx, hy, 3, ({ box: b }) => b(-3, -2, 6, 5, 'l'));
      } else {
        V.dish(g, n.basket || n.guest || 'soup', x - 20, y - 29 + lift, 2.15, t);
      }
    }
    if (id === 'glass') {
      stage(g, x - 41, y - 31 + lift, 2.5, ({ box: b, rect: r }) => {
        b(4, -7, 6, 8, 'B');
        b(5, -5, 4, 4, 'j');
        b(-8, -9, 14, 12, 'u');
        r(-7, -7, 3, 8, 'U');
        r(-7, 0, 12, 2, 'B');
        for (let i = 0; i < 10; i++) r(-17 + i, -12 + i, 3, 4, i % 2 ? 'u' : 'U');
        b(-20, -14, 6, 5, 'B');
      });
      for (let i = 0; i < 4; i++) {
        const a = (t * 2 + i * 0.25) % 1;
        g.fillStyle = '#cef8ff';
        g.fillRect(round(x - 87 - i * 2), round(y - 58 + 54 * a), 4, 6);
      }
    }
    if (id === 'attic' || id === 'home') {
      const paper = id === 'attic',
        scale = paper ? 2.45 : 2.15;
      stage(g, x + (x < 900 ? 20 : -20), y - 30 + lift, scale, ({ rect: r, box: b }) => {
        b(-10, -7, 21, 13, 'l', 'b');
        r(-9, -6, 18, 10, 'w');
        if (paper) {
          r(-8, -5, 16, 8, 'B');
          r(-5, 0, 4, 1, 'U');
          r(-2, -2, 3, 1, 'U');
          r(0, -4, 3, 1, 'U');
          for (const [u, v] of [
            [-6, 0],
            [-1, -2],
            [3, -4],
            [6, 1],
          ])
            r(u, v, 2, 2, 'Y');
        } else {
          for (let j = 0; j < 7; j++) {
            r(-9 + j, -6 + j, 3, 1, 'h');
            r(7 - j, -6 + j, 3, 1, 'h');
          }
          b(-2, -2, 5, 5, 'R');
        }
      });
    }
    if (id === 'cove') {
      g.save();
      g.imageSmoothingEnabled = false;
      g.drawImage(window.Echo.pic('shell'), x - 16, y - 35 + lift, 38, 38);
      g.restore();
    }
    if (id === 'tower') {
      stage(g, x - 25, y - 55 + lift, 3, ({ box: b, oval: o, rect: r }) => {
        b(-6, -3, 12, 6, 'n');
        for (const a of [-5, 5]) {
          o(a, 0, 5, 5, 'k');
          o(a, 0, 4, 4, 'o');
          o(a, 0, 3, 3, 'j');
          r(a - 2, -2, 2, 2, 'U');
        }
      });
    }
  }
  V.draw = (g, t, s) => {
    const { scene: id, neighborhood: n } = s;
    if (!n) return;
    const sun = s.phase === 'sun' && id !== 'sky';
    g.save();
    g.imageSmoothingEnabled = false;
    if (id === 'garden') {
      fishingBoats(g, id, t, sun, n.waved);
      garden(g, n, t, sun);
      if (n.guest) V.actor(g, n.guest, V.visitor.x, V.visitor.y, 3.7, t, { wave: t % 7 < 2 });
    }
    if (id === 'port') market(g, t, sun);
    if (id === 'cove') {
      fishingBoats(g, id, t, sun, n.waved);
      ferry(g, 759, 513, 3.25, t, sun);
      if (n.flags.includes('boats')) floats(g, t, sun);
    }
    if (id === 'tower' && n.flags.includes('boats')) {
      for (let j = 0; j < 4; j++) {
        const x = 543 - 39 * j,
          y = 453 + 12 * j + sin(t * 2 + j) * 3;
        glow(g, x, y, 15, '#ffbd47', 0.55 + 0.3 * sin(t * 3 - j));
        g.fillStyle = '#fff0b1';
        g.fillRect(x, y, 5, 5);
      }
    }
    ornament(g, id, n, t, sun);
    for (const { id: who, x, y, withYou } of V.here(s).sort((a, b) => a.y - b.y)) {
      const beat = t * 0.6 + seed(who),
        move = sin(beat);
      const tending = !withYou && id === 'garden';
      const strolling = Math.abs(move) < 0.57;
      const shift = round((tending ? 23 : 17) * Math.max(-1, Math.min(1, move / 0.57)));
      const size = y < 700 ? 3.45 : 4.22;
      V.actor(g, who, x + shift, y, size, t, {
        left: strolling && !tending ? cos(beat) < 0 : x > 895,
        walk: strolling,
        wave: withYou && t % 7 < 1.7,
      });
      if (!withYou && !strolling && (!tending || x < 800 === shift > 0)) chores(g, id, x + shift, y, t, s);
      if (withYou) {
        const a = y - 31 * size - 7 + sin(2 * t) * 3;
        sparkle(g, x + shift, a, 2.9, t);
      }
      if (!withYou && id === 'port' && n.basket) V.dish(g, n.basket, x + shift - 25, y - 28, 1.75, t);
    }
    g.restore();
  };
})();

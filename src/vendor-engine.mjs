// vendor/busy-clawd/hooks/pixels.ts
var PER_COLUMN = 16 / 3;
var PER_ROW = 12;
var WIDTH = 96;
var HELPER_WIDTH = 38;
var INSET = 2;
var MOST_HELPERS = 5;
var HEIGHT = 48;
var CLAY = "#d97757";
var HAND = "#bf5f3e";
var INK = "#1f1e1d";
var PAPER = "#f4f1ea";
var LINE = "#9aa8a0";
var GREEN = "#2f8560";
var MINT = "#8fd0b1";
var GOLD = "#f2bd4b";
var RED = "#c8323c";
var BLUE = "#6aabf1";
var PALE = "#c9d6ce";
var GRAY = "#7f958a";
var LEFT = 12;
var paint = {
  parts: [],
  origin: LEFT,
  drop: 0,
  isBlinking: false,
  into: 1,
  lean: 0,
  shrug: 0,
  raised: [0, 0],
  dip: 0,
  turned: 0,
  head: [0, 0],
  arms: [[0, 0], [0, 0]],
  isCoarse: false,
  isCoarsest: false,
  wider: 0
};
var isBack = () => Math.abs(paint.turned) > 12;
var clicked = {};
var half = (n) => Math.round(n * 2) / 2;
var lay = (x, y, width, h, color) => {
  const left = x + half(paint.origin);
  const from = y + half(paint.drop);
  const top = Math.max(0, from);
  const height = Math.min(HEIGHT, from + h) - top;
  if (width > 0 && height > 0)
    paint.parts.push([left, top, width, height, color]);
};
var fitted = (left, top, right, bottom) => {
  const { fit } = paint;
  if (fit === undefined)
    return { left, top, right, bottom };
  const [x, y] = fit;
  return { left: x + half(left / 2), top: y + half(top / 2), right: x + half(right / 2), bottom: y + half(bottom / 2) };
};
var put = (x, y, w, h, color) => {
  const { window, fit } = paint;
  if (window === undefined && fit === undefined)
    return lay(x, y, w, h, color);
  const { left, top, right, bottom } = fitted(x, y, x + w, y + h);
  if (window === undefined)
    return lay(left, top, right - left, bottom - top, color);
  const from = Math.max(left, window.left);
  const high = Math.max(top, window.top);
  lay(from, high, Math.min(right, window.right) - from, Math.min(bottom, window.bottom) - high, color);
};
var within = (x, y, x2, y2, draw) => {
  const { window: outer } = paint;
  const { left, top, right, bottom } = fitted(x, y, x2, y2);
  paint.window = outer === undefined ? { left, top, right, bottom } : { left: Math.max(left, outer.left), top: Math.max(top, outer.top), right: Math.min(right, outer.right), bottom: Math.min(bottom, outer.bottom) };
  if (paint.window.left < paint.window.right && paint.window.top < paint.window.bottom)
    draw();
  paint.window = outer;
};
var r = (x, y, w, h, color) => put(Math.round(x), Math.round(y), Math.round(w), Math.round(h), color);
var MOST_PARTS = 750;
var drawnBy = (draw) => {
  const { parts, origin, drop, window, fit } = paint;
  Object.assign(paint, { parts: [], origin: 0, drop: 0, window: undefined, fit: undefined });
  draw();
  const drawn = paint.parts;
  Object.assign(paint, { parts, origin, drop, window, fit });
  return drawn;
};
var widened = (q) => q < 8 ? q : q > 16 ? q + paint.wider : q + Math.round(paint.wider / 2);
var cutFor = (x, draw) => {
  if (paint.wider === 0)
    return draw();
  drawnBy(draw).forEach(([left, y, w, h, color]) => put(x + widened(left - x), y, widened(left + w - x) - widened(left - x), h, color));
};
var thin = () => paint.fit === undefined ? 0.5 : 1;
var edge = (x, y, w, h) => {
  if (paint.isCoarse)
    return;
  const by = thin();
  if (fitted(x, y, x, y).top + half(paint.drop) < HEIGHT)
    put(x - by, y - by, w + by * 2, h + by * 2, LINE);
};
var onMini = (x, y, draw) => {
  const { fit, turned } = paint;
  Object.assign(paint, { fit: [x, y], turned: 0 });
  draw();
  Object.assign(paint, { fit, turned });
};
var times = (n, fn) => {
  for (let i = 0;i < n; i++)
    fn(i);
};
var ease = (t, from, to) => {
  const p = Math.max(0, Math.min(1, (t - from) / (to - from)));
  return (1 - Math.cos(p * Math.PI)) / 2;
};
var pick = (list, i) => list[i % list.length] ?? list[0];
var stamp = (x, y, rows, inks) => rows.forEach((row, j) => {
  for (const run of row.matchAll(/([^.])\1*/g))
    put(x + run.index / 2, y + j / 2, run[0].length / 2, 0.5, inks[run[1] ?? ""] ?? INK);
});
var miniEyes = () => paint.isCoarse ? [3, 9] : [4, 11];
var dressed = {};
var body = (x, y, h = 16) => {
  const dip = Math.round(paint.dip);
  r(x + paint.lean, y + dip, 24, h - dip, CLAY);
  paint.head = [Math.round(x + paint.lean), Math.round(y + dip)];
  dressed.body?.(Math.round(x + paint.lean), Math.round(y + dip), Math.round(h - dip));
};
var stub = (x, y, isRight = false) => {
  const up = paint.shrug + paint.raised[isRight ? 1 : 0];
  r(x + paint.lean, y - up, 5, 4, CLAY);
  const at = [Math.round(x + paint.lean), Math.round(y - up)];
  paint.arms = isRight ? [paint.arms[0], at] : [at, paint.arms[1]];
  if (dressed.arm === undefined)
    return;
  const { length } = paint.parts;
  dressed.arm(at[0], at[1], isRight);
  dressed.sleeve = paint.parts.length - length;
};
var legs = (x, y) => [2, 6, 16, 20].forEach((q) => r(x + q, y - 1, 2, 5, CLAY));
var hand = (x, y) => r(x, y - paint.shrug, 4, 4, HAND);
var keys = (x, y, n, gap) => times(n, (i) => r(x + i * gap, y, gap > 3 ? 2 : 1, 1, GRAY));
var REACH = { open: [0, 2], shut: [1, 3], happy: [2, 4], peek: [1, 3], stir: [1, 3] };
var inView = (left, y, look, gap) => {
  const { view } = dressed;
  if (view === undefined)
    return [left, y, gap];
  const [x, top] = paint.head;
  const [before, after] = REACH[look];
  const [from, to] = [x + widened(view[0]) + before, x + widened(view[1]) - after];
  const wide = Math.min(gap, to - from);
  return [Math.max(from, Math.min(to - wide, left)), Math.max(top + (view[3] ?? 0), Math.min(y, top + view[2] - 4)), wide];
};
var eyes = (ahead, high, look, apart = 12) => {
  if (clicked.him?.(ahead, high, apart) === true)
    return;
  dressed.face?.(...inView(ahead, high, "open", apart));
  const [left, y, gap] = inView(ahead, high, look === "open" && paint.isBlinking ? "shut" : look, apart);
  [left, left + gap].forEach((x, i) => {
    if (look === "open" && !paint.isBlinking || look === "peek" && i === 1)
      return r(x, y, 2, 4, INK);
    if (look === "stir" && i === 1)
      return r(x, y + 2, 2, 2, INK);
    if (look !== "happy")
      return r(x - 1, y + 2, 4, 1, INK);
    r(x - 2, y + 2, 2, 2, INK);
    r(x, y, 2, 2, INK);
    r(x + 2, y + 2, 2, 2, INK);
  });
};

// vendor/busy-clawd/hooks/costumes.ts
var INKS = {
  r: RED,
  R: "#9c2430",
  a: "#f58a2c",
  A: "#d96a1c",
  o: GOLD,
  O: "#d9982b",
  Y: "#f9d74c",
  h: "#efd291",
  t: "#cfa468",
  T: "#8f5d3b",
  d: "#6b4430",
  g: GREEN,
  G: "#62b96c",
  m: MINT,
  q: "#2f9c9c",
  b: BLUE,
  u: "#3f70b8",
  n: "#3f4c6b",
  N: "#56658a",
  v: "#8763c4",
  V: "#6a48a3",
  c: "#ee8fb4",
  C: "#c9527f",
  k: "#4d5162",
  K: "#6d7286",
  i: INK,
  w: PAPER,
  W: PAPER,
  p: PALE,
  l: LINE,
  y: GRAY,
  L: "#c3dc35",
  e: "#e8505a",
  f: "#45b4e0",
  x: CLAY
};
var ink = (letter) => INKS[letter] ?? INK;
var inkOf = (letter, colors = {}) => Object.hasOwn(colors, letter) ? colors[letter] : Object.hasOwn(INKS, letter) ? INKS[letter] : undefined;
var picture = (...rows) => pictureIn(rows, ink);
var piecesIn = (rows) => {
  const pieces = [];
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/([^.])\1*/g)) {
      const [{ length: w }, letter = "i"] = run;
      const above = pieces.find((one) => one.x === run.index && one.w === w && one.letter === letter && one.y + one.h === y);
      if (above === undefined)
        pieces.push({ x: run.index, y, w, h: 1, letter });
      else
        above.h += 1;
    }
  });
  return pieces;
};
var pictureIn = (rows, ink) => {
  const pieces = piecesIn(rows);
  return (left, top) => {
    const x = Math.round(left);
    const y = Math.round(top);
    pieces.forEach((one) => one.letter === "w" && ink("w") === PAPER && edge(x + one.x, y + one.y, one.w, one.h));
    pieces.forEach((one) => put(x + one.x, y + one.y, one.w, one.h, ink(one.letter)));
  };
};
var small = (rows, color = ink) => {
  const draw = pictureIn(rows, color);
  return (x, y) => draw(x + Math.floor((10 - (rows[0]?.length ?? 0)) / 2), y + Math.floor((7 - rows.length) / 2));
};
var isRows = (back) => Array.isArray(back);
var hat = (name, left, low, rows, icon, { back, ...fit } = {}) => {
  const front = picture(...rows);
  const behind = back === undefined ? front : picture(...isRows(back) ? back : rows.map((row) => [...row].map((letter) => back[letter] ?? letter).join("")));
  return {
    name,
    icon: small(icon),
    ...fit,
    draw: (x, y, away) => within(x - 20, -100, x + 44, y + 1 + Math.round((low - 1) * Math.max(0, 1 - away * 3)), () => (isBack() ? behind : front)(x + left, y + low - rows.length + Math.round(rows.length * away)))
  };
};
var nightcapOn = (x, y) => {
  if (paint.isCoarse) {
    r(x + 2, y - 10, 12, 2, BLUE);
    r(x, y - 8, 18, 2, BLUE);
    r(x - 2, y - 6, 24, 4, BLUE);
    r(x - 4, y - 6, 4, 8, BLUE);
    r(x - 6, y + 2, 4, 4, PAPER);
    return r(x - 2, y - 2, 28, 6, PAPER);
  }
  r(x, y - 5, 22, 3, BLUE);
  r(x - 1, y - 8, 19, 3, BLUE);
  r(x + 1, y - 10, 12, 2, BLUE);
  r(x - 4, y - 6, 4, 7, BLUE);
  edge(x - 6, Math.round(y) + 1, 5, 5);
  r(x - 6, y + 1, 5, 5, PAPER);
  r(x - 1, y - 2, 26, 3, PAPER);
};
var NUMBERS = [
  ".ooo. ..oo. oooo. oooo. oo.oo ooooo .ooo. ooooo .ooo. .ooo.",
  "oo.oo .ooo. ...oo ...oo oo.oo oo... oo... ...oo oo.oo oo.oo",
  "oo.oo ..oo. ...oo ...oo oo.oo oo... oo... ...oo oo.oo oo.oo",
  "OO.OO ..OO. .OOO. .OOO. OOOOO OOOO. OOOO. ..OO. .OOO. .OOOO",
  "OO.OO ..OO. OO... ...OO ...OO ...OO OO.OO ..OO. OO.OO ...OO",
  "OO.OO ..OO. OO... ...OO ...OO ...OO OO.OO .OO.. OO.OO ...OO",
  ".OOO. .OOOO OOOOO OOOO. ...OO OOOO. .OOO. .OO.. .OOO. .OOO."
];
var SMALL_NUMBERS = [
  ".OO. .OO. OOO. OOO. O..O OOOO .OO. OOOO .OO. .OO.",
  "O..O ..O. ...O ...O O..O O... O... ...O O..O O..O",
  "O..O ..O. .OO. .OO. OOOO OOO. OOO. ..O. .OO. .OOO",
  "O..O ..O. O... ...O ...O ...O O..O .O.. O..O ...O",
  ".OO. .OOO OOOO OOO. ...O OOO. .OO. .O.. .OO. .OO."
];
var spell = (numbers, text) => {
  const wide = (numbers[0] ?? "").indexOf(" ");
  return numbers.map((row) => [...text].map((number) => row.slice(Number(number) * (wide + 1)).slice(0, wide)).join("."));
};
var yearFor = (now) => now.getFullYear() + (now.getMonth() === 11 ? 1 : 0);
var yearBand = (year) => [...[...spell(NUMBERS, String(year)), "..k.....k.....k.....k..", "..k.....k.....k.....k.."].map((row) => `${row}.`), "k".repeat(24)];
var smallYearBand = (year) => [...spell(SMALL_NUMBERS, String(year).slice(-2)).map((row) => `..${row}...`), ".kkkkkkkkkkkk."];
var YEAR = yearFor(new Date);
var COARSE_NUMBERS = [
  "ooo .o. oo. ooo o.o ooo o.. ooo ooo ooo",
  "o.o oo. ..o .oo o.o oo. ooo ..o ooo o.o",
  "o.o .o. .o. ..o ooo ..o o.o .o. o.o ooo",
  "ooo ooo ooo ooo ..o oo. ooo .o. ooo ..o"
];
var COARSE_YEAR = picture(...spell(COARSE_NUMBERS, String(YEAR).slice(-2)).flatMap((row) => Array(2).fill([...row].map((dot) => dot.repeat(2)).join(""))));
var coarseYear = (x, y) => {
  const top = 8 * Math.round((y - 4) / 8) - 8;
  r(x, top, 24, y - top, ink("k"));
  if (paint.isCoarsest)
    [4, 14].forEach((q) => r(x + q, top, 6, 4, GOLD));
  else
    COARSE_YEAR(x + 5, top);
};
var withCoarse = (one, coarse) => ({ ...one, draw: orCoarse(one.draw, coarse) });
var WHITISH = "#d8ded8";
var coarseHelmet = (x, y, color, brim) => {
  r(x + 6, y - 10, 12, 2, color);
  r(x + 2, y - 8, 20, 4, color);
  r(x, y - 4, 24, 4, paint.isCoarsest ? brim : color);
};
var orCoarse = (draw, coarse) => (...at) => (paint.isCoarse ? coarse : draw)(...at);
var HATS = {
  chef: hat("Chef’s hat", 4, 1, [
    "....wwwwwwww....",
    "..wwwwwwwwwwww..",
    ".wwwwwwwwwwwwww.",
    ".wwwwwwwwwwwwww.",
    ".wwwwwwwwwwwwww.",
    "..wwwwwwwwwwww..",
    "...wwlwwwwlww...",
    "...wwlwwwwlww...",
    "...pppppppppp...",
    "...pppppppppp..."
  ], [".wwwwwwww.", "wwwwwwwwww", "wwwwwwwwww", ".wwwwwwww.", "..wwwwww..", "..yyyyyy.."]),
  hard: hat("Hard hat", 2, 1, [
    ".......YYYYYY.......",
    "....YYYOYYYYOYYY....",
    "...YYYYOYYYYOYYYY...",
    "..YYYYYOYYYYOYYYYY..",
    "..YYYYYOYYYYOYYYYY..",
    "..YYYYYOYYYYOYYYYY..",
    "OOOOOOOOOOOOOOOOOOOO",
    "OOOOOOOOOOOOOOOOOOOO"
  ], ["...YYYY...", ".YYOYYOYY.", ".YYOYYOYY.", "YYYOYYOYYY", "OOOOOOOOOO"]),
  cowboy: hat("Cowboy hat", 1, 1, [
    "......TTT....TTT......",
    "......TTTTTTTTTT......",
    "......TTTTTTTTTT......",
    "......TTTTTTTTTT......",
    "TT....hhhhhhhhhh....TT",
    "TTT...TTTTTTTTTT...TTT",
    ".TTTTTTTTTTTTTTTTTTTT.",
    "...TTTTTTTTTTTTTTTT..."
  ], ["...TTTT...", "...TTTT...", "...hhhh...", "T..TTTT..T", "TTTTTTTTTT", ".TTTTTTTT."]),
  wizard: hat("Wizard’s hat", 2, 1, [
    "............vvvv....",
    "..........vvvv......",
    ".........vvvvv......",
    "........vvvvvvv.....",
    "........vvvvovv.....",
    ".......vvvvooovv....",
    ".......vvvvvovvv....",
    "......vvvvvvvvvvv...",
    "......ooooooooooo...",
    "vvvvvvvvvvvvvvvvvvvv",
    ".vvvvvvvvvvvvvvvvvv."
  ], ["......vv..", "....vvv...", "....vvvv..", "...vvovv..", "...vvvvvv.", "...oooooo.", "vvvvvvvvvv"]),
  space: hat("Space helmet", -3, 10, [
    ".......wwwwwwwwwwwwwwww.......",
    ".....wwwwwwwwwwwwwwwwwwww.....",
    "....wwwwwwwwwwwwwwwwwwwwww....",
    "...wwwwwwwwwwwwwwwwwwwwwwww...",
    "..wwwwwwwwwwwwwwwwwwwwwwwwww..",
    "..wwwyyyyyyyyyyyyyyyyyyyywww..",
    "..wwy....................yww..",
    "..wwy....................yww..",
    "rrwwy....................ywwrr",
    "rrwwy....................ywwrr",
    "rrwwy....................ywwrr",
    "rrwwy....................ywwrr",
    "..wwy....................yww..",
    "..wwy....................yww..",
    "..wwwyyyyyyyyyyyyyyyyyyyywww.."
  ], [".wwwwwwww.", "wwwwwwwwww", "wwyyyyyyww", "wyxxxxxxyw", "wyxxxxxxyw", "wwyyyyyyww"], {
    view: [2, 22, 9, 1],
    isSealed: true,
    back: [
      ".......wwwwwwwwwwwwwwww.......",
      ".....wwwwwwwwwwwwwwwwwwww.....",
      "....wwwwwwwwwwwwwwwwwwwwww....",
      "...wwwwwwwwwwwwwwwwwwwwwwww...",
      ...Array(4).fill("..wwwwwwwwwwwwwwwwwwwwwwwwww.."),
      ...Array(4).fill("rrwwwwwwwwwwwwwwwwwwwwwwwwwwrr"),
      ...Array(3).fill("..wwwwwwwwwwwwwwwwwwwwwwwwww..")
    ]
  }),
  crown: hat("Crown", 5, 1, ["oo....oo....oo", "oo...oooo...oo", "ooo.oooooo.ooo", "oooooooooooooo", "oorroobboorroo", "oorroobboorroo", "OOOOOOOOOOOOOO"], ["o...oo...o", "oo.oooo.oo", "oooooooooo", "orrobborro", "oooooooooo", "OOOOOOOOOO"]),
  graduate: hat("Graduation cap", 1, 1, [
    ".........KKKK.........",
    ".....KKKKKKKKKKKK.....",
    ".KKKKKKKKKooooooooooK.",
    ".....KKKKKKKKKKKK..o..",
    "......kkkkkkkkkk...o..",
    "......kkkkkkkkkk..ooo.",
    "......kkkkkkkkkk..ooo.",
    "......kkkkkkkkkk..ooo."
  ], ["....KK....", ".KKKKKKKK.", "KKKKooooKo", ".KKKKKKKKo", "..kkkkkk.o", "..kkkkkk.o"]),
  headband: hat("Headband", 0, 7, [
    "..............................",
    "rrrrrrrrrrrrrrrrrrrrrrrr......",
    "rrrrrrrrrrrrrrrrrrrrrrrrRRR...",
    "........................RRRRR.",
    ".........................rrrRR",
    "..........................rrr.",
    "...........................rr."
  ], ["rrrrrrr...", "rrrrrrrRR.", ".......RRR", "........rr", ".........r"], { view: [0, 24, Infinity, 3] }),
  antennae: hat("Antennae", 4, 1, [
    "ooo..........ooo",
    "ooo..........ooo",
    "ooo..........ooo",
    "..k..........k..",
    "..kk........kk..",
    "...k........k...",
    "...kk......kk...",
    ".kkkkkkkkkkkkkk."
  ], ["oo......oo", "oo......oo", ".k......k.", ".kk....kk.", "..k....k..", "..kkkkkk.."]),
  bow: hat("Big bow", 4, 1, [
    "rrr..........rrr",
    "rrrrr......rrrrr",
    "rrrrrrRRRRrrrrrr",
    "rRRrrrRRRRrrrRRr",
    "rrrrrrRRRRrrrrrr",
    "rrrrr......rrrrr",
    "rrr..rr..rr..rrr",
    "....rrr..rrr...."
  ], ["rr......rr", "rrrr..rrrr", "rrrrRRrrrr", "rrrrRRrrrr", "rrrr..rrrr", "rr.r..r.rr"]),
  top: hat("Top hat", 4, 1, [
    "...kkkkkkkkkk...",
    "...kkkkkkkkkk...",
    "...kkkkkkkkkk...",
    "...kkkkkkkkkk...",
    "...kkkkkkkkkk...",
    "...rrrrrrrrrr...",
    "...rrrrrrrrrr...",
    "kkkkkkkkkkkkkkkk",
    "kkkkkkkkkkkkkkkk"
  ], ["..kkkkkk..", "..kkkkkk..", "..kkkkkk..", "..rrrrrr..", "..kkkkkk..", "kkkkkkkkkk"]),
  bowler: hat("Bowler hat", 3, 1, [
    "......dddddd......",
    "....dddddddddd....",
    "...dddddddddddd...",
    "...dddddddddddd...",
    "...dddddddddddd...",
    "...TTTTTTTTTTTT...",
    "dd.dddddddddddd.dd",
    ".dddddddddddddddd."
  ], ["...dddd...", "..dddddd..", ".dddddddd.", ".TTTTTTTT.", "dddddddddd"]),
  straw: hat("Straw hat", -1, 1, [
    "........hhhhhhhhhh........",
    ".......hhhhhhhhhhhh.......",
    ".......hhhhhhhhhhhh.......",
    ".......rrrrrrrrrrrr.......",
    ".......rrrrrrrrrrrr.......",
    "hhhhhhhhhhhhhhhhhhhhhhhhhh",
    ".tttttttttttttttttttttttt."
  ], ["...hhhh...", "..hhhhhh..", "..rrrrrr..", "hhhhhhhhhh", ".tttttttt."]),
  frog: hat("Frog hood", -1, 10, [
    "..GGGGGG..........GGGGGG..",
    ".GGwwwwGG........GGwwwwGG.",
    ".GGwiiwGG........GGwiiwGG.",
    ".GGwiiwGG........GGwiiwGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGG.",
    "GGGGGGGGGGGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGGGGGGGGGGG",
    ...Array(9).fill("GG......................GG")
  ], ["GGGG..GGGG", "GWWG..GWWG", "GWiG..GiWG", "GGGGGGGGGG", "GGGGGGGGGG", "GG......GG"], {
    view: [1, 23, Infinity],
    back: ["..GGGGGG..........GGGGGG..", ...Array(3).fill(".GGGGGGGG........GGGGGGGG."), ".GGGGGGGGGGGGGGGGGGGGGGGG.", ...Array(11).fill("GGGGGGGGGGGGGGGGGGGGGGGGGG")]
  }),
  duck: hat("Rubber duck", 6, 1, [
    "...YYYY.......",
    "..YYYYYY......",
    "..YiYYYY......",
    "aaYYYYYY......",
    "aaYYYYYY....Y.",
    "...YYYYYYYYYY.",
    "..YYYYYYYYYYY.",
    "..YYYOOOYYYYY.",
    "..YYYYYYYYYY..",
    "...YYYYYYYY..."
  ], ["..YYY.....", ".YiYY.....", "aaYYY...Y.", "..YYYYYYY.", ".YYYOOYYY.", ".YYYYYYYY.", "..YYYYYY.."]),
  beret: hat("Beret", 2, 1, [
    "........RR..........",
    "....rrrrrrrrrr......",
    "..rrrrrrrrrrrrrr....",
    "rrrrrrrrrrrrrrrrrr..",
    "rrrrrrrrrrrrrrrrrrr.",
    ".rrrrrrrrrrrrrrrrrr.",
    "....RRRRRRRRRRRRR..."
  ], ["....RR....", "..rrrrrr..", "rrrrrrrrr.", "rrrrrrrrrr", ".rrrrrrrrr", "..RRRRRR.."]),
  pumpkin: hat("Pumpkin", 3, 1, [
    ".........gg.......",
    "........gg........",
    "....aaaaaaaaaa....",
    "..aaaaaaaaaaaaaa..",
    ".aaakkaaaaaakkaaa.",
    ".aakkkkaaaakkkkaa.",
    ".aaaaaaaaaaaaaaaa.",
    ".aakakkakkakkakaa.",
    "..aakkkkkkkkkkaa..",
    "...aaaaaaaaaaaa..."
  ], [".....gg...", "..aaaaaa..", ".akkaakka.", "aaaaaaaaaa", "aakkkkkkaa", ".aaaaaaaa."], { back: { k: "a" } }),
  antlers: hat("Reindeer antlers", 1, 1, [
    ".TT...TT......TT...TT.",
    ".TT...TT......TT...TT.",
    ".TT..TTT......TTT..TT.",
    ".TTTTTT........TTTTTT.",
    "..TTTT..........TTTT..",
    "....TT..........TT....",
    "....TTT........TTT....",
    "...rrrrrrrrrrrrrrrr..."
  ], ["T..T..T..T", "TT.T..T.TT", ".TTT..TTT.", "..TT..TT..", "..T....T..", ".rrrrrrrr."]),
  tree: hat("Christmas tree", 6, 1, [
    ".....oo.....",
    "....oooo....",
    ".....gg.....",
    "....gggg....",
    "...grrggg...",
    "...grrggg...",
    "....gggg....",
    "..gggggoog..",
    "..rrgggoogg.",
    ".grrggggggg.",
    "gggggggggggg"
  ], ["....oo....", "....gg....", "...grgg...", "....gg....", "..ggggog..", "...gggg...", ".grgggggg."]),
  beanie: hat("Beanie", 4, 1, [
    ".......ww.......",
    "......wwww......",
    "......wwww......",
    "...mmmmmmmmmm...",
    "..mmmmmmmmmmmm..",
    ".mmmmmmmmmmmmmm.",
    ".mmmmmmmmmmmmmm.",
    "gggggggggggggggg",
    "gggggggggggggggg"
  ], ["....ww....", "....ww....", "..mmmmmm..", ".mmmmmmmm.", ".mmmmmmmm.", ".gggggggg."]),
  cap: hat("Cap", 2, 1, [
    "........uu..........",
    ".....uuuuuuuu.......",
    "...uuuuuuuuuuuu.....",
    "..uuuuuuuuuWWWWu....",
    "..uuuuuuuuuWWWWu....",
    "..uuuuuuuuuuuuuu....",
    "..uuuuuurrrrrrrrrrr.",
    ".........rrrrrrrrrrr"
  ], ["...uuuu...", ".uuuuuu...", "uuuuuuuu..", "uuuuuuuu..", "uuuurrrrrr"], { back: { W: "u" } }),
  flower: hat("Flower", 13, 1, ["..cc.cc..", ".ccccccc.", ".ccooocc.", "..coooc..", ".ccooocc.", ".ccccccc.", "GGcc.ccGG", ".GGG.GGG."], ["..cc.cc..", ".ccccccc.", ".ccooocc.", "..coooc..", ".ccooocc.", ".ccccccc.", "GGcc.ccGG"]),
  sprout: hat("Sprout", 6, 1, [".GGG....GGG.", "GGGGG..GGGGG", ".GGGGggGGGG.", "...GGggGG...", ".....gg.....", ".....gg.....", ".....gg....."], [".GG....GG.", "GGGG..GGGG", ".GGGggGGG.", "....gg....", "....gg....", "....gg...."]),
  bulb: hat("Bright idea", 7, 1, ["...YYYY...", ".YYYYYYYY.", ".YwYYYYYY.", "YYwYYYYYYY", "YYYOYYOYYY", ".YYYOOYYY.", "..YYOOYY..", "...yyyy...", "...llll...", "...yyyy..."], ["..YYYY..", ".YWYYYY.", ".YWYYYY.", ".YYOOYY.", "..YYYY..", "...yy...", "...kk..."]),
  mushroom: hat("Mushroom", -2, 1, [
    "........rrrrrrrrrrrr........",
    ".....rrrrrwwwwrrrrrrrrr.....",
    "...rrrrrrwwwwwwrrrrwwrrrr...",
    "..rrwwrrrwwwwwwrrrwwwwrrrr..",
    ".rrwwwwrrrwwwwrrrrwwwwrrrrr.",
    ".rrwwwwrrrrrrrrrrrrwwrrwwrr.",
    "rrrrwwrrrrrrrrrrrrrrrrrwwrrr",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrr",
    ".hhhhhhhhhhhhhhhhhhhhhhhhhh."
  ], ["...rrrr...", ".rrWWrrrr.", "rrrWWrrWWr", "rWWrrrrWWr", "rrrrrrrrrr", ".hhhhhhhh."]),
  pirate: hat("Pirate hat", 1, 1, [
    ".......kkkkkkkk.......",
    "....kkkkkkkkkkkkkk....",
    "...kkkkkwwwwwwkkkkk...",
    "..kkkkkkwkwwkwkkkkkk..",
    ".kkkkkkkwwwwwwkkkkkkk.",
    "kkkkkkkkkwwwwkkkkkkkkk",
    "kkkkkkkkkkkkkkkkkkkkkk",
    "oooooooooooooooooooooo"
  ], ["...kkkk...", ".kkWWWWkk.", "kkkWiiWkkk", "kkkkWWkkkk", "kkkkkkkkkk", "oooooooooo"], { back: { w: "k" } }),
  viking: hat("Viking helmet", -1, 1, [
    "ww......................ww",
    "ww........yyooyy........ww",
    "www.....yyyyooyyyy.....www",
    "wwww...yyyyyooyyyyy...wwww",
    ".wwwwwyyyyyyooyyyyyywwwww.",
    "..wwwwyyyyyyooyyyyyywwww..",
    "......yyyyyyooyyyyyy......",
    ".....oooooooooooooooo.....",
    ".....oooooooooooooooo....."
  ], ["w........w", "w..yooy..w", "wwyyooyyww", ".wyyooyyw.", "..yyooyy..", ".oooooooo."]),
  party: hat("Party hat", 7, 1, ["....bb....", "....bb....", "....cc....", "...cccc...", "...oooo...", "..cccccc..", "..cccccc..", ".oooooooo.", ".cccccccc.", "cccccccccc"], ["....bb....", "....cc....", "...cccc...", "...oooo...", "..cccccc..", "..oooooo..", ".cccccccc."]),
  propeller: hat("Propeller cap", 4, 1, [
    "rrrrrrr..rrrrrrr",
    "rrrrrrrkkrrrrrrr",
    ".......kk.......",
    "....bbooooGG....",
    "...bbbooooGGG...",
    "..bbbbooooGGGG..",
    "..bbbbooooGGGG..",
    ".rrrrrrrrrrrrrr."
  ], ["rrrr..rrrr", "....kk....", "...booG...", "..bbooGG..", ".bbbooGGG.", ".rrrrrrrr."]),
  headphones: hat("Headphones", -3, 8, [
    "......kkkkkkkkkkkkkkkkkk......",
    "....kkkkkkkkkkkkkkkkkkkkkk....",
    "...kkk..................kkk...",
    "..kk......................kk..",
    "..kk......................kk..",
    "..kk......................kk..",
    "rrrr......................rrrr",
    "rrrr......................rrrr",
    "rrrr......................rrrr",
    "rrrr......................rrrr",
    "rrrr......................rrrr",
    "rrrr......................rrrr"
  ], ["..kkkkkk..", ".kk....kk.", ".k......k.", "rr......rr", "rr......rr", "rr......rr"], { view: [1, 23, Infinity] }),
  halo: hat("Halo", 4, -2, ["...oooooooooo...", ".ooo........ooo.", ".ooo........ooo.", "...oooooooooo..."], [".oooooooo.", "oo......oo", "oo......oo", ".oooooooo."]),
  bunny: hat("Bunny ears", 3, 1, [
    "..www.............",
    ".wwwww............",
    ".wcccw....wwwwww..",
    ".wcccw...wwwwwwww.",
    ".wcccw...wcccwwww.",
    ".wcccw...wcccw.ww.",
    ".wcccw...wcccw....",
    ".wcccw...wcccw....",
    ".wcccw...wcccw....",
    ".wwwww...wwwww...."
  ], [".www..www.", ".wcw..wcw.", ".wcw..wcw.", ".wcw..wcw.", ".wcw..wcw.", ".www..www."], { back: { c: "w" } }),
  cat: hat("Cat ears", 1, 1, [
    "...k..............k...",
    "..kkk............kkk..",
    "..kck............kck..",
    ".kkckk..........kkckk.",
    ".kccck..........kccck.",
    "kkccckk........kkccckk",
    "kkkkkkkkkkkkkkkkkkkkkk"
  ], [".k......k.", "kkk....kkk", "kck....kck", "kck....kck", "kkkkkkkkkk"], { back: { c: "k" } }),
  egg: hat("Fried egg", 1, 3, [
    ".......oooooo.........",
    "......oowooooo........",
    "....wwoooooooowww.....",
    "..wwwwwwwwwwwwwwwwww..",
    "wwwwwwwwwwwwwwwwwwwwww",
    ".wwwwwwwwwwwwwwwwwwww.",
    ".www..wwww.....www....",
    ".......ww............."
  ], ["....oo....", "...oooo...", ".wwoooowww", "wwwwwwwwww", ".wwwwwwww.", "..ww..ww.."], { view: [0, 24, Infinity, 3] }),
  books: hat("Stack of books", 3, 1, [
    "....rrrrrrrrrrrr..",
    "....rwwwwwwwwwww..",
    "....rrrrrrrrrrrr..",
    ".uuuuuuuuuuuuuu...",
    ".wwwwwwwwwwwwwu...",
    ".uuuuuuuuuuuuuu...",
    "gggggggggggggggggg",
    "gwwwwwwwwwwwwwwwww",
    "gggggggggggggggggg"
  ], ["..rrrrrrr.", "..rwwwwww.", ".uuuuuuuu.", ".wwwwwwwu.", "gggggggggg", "gwwwwwwwww", "gggggggggg"]),
  cone: hat("Traffic cone", 4, 1, [
    ".......aa.......",
    "......aaaa......",
    "......aaaa......",
    "......wwww......",
    ".....wwwwww.....",
    ".....aaaaaa.....",
    "....aaaaaaaa....",
    "....wwwwwwww....",
    "...aaaaaaaaaa...",
    "..aaaaaaaaaaaa..",
    "AAAAAAAAAAAAAAAA"
  ], ["....aa....", "....ww....", "...wwww...", "...aaaa...", "..wwwwww..", "..aaaaaa..", ".AAAAAAAA."]),
  umbrella: hat("Umbrella hat", -2, 1, [
    "..........rwwrrwwr..........",
    ".......rrrwwwrrwwwrrr.......",
    ".....rrrrwwwwrrwwwwrrrr.....",
    "...rrrrrwwwwrrrrwwwwrrrrr...",
    "..rrrrrrwwwwrrrrwwwwrrrrrr..",
    "..rr..rr.ww.rrrr.ww.rr..rr..",
    ".............KK.............",
    ".............KK.............",
    "..........KKKKKKKK.........."
  ], ["...rwwr...", ".rrwwwwrr.", "rrwwrrwwrr", "rrwwrrwwrr", "....KK....", "....KK...."]),
  sailor: hat("Sailor’s cap", 4, 1, [
    ".......rr.......",
    "......rrrr......",
    ".wwwwwwwwwwwwww.",
    "wwwwwwwwwwwwwwww",
    "wwwwwwwwwwwwwwww",
    ".nnnnnnnnnnnnnn.",
    ".nnnnnnnnnnnnnn."
  ], ["....rr....", "....rr....", ".wwwwwwww.", "wwwwwwwwww", "wwwwwwwwww", ".nnnnnnnn."]),
  headscarf: hat("Headscarf", 0, 2, [
    "....rrrrrrrrrrrrrrrr.........",
    "..rrrrrrrrrrrrrrrrrrrr.......",
    ".rrrwwrrrrwwrrrrwwrrrrr..RRR.",
    ".rrrwwrrrrwwrrrrwwrrrrr.RRRR.",
    "rrrrrrrrrrrrrrrrrrrrrrrrRR...",
    "rrrrrrrrrrrrrrrrrrrrrrrrRRRR.",
    ".........................RRRR"
  ], ["..rrrrr...", ".rrrrrrr..", "rrWrrWrrRR", "rrrrrrrrR.", "rrrrrrrrRR"]),
  nurse: hat("Nurse’s cap", 4, 1, [
    "..wwwwwwwwwwww..",
    ".wwwwwwwwwwwwww.",
    ".wwwwrrwwrrwwww.",
    ".wwwwrrrrrrwwww.",
    ".wwwwwrrrrwwwww.",
    ".wwwwwwrrwwwwww.",
    "..wwwwwwwwwwww.."
  ], [".wwwwwwww.", "wwwrwwrwww", "wwwrrrrwww", "wwwwrrwwww", ".wwwwwwww."], { back: { r: "w" } }),
  mirror: hat("Doctor’s mirror", 0, 4, [
    "........pppppppp........",
    ".......pppppppppp.......",
    ".......pppyyyyppp.......",
    ".......pppyWWyppp.......",
    "kkkkkkkpppyWWypppkkkkkkk",
    "kkkkkkkpppyyyypppkkkkkkk",
    ".......pppppppppp......."
  ], ["...wwww...", "..wwwwww..", "..wwyyww..", "kkwwyywwkk", "..wwwwww..", "...wwww..."], { view: [0, 24, Infinity, 4], back: [...Array(4).fill(".".repeat(24)), ...Array(2).fill("k".repeat(24)), ".".repeat(24)] }),
  jester: hat("Jester’s hat", -3, 3, [
    "......vvvvvv....LLLLLL......",
    "....vvvvvvvvv..LLLLLLLLL....",
    "..vvvvvvvvvvv..LLLLLLLLLLL..",
    ".vvvv..vvvvvvvLLLLLLL..LLLL.",
    ".vvv...vvvvvvvLLLLLLL...LLL.",
    ".vvv...oooooooooooooo...LLL.",
    "oooo....................oooo",
    "oooo....................oooo"
  ].map((row) => `.${row}.`), ["..vvvLLL..", ".vvvvLLLL.", "vv.vvLL.LL", "v..vvLL..L", "o..oooo..o"], { view: [2, 22, Infinity] }),
  elf: hat("Elf’s hat", 4, 1, [
    "...........oo...",
    "........GG.oo...",
    "......GGGGGG....",
    ".....GGGGGGG....",
    "....GGGGGGGG....",
    "...GGGGGGGGGG...",
    "..GGGGGGGGGGGG..",
    ".rrrrrrrrrrrrrr.",
    ".rrrrrrrrrrrrrr."
  ], ["......oo", "...GG.oo", "..GGGG..", "..GGGGG.", ".GGGGGG.", "rrrrrrrr"]),
  sheep: hat("Sheep’s wool", -3, 4, [
    ".......wwwwww....wwwwww.......",
    ".....wwwwwwwwwwwwwwwwwwww.....",
    "....wwwwwwwwwwwwwwwwwwwwww....",
    "...wwwwwwwwwwwwwwwwwwwwwwww...",
    "...wwwwwwwwwwwwwwwwwwwwwwww...",
    "kkkkwwwwwwwwwwwwwwwwwwwwwwkkkk",
    "kkkk.wwww..wwwwwwww..wwww.kkkk",
    ".kk........................kk."
  ], ["..ww..ww..", ".wwwwwwww.", ".wwwwwwww.", "kwwwwwwwwk", "k.xixxix.k", "..xixxix.."], { view: [0, 24, Infinity, 4] }),
  cow: hat("Cow’s horns", -3, 5, [
    "....hh..................hh....",
    "....hhh................hhh....",
    ".....hhh..............hhh.....",
    "......hhhhkkkkkkkkkkhhhh......",
    ".......kkkkkkkkkkkkkkkk.......",
    "kkkk....kkkkkkkkkkkkkk....kkkk",
    "kkkkk....................kkkkk",
    ".kkk......................kkk."
  ], ["h........h", "hh......hh", ".hhkkkkhh.", "k..kkkk..k", "kk.xxxx.kk"], { view: [2, 22, Infinity, 3] }),
  pig: hat("Pig’s ears", 0, 2, [
    ".cccc..............cccc.",
    "cccccc............cccccc",
    "cCCCccc..........cccCCCc",
    "ccCCcccc........ccccCCcc",
    ".cCCccccccccccccccccCCc.",
    ".ccccc............ccccc."
  ], ["cc......cc", "ccc....ccc", "cCcccccCcc", ".cxxxxxxc."], { back: { C: "c" } }),
  hen: hat("Hen’s comb", 6, 1, [
    ".....rr.....",
    ".rr.rrrr.rr.",
    "rrrrrrrrrrrr",
    "rrrrrrrrrrrr",
    "rrrrrrrrrrrr",
    ".rrrrrrrrrr."
  ], ["...rr...", "r.rrrr.r", "rrrrrrrr", "rrrrrrrr", ".rrrrrr."]),
  shell: hat("Eggshell", 2, 3, [
    "......wwwwwwww......",
    "....wwwwwwwwwwww....",
    "..wwwwwwwwwwwwwwww..",
    ".wwwwwwwwwwwwwwwwww.",
    "wwwwwwwwwwwwwwwwwwww",
    "wwwwwwwwwwwwwwwwwwww",
    "wwwwwwwwwwwwwwwwwwww",
    "www..wwww..wwww..www",
    ".w....ww....ww....w."
  ], ["...wwww...", ".wwwwwwww.", "wwwwwwwwww", "wwwwwwwwww", "w.ww..ww.w"], { view: [0, 24, Infinity, 4] }),
  ball: hat("Football", 6, 1, [
    "...wwwwww...",
    "..wwwkkwww..",
    ".wwwkkkkwww.",
    "wwwwkkkkwwww",
    "wkwwwkkwwwkw",
    "wkkwwwwwwkkw",
    "wkkwwwwwwkkw",
    ".wwwwkkwwww.",
    "..wwkkkkww..",
    "...wkkkkw..."
  ], ["..wwww..", ".wwkkww.", "wwwkkwww", "kwwwwwwk", ".wwkkww.", "..wkkw.."]),
  clapper: hat("Clapperboard", 3, 1, [
    "............WWkkWW",
    ".......kkWWkkWWk..",
    "..kWWkkWWkkWWk....",
    ".kkWWkkWWk........",
    ".WWkkWWkkWWkkWWkk.",
    ".kkkkkkkkkkkkkkkk.",
    ".kkWWWWWWkkWWWWkk.",
    ".kkkkkkkkkkkkkkkk.",
    ".kkWWWWkkkkWWWWkk.",
    ".kkkkkkkkkkkkkkkk."
  ], ["......kWWk", "..kWWkkWW.", "kWWkkW....", "kkWWkkWWkk", "kkkkkkkkkk", "kWWWWkWWWk", "kkkkkkkkkk"]),
  year: withCoarse(hat("New Year headband", 0, 1, yearBand(YEAR), smallYearBand(YEAR).map((row) => row.slice(2, 11)), { back: yearBand(YEAR).map((row) => [...row].reverse().join("")) }), coarseYear),
  clock: hat("Alarm clock", 6, 1, [
    ".rr......rr.",
    "rr.oooooo.rr",
    "..oWWWkWWo..",
    ".oWWkWkWWWo.",
    ".oWWWkkWWWo.",
    ".oWWWWkWWWo.",
    ".oWWWWWWWWo.",
    "..oWWWWWWo..",
    "...oooooo...",
    "..o......o.."
  ], ["rr......rr", "r.oooooo.r", ".oWkWkWWo.", ".oWWkkWWo.", ".oWWWWWWo.", "..oooooo..", ".o......o."], { back: { W: "o", k: "o" } }),
  nightcap: { name: "Nightcap", icon: small(["..bbbbb...", ".bbbbbbbb.", "bbbbbbbbb.", "bWWWWWWWWW", "WW........", "WW........"]), draw: nightcapOn },
  curlers: hat("Hair curlers", 1, 1, [
    ".......cccccccc.......",
    ".......CcCcCcCc.......",
    ".......cccccccc.......",
    ".cccccc.cccccc.cccccc.",
    "cCcCcCc.CcCcCc.CcCcCcc",
    "cCcCcCc.CcCcCc.CcCcCcc",
    ".cccccc.cccccc.cccccc."
  ], ["..cccccc..", "..CcCcCc..", "..cccccc..", "cccc..cccc", "CcCc..CcCc", "cccc..cccc"]),
  sleepMask: hat("Sleep mask", 0, 3, [
    "...vvvvvvv....vvvvvvv...",
    "..vvvvvvvvvvvvvvvvvvvv..",
    "VVvvWvvvWvvvvvvWvvvWvvVV",
    "VVvvvWWWvvvvvvvvWWWvvvVV",
    "..vvvvvvvvvvvvvvvvvvvv..",
    "...vvvvvvv....vvvvvvv..."
  ], [".vvv..vvv.", "vvvvvvvvvv", "vWvWvvWvWv", "vvWvvvvWvv", ".vvv..vvv."], { view: [0, 24, Infinity, 4] }),
  helmet: withCoarse(hat("Builder’s helmet", -1, 1, [
    "...........YYYY...........",
    ".......YYYOYYYYOYYY.......",
    ".....YYYYYOYYYYOYYYYY.....",
    "....YYYYYYOYYYYOYYYYYY....",
    "....YYYYYYOYYYYOYYYYYY....",
    "....YYYYYYOYYYYOYYYYYY....",
    "....YYYYYYYYYYYYYYYYYY....",
    "..YYYYYYYYYYYYYYYYYYYYYY..",
    "..OOOOOOOOOOOOOOOOOOOOOO.."
  ], ["....YY....", "..YOYYOY..", ".YYOYYOYY.", ".YYOYYOYY.", "YYYYYYYYYY", "OOOOOOOOOO"]), (x, y) => coarseHelmet(x, y, ink("Y"), ink("O"))),
  foreman: withCoarse(hat("Foreman’s helmet", -1, 1, [
    "...........wwww...........",
    ".......wwwlwwwwlwww.......",
    ".....wwwwwlwwwwlwwwww.....",
    "....wwwwwwlwwwwlwwwwww....",
    "....wwwwwwlwwwwlwwwwww....",
    "....wwwwwwlwwwwlwwwwww....",
    "....wwwwwwwwwwwwwwwwww....",
    "..wwwwwwwwwwwwwwwwwwwwww..",
    "..yyyyyyyyyyyyyyyyyyyyyy.."
  ], ["....ww....", "..wlwwlw..", ".wwlwwlww.", ".wwlwwlww.", "wwwwwwwwww", "yyyyyyyyyy"]), (x, y) => coarseHelmet(x, y, WHITISH, GRAY)),
  welder: withCoarse(hat("Welding mask", 0, 12, [
    ".........YYYYYY.........",
    ".....YYYYYYYYYYYYYY.....",
    "...YYYYYYYYYYYYYYYYYY...",
    "...YYYYYYYYYYYYYYYYYY...",
    "..YYYYYYYYYYYYYYYYYYYY..",
    ".OOOOOOOOOOOOOOOOOOOOOO.",
    ...Array(2).fill("kkkkkkkkkkkkkkkkkkkkkkkk"),
    ...Array(7).fill("kkGGGGGGGGGGGGGGGGGGGGkk"),
    "kkkkkkkkkkkkkkkkkkkkkkkk",
    ".kkkkkkkkkkkkkkkkkkkkkk.",
    "...kkkkkkkkkkkkkkkkkk..."
  ], ["..YYYYYY..", ".YYYYYYYY.", "OOOOOOOOOO", "kkkkkkkkkk", "kGGGGGGGGk", "kGGGGGGGGk", ".kkkkkkkk."], {
    view: [2, 22, 9, 2],
    isSealed: true,
    back: [
      ".........YYYYYY.........",
      ".....YYYYYYYYYYYYYY.....",
      "...YYYYYYYYYYYYYYYYYY...",
      "...YYYYYYYYYYYYYYYYYY...",
      "..YYYYYYYYYYYYYYYYYYYY..",
      ".OOOOOOOOOOOOOOOOOOOOOO.",
      ...Array(4).fill(".".repeat(24)),
      ...Array(2).fill("k".repeat(24)),
      ...Array(6).fill(".".repeat(24))
    ]
  }), (x, y) => {
    coarseHelmet(x, y, ink("Y"), ink("O"));
    if (isBack())
      return;
    r(x, y, 24, 12, ink("k"));
    r(x + 2, y + 2, 20, 8, ink("G"));
  })
};
var COLLAR = 10;
var clothes = (name, icon, letter, front, arm) => ({
  name,
  icon: small(icon),
  ...arm && { arm },
  body: (x, y, h) => within(x, y + COLLAR, x + 24, y + h, () => {
    if (letter === "w")
      r(x, y + COLLAR, 24, 20, LINE);
    if (letter === "w")
      put(x + thin(), y + COLLAR, 24 - 2 * thin(), h - COLLAR - thin(), PAPER);
    else if (letter !== "")
      r(x, y + COLLAR, 24, 20, ink(letter));
    front(x + paint.turned, y + COLLAR, y + h);
  })
});
var allRound = (at, spots, draw) => [-24, 0, 24].forEach((by) => spots.forEach(([x, down], i) => draw(at + by + x, down, i)));
var sleeve = (letter, cuff = letter, color = ink(letter)) => (x, y, isRight) => {
  const from = isRight ? x : x + 2;
  if (letter === "w")
    r(from, y, 3, 4, LINE);
  put(from, letter === "w" ? y + thin() : y, 3, letter === "w" ? 4 - 2 * thin() : 4, color);
  if (cuff !== letter)
    r(x + 2, y, 1, 4, ink(cuff));
};
var vee = (at, top, wide, rows, letter, lapel = "") => times(rows, (i) => {
  const [x, w] = [at + 12 - wide / 2 + i, wide - i * 2];
  if (lapel !== "")
    r(x - 2, top + i, w + 4, 1, ink(lapel));
  if (w > 0)
    r(x, top + i, w, 1, ink(letter));
});
var flare = (x, y, h, color, trim = color) => within(x - 3, y + COLLAR + 2, x + 27, y + h + 2, () => times(3, (i) => {
  [x - 1 - i, x + 22 + i].forEach((left) => {
    r(left, y + 12 + i * 2, 3, 20, color);
    r(left, y + h + 1, 3, 1, trim);
  });
}));
var BOW = picture("rrr..rrr", "rrrRRrrr", "rrr..rrr");
var STRINGS = picture("WW.WW", ".WWW.", "WW.WW");
var TEN = picture("W.WWW", "W.W.W", "W.W.W", "W.WWW");
var STAR = picture("..o..", "ooooo", ".ooo.", ".o.o.");
var MOON = picture(".YY", "YY.", "YY.", ".YY");
var EARS = picture(".TTTT..............TTTT.", "TThhTT............TThhTT", "TThhTT............TThhTT", "TTTTTT............TTTTTT");
var SPIKES = picture("..o......oo......o..", ".ooo....oooo....ooo.", "ooooo..oooooo..ooooo");
var checked = (...rows) => picture(...rows, ...Array(12).fill("u".repeat(24)));
var CHECKED = checked("aarruuu..........uuurraa", "aarruuurra....arruuurraa", "rraauouuuuuuuuuuuuouaarr", "rraauuuubbbbbbbbuuuuaarr", "uuuuuuuubbbbbbbbuuuuuuuu");
var CHECKED_BACK = checked("aarruuurraarraarruuurraa", "aarruuurraarraarruuurraa", "rraauuuuuuuuuuuuuuuuaarr", "rraauuuuuuuuuuuuuuuuaarr");
var APRON_STRINGS = picture("........dd....dd........", "dddddddddddddddddddddddd", "........ddd..ddd........");
var around = (x, y, h, out, draw) => within(x - out, y + COLLAR, x + 24 + out, y + h + 1, () => draw(y + h));
var GHOST = picture(".......wwwwwwwwwwwwww.......", "....wwwwwwwwwwwwwwwwwwww....", "..wwwwwwwwwwwwwwwwwwwwwwww..", ".wwwwwwwwwwwwwwwwwwwwwwwwww.", ...Array(6).fill(".wwwwwwwwwwwwwwwwwwwwwwwwww."));
var HOOD = [3, 21, 9, 3];
var hooded = (x, y, h, letter, belly) => {
  r(x + 3, y - 1, 18, 1, ink(letter));
  r(x, y, 24, isBack() ? h : 3, ink(letter));
  const aside = paint.fit === undefined ? 0 : 1;
  r(x, y + 3, 3 + aside, h - 3, ink(letter));
  r(x + 21 + aside, y + 3, 3 - aside, h - 3, ink(letter));
  r(x, y + COLLAR - 1, 24, h - COLLAR + 1, ink(letter));
  within(x, y, x + 24, y + h, () => {
    r(x + 6 + paint.turned, y + COLLAR + 1, 12, 20, ink(belly));
    r(x + 4 + paint.turned, y + COLLAR + 2, 16, 20, ink(belly));
  });
};
var SUITS = {
  business: { name: "Business suit", jacket: "#434755", lapel: "#646a7c", tie: RED },
  navySuit: { name: "Navy suit", jacket: "#36476f", lapel: "#546894", tie: "#d9a943" },
  greySuit: { name: "Grey suit", jacket: "#6c717d", lapel: "#9196a1", tie: "#2f5597" },
  brownSuit: { name: "Brown suit", jacket: "#6a4b38", lapel: "#8d6950", tie: "#2f8560" },
  greenSuit: { name: "Green suit", jacket: "#33594a", lapel: "#537d6b", tie: "#9c2430" },
  burgundySuit: { name: "Burgundy suit", jacket: "#653442", lapel: "#87515f", tie: "#8fa3c4" }
};
var inksOf = ({ jacket, lapel, tie }, isTied = false) => {
  const inks = { j: jacket, l: lapel, t: isTied ? PAPER : tie, W: PAPER };
  return (letter) => inks[letter] ?? jacket;
};
var SUIT = [
  "jjjjjllWWWttttWWWlljjjjj",
  "jjjjlllWWWWttWWWWllljjjj",
  "jjjjllllWWWttWWWlllljjjj",
  "jjjjjjlllWttttWllljjjjjj",
  "jjjjjjjllWttttWlljjjjjjj",
  "jjjjjjjjllttttlljjjjjjjj",
  "jjjjjjjjjllttlljjjjjjjjj",
  "jjjjjjjjjjlllljjjjjjjjjj",
  "jjjjjjjjjjjlljjjjjjjjjjj"
];
var coarseShirt = (x, top, tie) => {
  const from = Math.max(top + (paint.isCoarsest ? 4 : 2), 8 * Math.ceil((top + paint.drop) / 8) - paint.drop);
  r(x, top, 8, 20, PAPER);
  r(x, from, 8, 20, dressed.isTied === true ? PAPER : tie);
};
var suitOf = (suit) => {
  const [tied, open] = [pictureIn(SUIT, inksOf(suit)), pictureIn(SUIT, inksOf(suit, true))];
  const [cuffed, plain] = [sleeve("j", "p", suit.jacket), sleeve("j", "j", suit.jacket)];
  return {
    name: suit.name,
    icon: small(["jlWWttWWlj", "jllWttWllj", "jjlWttWljj", "jjllttlljj", "jjjlttljjj", "jjjjlljjjj", "jjjjjjjjjj"], inksOf(suit)),
    arm: (x, y, isRight) => (paint.isCoarse ? plain : cuffed)?.(x, y, isRight),
    body: (x, y, h) => within(x, y + COLLAR, x + 24, y + h, () => {
      r(x, y + COLLAR, 24, 20, suit.jacket);
      const at = x + paint.turned;
      if (paint.isCoarse)
        return coarseShirt(at + 8, y + COLLAR, suit.tie);
      if (paint.turned !== 0)
        [at - 24, at + 24].forEach((behind) => {
          r(behind + 7, y + COLLAR, 10, 1, suit.lapel);
          put(behind + 11.5, y + COLLAR + 3, 1, 20, suit.lapel);
        });
      (dressed.isTied === true ? open : tied)(at, y + COLLAR);
    })
  };
};
var CLOTHES = {
  ...Object.fromEntries(Object.entries(SUITS).map(([id, suit]) => [id, suitOf(suit)])),
  chef: clothes("Chef’s jacket", ["wwwppppwww", "wwwwwwwwww", "wwwkwwkwww", "wwwwwwwwww", "wwwkwwkwww", "wwwwwwwwww"], "w", (at, top) => {
    r(at + 6, top, 12, 1, PALE);
    times(4, (i) => {
      r(at + 8, top + 2 + i * 2, 1, 1, ink("k"));
      r(at + 15, top + 2 + i * 2, 1, 1, ink("k"));
    });
    put(at + 17.5, top + 1, 0.5, 16, LINE);
  }, sleeve("w")),
  hivis: clothes("Hi-vis vest", ["LyLxxxxLyL", "LyLLkkLLyL", "yyyyyyyyyy", "yyyyyyyyyy", "LyLLkkLLyL", "LyLLkkLLyL"], "", (at, top) => {
    r(at - 24, top, 72, 20, ink("L"));
    [4, 18].forEach((x) => r(at + x, top, 2, 20, GRAY));
    r(at - 24, top + 3, 72, 2, GRAY);
    r(at + 8, top, 8, 1, CLAY);
    r(at + 11.5, top + 1, 1, 20, ink("k"));
  }),
  sheriff: clothes("Sheriff", ["TTTxxxxTTT", "TTThhhhToT", "TTThhhhooo", "TTThhhhToT", "TTThhhhTTT", "TTThhhhTTT"], "T", (at, top) => {
    r(at + 8, top, 8, 20, ink("h"));
    r(at + 10, top, 4, 1, CLAY);
    r(at + 7, top, 1, 20, ink("d"));
    r(at + 16, top, 1, 20, ink("d"));
    STAR(at + 18, top + 1);
  }, sleeve("h")),
  wizard: clothes("Wizard’s robe", ["vvoxxxxovv", "vvvoxxovvv", "vYvvoovvvv", "vvvvoovvYv", "vvYvoovvvv", "vvvvoovvvv"], "v", (at, top) => {
    vee(at, top, 8, 3, "x", "o");
    r(at + 11, top + 4, 2, 14, GOLD);
    allRound(at, [[3, 2], [19, 3], [6, 5]], (x, down) => r(x, top + down, 1, 1, ink("Y")));
  }, sleeve("v", "o")),
  space: clothes("Space suit", ["yyyyyyyyyy", "wwwwwwwwww", "wyyyyyyyyw", "wyryoybbyw", "wyyyyyyyyw", "wwwwwwwwww"], "w", (at, top) => {
    r(at - 24, top, 72, 1, GRAY);
    r(at + 6, top + 2, 12, 4, GRAY);
    r(at + 7, top + 3, 2, 2, RED);
    r(at + 10, top + 3, 2, 2, GOLD);
    r(at + 13, top + 3, 4, 2, BLUE);
  }, sleeve("w", "b")),
  robe: {
    name: "Royal robe",
    icon: small([".wkwwwwkw.", ".wwkwwkww.", ".rrroorrr.", "rrrroorrrr", "rrrroorrrr", "wwwwwwwwww"]),
    arm: sleeve("r", "w"),
    body: (x, y, h) => {
      const at = x + paint.turned;
      flare(x, y, h, RED, PAPER);
      within(x, y + COLLAR, x + 24, y + h, () => {
        r(x, y + 10, 24, 20, RED);
        r(at + 11, y + 12, 2, 20, GOLD);
      });
      r(x, y + 10, 24, 2, PAPER);
      [2, 7, 16, 21].forEach((spot, i) => within(x, y, x + 24, y + 30, () => r(at + spot, y + 10 + i % 2, 1, 1, ink("k"))));
    }
  },
  gown: clothes("Graduation gown", ["kkokxxkokk", "kkookkookk", "kkookkookk", "kkookkookk", "kkookkookk", "kkkkkkkkkk"], "k", (at, top) => {
    vee(at, top, 6, 3, "x");
    times(6, (i) => {
      r(at + 5 + Math.min(i, 3), top + i, 3, 1, GOLD);
      r(at + 16 - Math.min(i, 3), top + i, 3, 1, GOLD);
    });
    r(at + 8, top + 6, 3, 10, GOLD);
    r(at + 13, top + 6, 3, 10, GOLD);
  }, sleeve("k")),
  karate: clothes("Karate suit", ["wwlxxxxlww", "wwwlxxlwww", "wwwwllwwww", "kkkkkkkkkk", "wwwkwwkwww", "wwwkwwkwww"], "w", (at, top) => {
    vee(at, top, 6, 3, "x", "l");
    r(at - 24, top + 3, 72, 2, ink("k"));
    r(at + 9, top + 5, 2, 3, ink("k"));
    r(at + 13, top + 5, 2, 3, ink("k"));
  }, sleeve("w")),
  bee: clothes("Bee", ["oooooooooo", "oooooooooo", "dddddddddd", "dddddddddd", "oooooooooo", "oooooooooo", "dddddddddd"], "o", (at, top) => times(4, (i) => r(at - 24, top + 1 + i * 4, 72, 2, ink("d")))),
  gift: {
    name: "Present",
    icon: small(["mmmmrrmmmm", "mmmmrrmmmm", "rrrrrrrrrr", "rrrrrrrrrr", "mmmmrrmmmm", "mmmmrrmmmm"]),
    body: (x, y, h) => around(x, y, h, 1, (hem) => {
      r(x - 1, y + 10, 26, hem - y - 9, MINT);
      r(x + 10, y + 10, 4, 20, RED);
      r(x - 1, y + 13, 26, 2, RED);
    })
  },
  tuxedo: clothes("Tuxedo", ["kkrrWWrrkk", "kkrrRRrrkk", "kkrrWWrrkk", "kkKWWWWKkk", "kkKWiiWKkk", "kkKWWWWKkk"], "k", (at, top) => {
    r(at + 7, top, 10, 20, ink("K"));
    r(at + 8, top, 8, 20, PAPER);
    if (dressed.isTied !== true)
      BOW(at + 8, top);
    [4, 6, 8].forEach((down) => r(at + 11.5, top + down, 1, 1, INK));
  }, sleeve("k", "w")),
  waistcoat: clothes("Waistcoat and tie", ["TdWWggWWdT", "TTdWggWdTT", "TTTdggdTTT", "TTTTggTTTT", "TTTTooTTTT", "TTTTTTTTTT"], "T", (at, top) => {
    vee(at, top, 8, 4, "W", "d");
    if (dressed.isTied !== true) {
      r(at + 11, top, 2, 5, GREEN);
      r(at + 10, top + 5, 4, 1, GREEN);
    }
    [7, 9].forEach((down) => r(at + 11, top + down, 2, 1, GOLD));
    [3, 17].forEach((x) => r(at + x, top + 4, 4, 1, ink("d")));
  }, sleeve("w")),
  hawaii: clothes("Holiday shirt", ["qWqxxxxqqq", "WWWqxxqqoq", "qWqqqqqooo", "qqqoqqqqoq", "qqoooqqWqq", "qqqoqqWWWq", "qqqqqqqWqq"], "q", (at, top) => {
    vee(at, top, 8, 3, "x");
    allRound(at, [[2, 1], [19, 0], [15, 3], [6, 4], [21, 5], [12, 7]], (x, down, i) => {
      const color = i % 2 === 0 ? PAPER : GOLD;
      r(x, top + down, 3, 1, color);
      r(x + 1, top + down - 1, 1, 3, color);
    });
  }, sleeve("q")),
  raincoat: clothes("Raincoat", ["YOOxxxxOOY", "YYOOOOOOYY", "YYYYOOYYYY", "YYYYOOYYYY", "YOOYOOYOOY", "YYYYOOYYYY"], "Y", (at, top) => {
    r(at + 4, top, 16, 2, ink("O"));
    r(at + 9, top, 6, 1, CLAY);
    r(at + 11, top + 2, 2, 14, ink("O"));
    r(at + 2, top + 5, 6, 1, ink("O"));
    r(at + 16, top + 5, 6, 1, ink("O"));
  }, sleeve("Y", "O")),
  bathrobe: clothes("Bathrobe", ["bbWxxxxWbb", "bbbWxxWbbb", "bbbbWWbbbb", "WWWWWWWWWW", "bbbbWWbbbb", "bbbbbWbbbb"], "b", (at, top) => {
    vee(at, top, 6, 4, "x", "w");
    r(at - 24, top + 4, 72, 1, PAPER);
    r(at + 10, top + 4, 4, 2, PAPER);
    r(at + 13, top + 5, 1, 3, PAPER);
  }, sleeve("b", "w")),
  breton: clothes("Striped jumper", ["wwwwwwwwww", "nnnnnnnnnn", "wwwwwwwwww", "nnnnnnnnnn", "wwwwwwwwww", "nnnnnnnnnn", "wwwwwwwwww"], "w", (at, top) => times(5, (i) => r(at - 24, top + 1 + i * 2, 72, 1, ink("n"))), (x, y, isRight) => {
    sleeve("w")?.(x, y, isRight);
    r(isRight ? x : x + 2, y + 1, 3, 1, ink("n"));
    r(isRight ? x : x + 2, y + 3, 3, 1, ink("n"));
  }),
  skeleton: clothes("Skeleton", ["kkkkWWkkkk", "kWWWWWWWWk", "kkkkWWkkkk", "kWWWWWWWWk", "kkkkWWkkkk", "kkWWWWWWkk"], "k", (at, top) => {
    r(at + 11, top, 2, 20, PAPER);
    [16, 14, 10].forEach((w, i) => r(at + 12 - w / 2, top + 1 + i * 2, w, 1, PAPER));
    r(at + 7, top + 8, 10, 2, PAPER);
  }, (x, y, isRight) => {
    sleeve("k")?.(x, y, isRight);
    r(isRight ? x : x + 2, y + 1.5, 3, 1, PAPER);
  }),
  christmas: clothes("Christmas jumper", ["rrrrrrrrrr", "WWrrrWWrrr", "rrWWWrrWWW", "rrrrrrrrrr", "gggggggggg", "rWWrrrWWrr"], "r", (at, top) => {
    times(12, (i) => r(at - 24 + i * 6, top + 2, 3, 1, PAPER));
    times(12, (i) => r(at - 21 + i * 6, top + 3, 3, 1, PAPER));
    r(at - 24, top + 5, 72, 2, GREEN);
    times(12, (i) => r(at - 23 + i * 6, top + 8, 2, 1, PAPER));
  }, sleeve("r", "g")),
  santa: clothes("Santa suit", ["rrWWWWWWrr", "rrrrWWrrrr", "kkkooookkk", "kkkooookkk", "rrrrWWrrrr", "rrrrWWrrrr"], "r", (at, top) => {
    r(at + 10, top, 4, 20, PAPER);
    r(at + 6, top, 12, 1, PAPER);
    r(at - 24, top + 3, 72, 2, ink("k"));
    r(at + 9, top + 3, 6, 2, GOLD);
  }, sleeve("r", "w")),
  glitter: clothes("Glitter jacket", ["OYkWWWWkOO", "OOkrRRrkYO", "OOkWWWWkOO", "YOkWkkWkOY", "OOkWWWWkOO", "OYkWkkWkYO"], "O", (at, top) => {
    allRound(at, [[2, 1], [5, 3], [1, 5], [4, 7], [19, 0], [22, 2], [18, 4], [21, 6]], (x, down) => r(x, top + down, 1, 1, ink("Y")));
    r(at + 7, top, 10, 20, ink("k"));
    r(at + 8, top, 8, 20, PAPER);
    if (dressed.isTied !== true)
      BOW(at + 8, top);
    [4, 6, 8].forEach((down) => r(at + 11.5, top + down, 1, 1, INK));
  }, sleeve("O", "k")),
  hoodie: clothes("Hoodie", ["vVVxxxxVVv", "vvVWVVWVvv", "vvvWvvWvvv", "vvvvvvvvvv", "vvVVVVVVvv", "vVVVVVVVVv"], "v", (at, top) => {
    r(at + 4, top, 16, 2, ink("V"));
    r(at + 8, top, 8, 1, CLAY);
    r(at + 9, top + 1, 1, 3, PAPER);
    r(at + 14, top + 1, 1, 3, PAPER);
    r(at + 6, top + 5, 12, 9, ink("V"));
  }, sleeve("v")),
  varsity: clothes("Varsity jacket", ["rrrWWWWrrr", "rrrrWWrooo", "rrrrWWrorr", "rrrrWWrorr", "rrrrWWrooo", "rrrrWWrrrr"], "r", (at, top) => {
    r(at + 6, top, 12, 1, PAPER);
    r(at + 11, top + 1, 2, 20, PAPER);
    picture("oooo", "oo..", "oo..", "oooo")(at + 16, top + 2);
  }, sleeve("w", "r")),
  heart: clothes("Heart T-shirt", ["wwwxxxxwww", "wwrrwwrrww", "wwrrrrrrww", "wwrrrrrrww", "wwwrrrrwww", "wwwwrrwwww", "wwwwwwwwww"], "w", (at, top) => {
    r(at + 8, top, 8, 1, CLAY);
    picture(".rr.rr.", "rrrrrrr", ".rrrrr.", "..rrr..", "...r...")(at + 8.5, top + 1);
  }, sleeve("w")),
  strawberry: clothes("Strawberry", ["GGGGGGGGGG", "rGGrGGrGGr", "rrrrrrrrrr", "rYrrrYrrYr", "rrrYrrrYrr", "rrrrrrrrrr", "rrYrrrYrrr"], "r", (at, top) => {
    r(at - 24, top, 72, 1, ink("G"));
    times(12, (i) => r(at - 24 + i * 6, top + 1, 4, 1, ink("G")));
    times(12, (i) => r(at - 23 + i * 6, top + 2, 2, 1, ink("G")));
    allRound(at, [[4, 4], [10, 3], [16, 4], [21, 3], [7, 6], [13, 6], [19, 6]], (x, down) => r(x, top + down, 1, 1, ink("Y")));
  }),
  lab: clothes("Lab coat", ["wwqqqqqqww", "wwwqqqqwww", "wwwwqqwwww", "wwwwlwwrww", "wwwwlwpppw", "wwwwlwwwww"], "w", (at, top, hem) => {
    vee(at, top, 8, 4, "q", "l");
    vee(at, top, 8, 4, "q");
    times(4, (i) => r(at + 6 + i, top + i, 1, 1, PALE));
    put(at + 11.5, top + 4, 1, hem - top - 4, LINE);
    r(at + 17, top + 3, 4, 2, PALE);
    r(at + 18, top + 2, 1, 2, RED);
  }, sleeve("w")),
  scrubs: clothes("Scrubs", ["mmgxxxxgmm", "mmmgxxgmmm", "mmmmggmmmm", "mmmmmmmmmm", "mmmmmmgggm", "mmmmmmmmmm"], "m", (at, top) => {
    vee(at, top, 8, 4, "x", "g");
    r(at + 17, top + 3, 4, 4, GREEN);
    r(at + 17, top + 4, 4, 3, MINT);
  }, sleeve("m")),
  dungarees: clothes("Dungarees", [".uu....uu.", ".uo....ou.", ".uuuuuuuu.", ".uubbbbuu.", "uuubbbbuuu", "uuuuuuuuuu", "uuuuuuuuuu"], "", (at, top, hem) => {
    const x = at - paint.turned;
    r(x + 4, top, 3, 4, ink("u"));
    r(x + 17, top, 3, 4, ink("u"));
    r(at + 4, top + 2, 16, 14, ink("u"));
    r(x, Math.min(top + 4, hem - 1), 24, 14, ink("u"));
    r(at + 5, top + 2, 1, 1, GOLD);
    r(at + 18, top + 2, 1, 1, GOLD);
    r(at + 9, top + 3, 6, 3, ink("b"));
  }),
  apron: clothes("Striped apron", [".u......u.", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu"], "", (at, top, hem) => {
    r(at + 6, top, 1, 3, PAPER);
    r(at + 17, top, 1, 3, PAPER);
    const x = at - paint.turned;
    r(x, Math.min(top + 4, hem - 1), 24, 1, PAPER);
    if (isBack())
      STRINGS(x + 9.5, top + 3);
    times(7, (i) => r(at + 5 + i * 2, top + 1, 2, 20, i % 2 === 0 ? ink("u") : PAPER));
  }),
  football: clothes("Football shirt", ["uuWxxxxWuu", "uuuuuuuuuu", "uuWuWWWuuu", "uuWuWuWuuu", "uuWuWuWuuu", "uuWuWWWuuu", "uuuuuuuuuu"], "u", (at, top) => {
    r(at + 7, top, 10, 1, PAPER);
    r(at + 9, top, 6, 1, CLAY);
    TEN(at + 9, top + 2);
  }, sleeve("u", "w")),
  hero: {
    name: "Superhero",
    icon: small([".rrrrrrrr.", "rrbbbbbbrr", "rrbboobbrr", "rrboooobrr", "rrboooobrr", "rrbobbobrr", "rrbbbbbbrr"]),
    arm: sleeve("b"),
    body: (x, y, h) => {
      flare(x, y, h, RED);
      within(x, y + COLLAR, x + 24, y + h, () => {
        r(x, y + 10, 24, 20, RED);
        if (isBack())
          return;
        r(x + 2, y + 11, 20, 20, BLUE);
        STAR(x + paint.turned + 9.5, y + 12);
      });
    }
  },
  pyjamas: clothes("Pyjamas", ["bWbWxxWbWb", "bWbbuubbWb", "bWbbbbbbWb", "bWbbuubbWb", "bWbbbbbbWb", "bWbbuubbWb"], "b", (at, top) => {
    times(24, (i) => put(at - 24 + i * 3, top, 1, 20, ink("p")));
    vee(at, top, 6, 2, "x", "w");
    r(at + 11, top + 3, 2, 1, PAPER);
    r(at + 11, top + 5, 2, 1, PAPER);
  }, sleeve("b", "w")),
  night: clothes("Moon and stars pyjamas", ["nnxxxxxxnn", "nYYnnnnnYn", "nYnnwwnnnn", "nYYnnnnYYn", "nnnnwwnnYn", "nYnnnnnYYn"], "n", (at, top) => {
    vee(at, top, 8, 2, "x", "N");
    [3, 5].forEach((down) => r(at + 11, top + down, 2, 1, PAPER));
    MOON(at + 4, top + 2);
    allRound(at, [[1, 0], [2, 7], [16, 1], [21, 2], [17, 5], [20, 7], [9, 6]], (x, down) => r(x, top + down, 1, 1, ink("Y")));
  }, sleeve("n", "N")),
  bear: {
    name: "Bear onesie",
    icon: small(["TT......TT", "TTTTTTTTTT", "TTxxxxxxTT", "TTxixxixTT", "TTxxxxxxTT", "TTThhhhTTT", "TThhhhhhTT"]),
    arm: sleeve("T"),
    view: HOOD,
    body: (x, y, h) => {
      EARS(x, y - 4);
      hooded(x, y, h, "T", "h");
    }
  },
  dino: {
    name: "Dinosaur onesie",
    icon: small(["..o.oo.o..", "GGGGGGGGGG", "GGxxxxxxGG", "GGxixxixGG", "GGxxxxxxGG", "GGGLLLLGGG", "GGLLLLLLGG"]),
    arm: sleeve("G"),
    view: HOOD,
    body: (x, y, h) => {
      SPIKES(x + 2, y - 4);
      hooded(x, y, h, "G", "L");
    }
  },
  melon: clothes("Watermelon", ["rrrrrrrrrr", "rirrrirrir", "rrrrrrrrrr", "rrrirrrirr", "rrrrrrrrrr", "WWWWWWWWWW", "gggggggggg"], "r", (at, top, hem) => {
    allRound(at, [[3, 1], [9, 2], [15, 1], [20, 2], [6, 4], [12, 5], [18, 4]], (x, down) => r(x, top + down, 1, 1, INK));
    r(at - 24, hem - 2, 72, 1, PAPER);
    r(at - 24, hem - 1, 72, 1, GREEN);
  }),
  box: {
    name: "Cardboard box",
    icon: small(["hhhhhhhhhh", "tttthhtttt", "tttthhtttt", "tttthhtttt", "tttthhtttt", "tttthhtttt"]),
    body: (x, y, h) => around(x, y, h, 2, (hem) => {
      r(x - 2, y + 10, 28, hem - y - 9, ink("t"));
      r(x - 2, y + 10, 28, 1, ink("h"));
      r(x + 10, y + 10, 4, 20, ink("h"));
    })
  },
  ring: {
    name: "Rubber ring",
    icon: small(["..rrwwrr..", ".rrrwwrrr.", "rr......rr", "ww......ww", "rr......rr", ".rrrwwrrr.", "..rrwwrr.."]),
    view: [0, 24, 11],
    body: (x, y) => {
      const top = Math.min(y + 12, (paint.lid ?? Infinity) - 2);
      times(5, (i) => {
        const left = x - 3 + i * 6;
        if (i % 2 === 1)
          edge(left, top, 6, 5);
        r(left, top, 6, 5, i % 2 === 0 ? RED : PAPER);
      });
    }
  },
  snowman: {
    name: "Snowman",
    icon: small([".wwwwwwww.", "wwwwkkwwww", "wwwwwwwwww", "wwwwkkwwww", "wwwwwwwwww", "wwwwkkwwww", ".wwwwwwww."]),
    arm: sleeve("w"),
    body: (x, y, h) => {
      const at = x + paint.turned;
      r(x - 1, y + 11, 26, h - 11, LINE);
      r(x, y + 10, 24, h - 10, LINE);
      put(x + thin(), y + 10, 24 - 2 * thin(), h - 10 - thin(), PAPER);
      put(x - 1 + thin(), y + 11 + thin(), 26 - 2 * thin(), h - 12 - thin() * 2, PAPER);
      within(x, y + 10, x + 24, y + h, () => [1, 4, 7].forEach((down) => r(at + 11, y + 10 + down, 2, 2, ink("k"))));
    }
  },
  ghost: {
    name: "Ghost",
    icon: small(["..wwwwww..", ".wwwwwwww.", ".wwiwwiww.", ".wwiwwiww.", ".wwwwwwww.", ".wwwwwwww.", ".w.ww.ww.."]),
    view: [0, 24, Infinity],
    body: (x, y, h) => {
      GHOST(x - 2, y - 3);
      const hem = y + h;
      edge(x - 1, y + 10, 26, h - 9);
      r(x - 1, y + 5, 26, h - 4, PAPER);
      [0, 9, 18].forEach((from) => {
        edge(x - 1 + from, hem, 7, 3);
        r(x - 1 + from, hem - 1, 7, 4, PAPER);
      });
    }
  },
  penguin: {
    name: "Penguin",
    icon: small([".kkkkkkkk.", "kkxxkkxxkk", "kkxixxixkk", "kkkxxxxkkk", "kkwwwwwwkk", "kwwwwwwwwk", "kwwwwwwwwk"]),
    arm: sleeve("k"),
    view: HOOD,
    body: (x, y, h) => hooded(x, y, h, "k", "w")
  },
  duckling: {
    name: "Duck suit",
    icon: small(["....YY....", ".YYYYYYYY.", "YYxxxxxxYY", "YYxixxixYY", "YYxxaaxxYY", "YYYYYYYYYY", "OYYYYYYYYO"]),
    arm: sleeve("Y", "O"),
    view: HOOD,
    body: (x, y, h) => hooded(x, y, h, "Y", "h")
  },
  cow: clothes("Cow", ["wwwwwwwwkk", "wkkwwwwwkk", "kkkkwwwwww", "wkkwwwkkww", "wwwwwkkkkw", "wwwwwwkkww"], "w", (at, top) => {
    allRound(at, [[0, 0]], (x) => {
      r(x + 1, top + 1, 6, 4, ink("k"));
      r(x + 2, top, 4, 6, ink("k"));
      r(x + 13, top + 3, 7, 3, ink("k"));
      r(x + 14, top + 2, 4, 5, ink("k"));
      r(x + 20, top, 4, 2, ink("k"));
    });
  }, sleeve("w")),
  fleece: {
    name: "Fleece",
    icon: small([".www..www.", "wwwwwwwwww", "wwlwwwwlww", "wwwwlwwwww", "wwwwwwwlww", "wwwwwwwwww", ".www..www."]),
    body: (x, y, h) => around(x, y, h, 3, (hem) => {
      const tall = hem - y - 10;
      const puffs = [
        [-2, 0, 28, tall - 2],
        [-3, 2, 30, tall - 5],
        [0, 2, 6, tall - 2],
        [9, 2, 6, tall - 2],
        [18, 2, 6, tall - 2]
      ];
      puffs.forEach(([left, top, w, high]) => edge(x + left, y + 10 + top, w, high));
      puffs.forEach(([left, top, w, high]) => put(x + left, y + 10 + top, w, high, PAPER));
      [[3, 2], [15, 1], [9, 4], [20, 4]].forEach(([left = 0, top = 0]) => r(x + left + paint.turned, y + 10 + top, 3, 1, LINE));
    })
  },
  builder: {
    name: "Builder’s dungarees",
    icon: small(["ruuxxxxuur", "auuxxxxuua", "ruuuuuuuur", "auobbbboua", "uuubbbbuuu", "uuuuuuuuuu", "uuuuuuuuuu"]),
    view: [0, 24, COLLAR - 1],
    arm: (x, y, isRight) => {
      const from = isRight ? x : x + 2;
      r(from, y, 3, 4, RED);
      r(isRight ? from : from + 1, y, 2, 2, ink("a"));
      r(isRight ? from + 2 : from, y + 2, 1, 2, ink("a"));
    },
    body: (x, y, h) => within(x, y + COLLAR - 1, x + 24, y + h, () => {
      if (paint.turned !== 0)
        CHECKED_BACK(x, y + COLLAR - 1);
      if (!isBack())
        CHECKED(x + paint.turned, y + COLLAR - 1);
    })
  },
  toolBelt: clothes("Check shirt and tool belt", ["rrRrrrrRrr", "RRRRRRRRRR", "rrRrrrrRrr", "ddddoodddd", "dttdoodttd", "rttrrrrttr"], "r", (at, top) => {
    times(12, (i) => r(at - 24 + i * 6, top, 2, 3, ink("R")));
    r(at - 24, top + 1, 72, 1, ink("R"));
    r(at - 24, top + 3, 72, 2, ink("d"));
    r(at + 10, top + 3, 4, 2, GOLD);
    [2, 17].forEach((x) => r(at + x, top + 3, 5, 5, ink("t")));
  }, sleeve("r")),
  foreman: clothes("Foreman’s vest and tie", ["LLWWuuWWLL", "LLWWuuWWLL", "ppWWuuWWpp", "ppWWuuWWpp", "LLWuuuuWLL", "LLWuuuuWLL"], "", (at, top) => {
    r(at - 24, top, 72, 20, ink("L"));
    r(at - 24, top + 3, 72, 2, PALE);
    r(at + 7, top, 10, 20, PAPER);
    if (dressed.isTied === true)
      return;
    r(at + 11, top, 2, 5, ink("u"));
    r(at + 10, top + 4, 4, 2, ink("u"));
  }, sleeve("w")),
  painter: clothes("Painter’s overalls", ["wwwxxxxwww", "wbbwwwwooo", "bbbbwwwwow", "wwwwwccwww", "wwwwwccwww", "wwwwwwwwww"], "w", (at, top) => {
    r(at + 8, top, 8, 1, CLAY);
    r(at + 3, top + 2, 4, 2, BLUE);
    r(at + 4, top + 1, 2, 1, BLUE);
    r(at + 12, top + 3, 3, 2, ink("c"));
    r(at + 18, top + 1, 4, 2, GOLD);
    r(at + 19, top + 3, 2, 1, GOLD);
  }, sleeve("w")),
  welder: clothes("Leather apron", ["wdwxxxxwdw", "wdwwwwwwdw", "wTTTTTTTTw", "wTTddddTTw", "wTTddddTTw", "wTTTTTTTTw"], "w", (at, top) => {
    [5, 17].forEach((x) => r(at + x, top, 2, 3, ink("d")));
    r(at + 9, top, 6, 1, CLAY);
    r(at + 4, top + 2, 16, 20, ink("T"));
    r(at + 9, top + 3, 6, 2, ink("d"));
    if (isBack())
      APRON_STRINGS(at - paint.turned, top + 2);
  }, sleeve("w"))
};
var NECK = { view: [0, 24, 9], isTied: true };
var onFront = (x, draw) => {
  if (isBack())
    return;
  if (paint.turned === 0)
    draw(x);
  else
    within(x, -100, x + 24, 100, () => draw(x + paint.turned));
};
var RING = ["..####..", ".#....#.", "#......#", "#......#", "#......#", "#......#", ".#....#.", "..####.."];
var ringOf = (letter, glass = ".") => picture(...RING.map((row, j) => row.replace(/(?<=#)\.+(?=#)/g, (inside) => j === 0 || j === 7 ? inside : glass.repeat(inside.length)).replaceAll("#", letter)));
var GOLD_RING = ringOf("o");
var PLAIN_RING = ringOf("k");
var GLASS_RING = ringOf("o", "p");
var SPECS = ringOf("k", "w");
var nose = (left, gap) => Math.round(left) + gap / 2 + 1;
var MOUSTACHE = picture("..ddd..ddd..", ".dddddddddd.", "dddddddddddd", "ddd..dd..ddd");
var NOSE = picture(".rr.", "rrrr", "rrrr", ".rr.");
var HEART = picture(".ccc..ccc.", "cccccccccc", "cccccccccc", "cccccccccc", ".cccccccc.", "..cccccc..", "...cccc...", "....cc....");
var BOW_TIE = picture("uuu......uuu", "uuuuunnuuuuu", "uuuuunnuuuuu", "uuuuunnuuuuu", "uuu......uuu");
var MEDAL = picture("uuu....uuu", ".uuu..uuu.", "..uuuuuu..", "..oooooo..", ".ooOOOOoo.", ".oOoooOoo.", ".ooOOOOoo.", "..oooooo..");
var BADGE = picture("gg......gg", ".gg....gg.", "..gggggg..", "wwwwwwwwww", "wuuwllllww", "wuuwwwwwww", "wuuwlllwww", "wwwwwwwwww");
var KNOT = picture("....rrrr....", "...rrRRrr...", "..rrrRRrrr..", ".rrrr..rrrr.", ".rrr....rrr.", "..r......r..");
var TIE = picture(".uuuu.", ".uuuu.", "..uu..", ".uuuu.", ".bbbb.", "uuuuuu", "bbbbbb", "uuuuuu", ".uuuu.", "..uu..");
var BELL = picture(".oo.", "oooo", "oiio", ".oo.");
var BEARD = picture("ww....................ww", "ww......wwwwwwww......ww", "wwwwwwwwwwwwwwwwwwwwwwww", "wwwwwwwwwwwwwwwwwwwwwwww", "wwwwwwwwwwwwwwwwwwwwwwww", "wwwwwwwwwwwwwwwwwwwwwwww", ".wwwwwwwwwwwwwwwwwwwwww.", "..wwwwwwwwwwwwwwwwwwww..", "....wwwwwwwwwwwwwwww....", "......wwwwwwwwwwww......", ".........wwwwww.........");
var PENCIL = picture("ccpYYYYYYYhk", "ccpYYYYYYYhk");
var PATCH = picture("iiiiiiii", "iiiiiiii", "iiiiiiii", "iiiiiiii", ".iiiiii.", "..iiii..");
var BIRD = picture(".bbb...", "bibbb..", "aabbbb.", ".bwbbbb", ".wwbbbb", "..wbb.b");
var STETHOSCOPE = picture("kk..........kk", "kk..........kk", ".kk........kk.", "..kk......kk..", "...kkkkkkkk...", "......kk......", "......kk......", ".....pppp.....", ".....pppp.....");
var SNOUT = picture("..cccccc..", ".cccccccc.", "ccCCccCCcc", "ccCCccCCcc", ".cccccccc.", "..cccccc..");
var BEAK = picture("...aaaa...", ".aaaaaaaa.", "aaaaaaaaaa", "AAAAAAAAAA", ".AAAAAAAA.");
var HORN = picture("..........uu.", ".........u..u", "ooWWuuWWuu..u", "ooWWuuWWuu.u.");
var TEDDY = picture(".TT..TT.", ".TTTTTT.", ".TiTTiT.", ".ThiihT.", "..TTTT..", ".TThhTT.", "TTThhTTT", ".TTTTTT.", ".TT..TT.");
var SPARKLER = picture("...a...", ".a.o.a.", "..oYo..", "aoYWYoa", "..oYo..", ".a.o.a.", "...a...", "...y...", "...y...", "...y...");
var COARSE_TEDDY = picture("TT..TT", "TT..TT", "TTTTTT", "TTTTTT", "TThhTT", "TThhTT", "TTTTTT", "TTTTTT");
var coarseSparkler = (x, y) => {
  const thick = paint.isCoarsest ? 4 : 2;
  r(x + 2, y - thick * 3, 2, thick * 3, GOLD);
  r(x, y - thick * 2, 6, thick, GOLD);
};
var pair = (across, up, ...rows) => {
  const [left, right] = [picture(...rows), picture(...rows.map((row) => [...row].reverse().join("")))];
  return (x, y) => {
    left(x - across, y + up);
    right(x + 24, y + up);
  };
};
var WINGS = pair(9, 1, ".www.....", "wwwww....", "wwwwwww..", ".wwwwwwww", ".wwwwwwww", "...wwwwww", "....wwwww");
var BAT_WINGS = pair(9, 1, "v........", "vv.....vv", "vvvv.vvvv", "vvvvvvvvv", ".vvvvvvvv", ".vv.vv.vv", ".v...v..v");
var tool = (name, icon, ...rows) => {
  const draw = picture(...rows);
  return { name, icon: small(icon), view: [2, 24, Infinity], over: (x, _, floor) => draw(x - 6, floor - rows.length) };
};
var ACCESSORIES = {
  monocleChain: {
    name: "Monocle on a chain",
    icon: small(["..oooo....", ".o....o...", ".o....o...", ".o....o...", "..ooooo...", "......o...", ".......o.."]),
    face: (left, y, gap) => {
      const x = left + gap;
      times(4, (i) => r(x + 4, y + 6 + i * 1.5, 1, 1, GOLD));
      GOLD_RING(x - 3, y - 2);
    }
  },
  monoclePlain: {
    name: "Plain monocle",
    icon: small(["..kkkk..", ".k....k.", "k......k", "k......k", "k......k", ".k....k.", "..kkkk.."]),
    face: (left, y, gap) => PLAIN_RING(left + gap - 3, y - 2)
  },
  monocleGlass: {
    name: "Monocle with glass",
    icon: small(["..oooo..", ".obbWbo.", "obbbWbbo", "obbbbbbo", "obbbbbbo", ".obbbbo.", "..oooo.."]),
    face: (left, y, gap) => {
      GLASS_RING(left + gap - 3, y - 2);
      r(left + gap + 2, y - 1, 1, 2, PAPER);
    }
  },
  glasses: {
    name: "Round glasses",
    icon: small([".kk....kk.", "kWWk..kWWk", "kWWkkkkWWk", "kWWk..kWWk", ".kk....kk."]),
    face: (left, y, gap) => {
      r(left + 4, y + 1, gap - 6, 1, ink("k"));
      SPECS(left - 3, y - 2);
      SPECS(left + gap - 3, y - 2);
    }
  },
  shades: {
    name: "Sunglasses",
    icon: small(["kkkkkkkkkk", "kKkk..kKkk", "kkkk..kkkk", ".kk....kk."]),
    face: (left, y, gap) => {
      r(left - 4, y - 1, gap + 10, 1, ink("k"));
      [left, left + gap].forEach((x) => {
        r(x - 3, y - 1, 8, 5, ink("k"));
        r(x - 2, y + 4, 6, 1, ink("k"));
        r(x - 2, y, 1, 2, ink("K"));
      });
    }
  },
  cinema: {
    name: "3D glasses",
    icon: small(["wwwwwwwwww", "weewwwwffw", "weew..wffw", "weew..wffw", "wwww..wwww"]),
    face: (left, y, gap) => {
      r(left - 4, y - 2, gap + 10, 3, PAPER);
      [left, left + gap].forEach((x, i) => {
        r(x - 4, y - 2, 10, 8, PAPER);
        r(x - 3, y - 1, 8, 6, i === 0 ? ink("e") : ink("f"));
      });
    }
  },
  hearts: {
    name: "Heart glasses",
    icon: small(["cc.cccc.cc", "cccccccccc", "cccccccccc", ".ccc..ccc.", "..c....c.."]),
    face: (left, y, gap) => {
      r(left + 4, y, gap - 6, 1, ink("c"));
      HEART(left - 4, y - 2);
      HEART(left + gap - 4, y - 2);
    }
  },
  patch: {
    name: "Eyepatch",
    icon: small(["........ii", "......ii..", "iiiiii....", "iiiiii....", "iiiiii....", ".iiii....."]),
    body: (x, y) => times(6, (i) => r(x + i * 4, y + 6 - i, 4, 1, INK)),
    face: (left, y) => PATCH(left - 3, y - 1)
  },
  mask: {
    name: "Hero mask",
    icon: small(["rr......rr", "rrrrrrrrrr", "rrirrrrirr", "rrirrrrirr", ".rrr..rrr."]),
    face: (left, y, gap) => {
      r(left - 3, y - 1, gap + 8, 4, RED);
      [left, left + gap].forEach((x) => r(x - 3, y - 1, 8, 6, RED));
      r(left - 4, y - 2, 4, 3, RED);
      r(left + gap + 2, y - 2, 4, 3, RED);
    }
  },
  snorkel: {
    name: "Snorkel",
    icon: small([".........a", "kkkkkkk..a", "kbbbbbk..a", "kbbbbbk..a", "kbbbbbk..a", "kkkkkkk..a", "......aaaa"]),
    face: (left, y, gap) => {
      r(left + gap + 7, y - 9, 2, 16, ink("a"));
      r(left + gap + 3, y + 6, 6, 2, ink("a"));
      r(left - 4, y - 2, gap + 10, 8, ink("k"));
      r(left - 3, y - 1, gap + 8, 6, ink("b"));
    }
  },
  moustache: {
    name: "Moustache",
    icon: small([".ddd..ddd.", "dddddddddd", "dddddddddd", "dd..dd..dd"]),
    isOnMouth: true,
    face: (left, y, gap) => MOUSTACHE(nose(left, gap) - 6, y + 4)
  },
  beard: {
    name: "White beard",
    icon: small(["w........w", "w..wwww..w", "wwwwwwwwww", "wwwwwwwwww", ".wwwwwwww.", "..wwwwww..", "....ww...."]),
    view: [2, 22, 8],
    mouth: 14,
    body: (x, y) => onFront(x, (at) => BEARD(at, y + 6))
  },
  redNose: {
    name: "Red nose",
    icon: small([".rrrr.", "rccrrr", "rcrrrr", "rrrrrr", "rrrrrr", ".rrrr."]),
    isOnMouth: true,
    face: (left, y, gap) => {
      NOSE(nose(left, gap) - 2, y + 3);
      put(nose(left, gap) - 1, y + 4, 1, 1, ink("c"));
    }
  },
  cheeks: {
    name: "Rosy cheeks",
    icon: small(["xxxxxxxxxx", "xxixxxxixx", "xxixxxxixx", "cccxxxxccc", "cccxxxxccc", "xxxxxxxxxx"]),
    face: (left, y, gap) => [left - 3, left + gap + 1].forEach((x) => r(x, y + 5, 4, 2, ink("c")))
  },
  whiskers: {
    name: "Whiskers",
    icon: small(["xxxxxxxxxx", "xxixxxxixx", "xxixxxxixx", "iiixccxiii", "xxxxxxxxxx", "iiixxxxiii", "xxxxxxxxxx"]),
    isOnMouth: true,
    face: (left, y, gap) => {
      const at = nose(left, gap);
      r(at - 1.5, y + 4, 3, 2, ink("c"));
      [5, 7].forEach((down, i) => {
        r(left - 3 - i, y + down, 5, 1, INK);
        r(left + gap + i, y + down, 5, 1, INK);
      });
    }
  },
  surgical: {
    name: "Face mask",
    icon: small(["W.bbbbbb.W", ".WbbbbbbW.", "..bWWWWb..", "..bbbbbb..", "..bWWWWb..", ".WbbbbbbW.", "W.bbbbbb.W"]),
    view: [0, 24, 8],
    isSealed: true,
    body: (x, y) => {
      r(x, y + 8, 24, 1, PAPER);
      r(x, y + 12, 24, 1, PAPER);
    },
    face: (left, y, gap) => {
      const at = nose(left, gap);
      r(at - 7, y + 4.5, 14, 6, ink("b"));
      put(at - 5, y + 6.5, 10, 0.5, PAPER);
      put(at - 5, y + 8.5, 10, 0.5, PAPER);
    }
  },
  pencil: {
    name: "Pencil behind his ear",
    icon: small(["cclYYYYYhk", "cclYYYYYhk", "cclYYYYYhk"]),
    view: [0, 24, Infinity, 3],
    over: (x, y) => PENCIL(x + 16, y + 1)
  },
  scarf: {
    name: "Scarf",
    icon: small(["rrhhrrhhrr", "rrhhrrhhrr", "rrhhrrhhrr", ".....rrr..", ".....hhh..", ".....rrr..", ".....hhh.."]),
    ...NECK,
    body: (x, y) => {
      onFront(x, (at) => times(3, (i) => r(at + 15, y + 12 + i * 2, 5, 2, i % 2 === 0 ? RED : ink("h"))));
      times(5, (i) => r(x - 1 + i * 6, y + 9, i === 4 ? 2 : 6, 3, i % 2 === 0 ? RED : ink("h")));
    }
  },
  bowTie: {
    name: "Bow tie",
    icon: small(["uu......uu", "uuuunnuuuu", "uuuunnuuuu", "uuuunnuuuu", "uu......uu"]),
    ...NECK,
    body: (x, y) => onFront(x, (at) => BOW_TIE(at + 6, y + 9))
  },
  tie: { name: "Tie", icon: small([".uuuu.", "..uu..", ".bbbb.", ".uuuu.", ".bbbb.", ".uuuu.", "..uu.."]), ...NECK, body: (x, y) => onFront(x, (at) => TIE(at + 9, y + 9)) },
  bandana: {
    name: "Neckerchief",
    icon: small(["rrrrrrrrrr", "rrrrrrrrrr", "...rRRr...", "..rrRRrr..", ".rrr..rrr.", ".rr....rr."]),
    ...NECK,
    body: (x, y) => {
      r(x, y + 9, 24, 2, RED);
      onFront(x, (at) => KNOT(at + 6, y + 10));
    }
  },
  medal: {
    name: "Gold medal",
    icon: small([".uu....uu.", "..uu..uu..", "...uoou...", "..oOOOOo..", "..oOooOo..", "..oOOOOo..", "...oooo..."]),
    ...NECK,
    body: (x, y) => onFront(x, (at) => MEDAL(at + 7, y + 9))
  },
  badge: {
    name: "Work badge",
    icon: small([".gg....gg.", "..gg..gg..", ".wwwwwwww.", ".wuuwllww.", ".wuuwwwww.", ".wuuwllww.", ".wwwwwwww."]),
    ...NECK,
    body: (x, y) => onFront(x, (at) => BADGE(at + 7, y + 9))
  },
  bell: {
    name: "Collar with a bell",
    icon: small(["rrrrrrrrrr", "rrrrrrrrrr", "...oooo...", "..oooooo..", "..ooiioo..", "...oooo..."]),
    ...NECK,
    body: (x, y) => {
      r(x, y + 9, 24, 2, RED);
      onFront(x, (at) => BELL(at + 10, y + 10));
    }
  },
  bird: {
    name: "Little bird",
    icon: small(["..bbb...", ".bibbb..", "aabbbbb.", ".bWbbbbb", ".WWbbbbb", "..WWbb.b", "...a.a.."]),
    view: [2, 24, Infinity],
    over: (x, _, floor) => BIRD(x - 5, floor - 6)
  },
  wings: { name: "Angel wings", icon: small(["w........w", "www....www", "wwww..wwww", ".www..www.", "..ww..ww.."]), body: WINGS },
  bat: { name: "Bat wings", icon: small(["v........v", "vvv.vv.vvv", "vvvvvvvvvv", ".vvvvvvvv.", ".v.vvvv.v.", "....vv...."]), body: BAT_WINGS },
  stethoscope: {
    name: "Stethoscope",
    icon: small(["k........k", "kk......kk", ".kk....kk.", "..kkkkkk..", "....kk....", "....pppp..", "....pppp.."]),
    view: [0, 24, 9],
    body: (x, y) => onFront(x, (at) => STETHOSCOPE(at + 5, y + 9))
  },
  snout: {
    name: "Pig’s snout",
    icon: small([".cccccccc.", "cccccccccc", "ccCCccCCcc", "ccCCccCCcc", "cccccccccc", ".cccccccc."]),
    isOnMouth: true,
    face: (left, y, gap) => SNOUT(nose(left, gap) - 5, y + 3)
  },
  beak: {
    name: "Beak",
    icon: small(["...aaaa...", ".aaaaaaaa.", "aaaaaaaaaa", "AAAAAAAAAA", ".AAAAAAAA.", "...AAAA..."]),
    isOnMouth: true,
    face: (left, y, gap) => BEAK(nose(left, gap) - 5, y + 3)
  },
  horn: {
    name: "Party horn",
    icon: small([".......uu.", "......u..u", "ooWWuuW..u", "ooWWuuW.u."]),
    isOnMouth: true,
    face: (left, y, gap) => HORN(left + gap - 7, y + 3)
  },
  teddy: {
    name: "Teddy",
    icon: small(["TT....TT", "TTTTTTTT", "TTiTTiTT", "TThiihTT", ".TTTTTT.", "TTThhTTT", "TTThhTTT"]),
    view: [2, 24, Infinity],
    over: orCoarse((x, _, floor) => TEDDY(x - 6, floor - 9), (x, _, floor) => COARSE_TEDDY(x - 6, floor - 8))
  },
  sparkler: {
    name: "Sparkler",
    icon: small(["...a...", ".a.Y.a.", "..YWY..", "aYWWWYa", "..YWY..", ".a.y.a.", "...y..."]),
    view: [2, 24, Infinity],
    over: orCoarse((x, _, floor) => SPARKLER(x - 6, floor - 10), (x, _, floor) => coarseSparkler(x - 6, floor - 4))
  },
  hammer: tool("Builder’s hammer", [".yyyyyyy", "yyyyyyyy", "y..tt...", "...tt...", "...tt...", "...tt..."], ".yyyyyyy", "yyyyyyyy", "yyyyyyyy", "y..tt...", ...Array(6).fill("...tt...")),
  wrench: tool("Wrench", ["ll..ll", "ll..ll", "llllll", "..rr..", "..rr..", "..rr..", "..rr.."], ".ll..ll.", "ll....ll", "ll....ll", "llllllll", ".llllll.", ...Array(7).fill("...rr...")),
  roller: tool("Paint roller", ["cccccccc", "CCCCCCCC", ".......k", "...kkkkk", "...kk...", "..rrrr..", "..rrrr.."], ...Array(3).fill("cccccccc"), "CCCCCCCC", ".......k", "...kkkkk", "...kk...", "...kk...", ...Array(3).fill("..rrrr..")),
  clipboard: tool("Clipboard", ["..yyyy..", "TTyyyyTT", "TWWWWWWT", "TGGWlllT", "TWWWWWWT", "TGGWlllT", "TTTTTTTT"], "..yyyy..", "TTyyyyTT", "TWWWWWWT", "TGGWlllT", "TWWWWWWT", "TGGWlllT", "TWWWWWWT", "TGGWlllT", "TWWWWWWT", "TTTTTTTT"),
  torch: tool("Welding torch", ["...a...", ".a.o.a.", "..oYo..", "aoYWYoa", "..oYo..", "...l...", "..KKK.."], "...a....", ".a.o.a..", "..oYo...", "aoYWYoa.", "..oYo...", ".a.o.a..", "...a....", "...ll...", "...ll...", "..KKKK..", "..KKKK..")
};
var REDS = ["robe", "gift", "christmas", "santa", "varsity", "strawberry", "melon", "hero", "toolBelt"];
var YELLOWS = ["bee", "raincoat", "duckling"];
var BLUES = ["dungarees", "apron", "football", "builder"];
var DARKS = ["suit", "gown", "tuxedo", "skeleton", "penguin", "night", ...Object.keys(SUITS)];
var [DARK_RED, DARK_BLUE, DARK_GOLD] = ["#7a1a26", "#26344f", "#8f5d3b"];
var LINED = {
  bandana: [[DARK_RED, REDS]],
  bell: [[DARK_RED, REDS]],
  scarf: [[DARK_RED, REDS]],
  mask: [[DARK_RED, [], ["headband", "headscarf"]]],
  medal: [[DARK_GOLD, YELLOWS], [DARK_BLUE, BLUES]],
  bowTie: [[DARK_BLUE, BLUES]],
  tie: [[DARK_BLUE, BLUES]],
  shades: [[INK, ["penguin"]]],
  cinema: [[LINE, ["ghost"], ["space", "egg", "shell", "sheep"]]],
  stethoscope: [[PALE, DARKS]],
  monocleChain: [[DARK_GOLD, ["duckling"]]],
  monocleGlass: [[DARK_GOLD, ["duckling"]]]
};
var lineAround = (accessory = "", clothes = "", hat = "") => (Object.hasOwn(LINED, accessory) ? LINED[accessory] : undefined)?.find(([, on, under = []]) => on.includes(clothes) || under.includes(hat))?.[0];
var lined = (draw, color) => {
  if (color === undefined)
    return draw();
  const pieces = drawnBy(draw);
  const by = thin();
  pieces.forEach(([x, y, w, h]) => put(x - by, y - by, w + by * 2, h + by * 2, color));
  pieces.forEach(([x, y, w, h, its]) => put(x, y, w, h, its));
};

// vendor/busy-clawd/hooks/json.ts
class Wrong extends Error {
}
var DEEPEST = 12;
var ESCAPED = { '"': '"', "\\": "\\", "/": "/", b: "\b", f: "\f", n: `
`, r: "\r", t: "\t" };
var RESERVED = ["__proto__", "constructor", "prototype"];
var readJson = (text) => {
  let at = text.startsWith("\uFEFF") ? 1 : 0;
  const wrong = (says, where = at) => {
    throw new Wrong(`line ${text.slice(0, where).split(`
`).length}: ${says}`);
  };
  const skip = () => {
    for (;; ) {
      while (/\s/.test(text[at] ?? "x"))
        at += 1;
      if (!text.startsWith("//", at))
        return text[at];
      while (at < text.length && text[at] !== `
`)
        at += 1;
    }
  };
  const string = () => {
    const from = at;
    let all = "";
    for (at += 1;text[at] !== '"'; at += 1) {
      const one = text[at];
      if (one === undefined || one === `
`)
        return wrong('the " at the end of a text is missing', from);
      if (one !== "\\")
        all += one;
      else if (text[at + 1] === "u" && /^[\da-f]{4}$/i.test(text.slice(at + 2, at + 6))) {
        all += String.fromCharCode(parseInt(text.slice(at + 2, at + 6), 16));
        at += 5;
      } else {
        at += 1;
        all += ESCAPED[text[at] ?? ""] ?? wrong("a \\ in a text has to be written \\\\");
      }
    }
    at += 1;
    return all;
  };
  const list = (end, one) => {
    const from = at;
    at += 1;
    for (let next = skip();next !== end; next = skip()) {
      if (next === undefined)
        return wrong(`the ${end} that belongs to this is missing`, from);
      one();
      const after = skip();
      if (after === ",")
        at += 1;
      else if (after !== end)
        wrong(after === undefined ? `the ${end} at the end is missing` : "there is a comma missing before this");
    }
    at += 1;
  };
  const value = (deep) => {
    const next = skip();
    if (deep > DEEPEST)
      return wrong("this goes too deep");
    if (next === '"')
      return string();
    if (next === "[") {
      const all = [];
      list("]", () => all.push(value(deep + 1)));
      return all;
    }
    if (next === "{") {
      const all = new Map;
      list("}", () => {
        const from = at;
        if (text[at] !== '"')
          wrong('a name in " " is expected here');
        const key = string();
        if (RESERVED.includes(key) || all.has(key))
          wrong(all.has(key) ? `“${plain(key)}” is there twice` : "nothing can have this name", from);
        if (skip() !== ":")
          wrong(`there is a : missing after “${plain(key)}”`);
        at += 1;
        all.set(key, value(deep + 1));
      });
      return Object.fromEntries(all);
    }
    const [word = ""] = /^[\w+.-]+/.exec(text.slice(at, at + 40)) ?? [];
    if (word === "true" || word === "false" || word === "null") {
      at += word.length;
      return word === "null" ? null : word === "true";
    }
    if (!/^-?\d+(\.\d+)?$/.test(word))
      return wrong(next === undefined ? "something is missing at the end" : 'this is neither a text in " ", a number, nor a list');
    at += word.length;
    return Number(word);
  };
  const all = value(0);
  if (skip() !== undefined)
    wrong("there is something after the end");
  return all;
};
var plain = (text, most = 30) => {
  const line = [...text.replace(/[\p{C}\p{Z}\s]+/gu, " ").trim()];
  return line.length > most ? `${line.slice(0, most - 1).join("")}…` : line.join("");
};

// vendor/busy-clawd/hooks/format.ts
var OWN = "own:";
var isOwn = (id) => /^own:(?:[\p{L}\p{N} _-]{1,60}\/)?[\p{L}\p{N} _-]{1,60}$/u.test(id);
var packOf = (id) => !isOwn(id) ? null : id.includes("/") ? id.slice(OWN.length, id.indexOf("/")) : "";
var PLACES = ["eyes", "nose", "neck", "hand", "back"];
var WHENS = ["waiting", "finished"];
var COMES = ["below", "above", "grows"];
var PACES = ["smooth", "even", "faster", "slower"];
var LOOKS = ["open", "shut", "happy"];
var POSE = { lean: [-3, 3], dip: [-3, 4], walk: [-12, 12], mouth: [0, 5] };
var MOST_TEXT = 20000;
var [MOST_PIECES, MOST_IN_THINGS] = [90, 150];
var [MOST_THINGS, MOST_STEPS] = [8, 200];
var MOST_SAID = 4;
var [HAT_LEFT, HAT_RIGHT, HAT_HIGH] = [6, 30, 10];
var [WIDE, WIDEST, COLLAR2] = [24, 30, 10];
var LASTS = { waiting: 110, finished: 30 };
var HOME = { waiting: 6, finished: 4 };
var [FROM_LEFT, TO_RIGHT] = [-24, 50];
var no = (where, says) => {
  throw new Wrong(where === "" ? says : `${where} ${says}`);
};
var list = (all) => all.join(", ");
var fieldsOf = (where, value, known) => {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return no(where, "has to be something in { }");
  const other = Object.keys(value).find((key) => !known.includes(key));
  if (other !== undefined)
    no(where === "" ? "" : `${where}:`, `there is no “${plain(other)}”${known.length === 0 ? "" : `, only ${list(known)}`}`);
  return value;
};
var numberIn = (where, value, [from, to]) => typeof value === "number" && value >= from && value <= to ? value : no(where, `has to be a number from ${from} to ${to}`);
var numbers = (where, value, limits, words) => Array.isArray(value) && value.length === limits.length ? limits.map((limit, i) => numberIn(where, value[i], limit)) : no(where, `has to be ${words}`);
var whole = (where, value, limits) => Math.round(numberIn(where, value, limits));
var oneOf = (where, value, all) => all.find((one) => one === value) ?? no(where, `has to be one of ${list(all)}`);
var isYes = (where, value) => typeof value === "boolean" ? value : no(where, "has to be true or false");
var together = (tasks) => {
  const wrong = [];
  const made = tasks.flatMap((task) => {
    try {
      return [task()];
    } catch (error) {
      if (!(error instanceof Wrong))
        throw error;
      wrong.push(error.message);
      return [];
    }
  });
  if (wrong.length > 0)
    no("", [...wrong.slice(0, MOST_SAID), ...wrong.length > MOST_SAID ? [`and ${wrong.length - MOST_SAID} more like that`] : []].join(". "));
  return made;
};
var given = (fields, key, make) => fields[key] === undefined ? {} : { [key]: make(fields[key]) };
var nameOf = (value) => {
  const name = typeof value === "string" ? plain(value) : "";
  return name === "" ? no("", 'it needs a name, such as "name": "Beekeeper"') : name;
};
var colorsOf = (value = {}) => Object.fromEntries(Object.entries(fieldsOf("colors", value, Object.keys(Object(value)))).map(([letter, color]) => {
  if (!/^[a-z\d]$/i.test(letter))
    no("colors:", `“${plain(letter)}” has to be one letter or digit`);
  if (typeof color !== "string" || !/^#[\da-f]{6}$/i.test(color))
    no(`colors: ${letter}`, 'has to be a color such as "#f2bd4b"');
  return [letter, String(color).toLowerCase()];
}));
var rowsOf = (where, value, colors, [least, most], highest) => {
  if (!Array.isArray(value) || value.length === 0)
    return no(where, 'has to be a list of rows, such as ["..rr..", ".rrrr."]');
  const rows = value.map((row, i) => typeof row === "string" ? row : no(`${where}, row ${i + 1}`, 'has to be a text in " "'));
  const [{ length: wide } = ""] = rows;
  if (rows.length > highest)
    no(where, `has ${rows.length} rows, and ${highest} is the most there is room for`);
  const lengths = rows.map(({ length }) => length);
  const usual = [...lengths].sort((one, other) => lengths.filter((n) => n === other).length - lengths.filter((n) => n === one).length)[0];
  const odd = lengths.flatMap((length, i) => length === usual ? [] : [`row ${i + 1} has ${length} letters`]);
  if (odd.length > 0)
    no(`${where}:`, `${list(odd)}, and ${rows.length === 2 ? "the other" : "the others have"} ${usual}`);
  rows.forEach((row, i) => {
    const other = [...row].find((letter) => letter !== "." && inkOf(letter, colors) === undefined);
    if (other !== undefined)
      no(`${where}, row ${i + 1}`, `has a “${plain(other)}” in it, and there is no color for that`);
  });
  if (wide < least || wide > most)
    no(where, `is ${wide} wide, and it has to be ${least === most ? least : `${least} to ${most}`}`);
  if (rows.every((row) => /^\.*$/.test(row)))
    no(where, "has nothing in it");
  const { length: pieces } = piecesIn(rows);
  if (pieces > MOST_PIECES)
    no(where, `is too fine: it comes to ${pieces} pieces, and ${MOST_PIECES} is the most. Use fewer colors and larger areas`);
  return rows;
};
var backOf = (where, value, colors, front) => {
  const [{ length: wide } = ""] = front;
  const back = rowsOf(where, value, colors, [wide, wide], front.length);
  return back.length === front.length ? back : no(where, `has ${back.length} rows and the front has ${front.length}`);
};
var eyesOf = (where, value) => {
  const [from = 0, to = 0, top = 0, low = 0] = numbers(where, value, [[0, WIDE - 1], [0, WIDE - 1], [0, 15], [0, 15]], "four numbers: the first and the last column his eyes may be in, and the first and the last row, such as [2, 21, 3, 8]").map(Math.round);
  if (to - from < 13 || low - top < 3)
    no(where, "leaves them no room: they need 14 columns and 4 rows");
  return [from, to, top, low];
};
var hatOf = (value, colors) => {
  const fields = fieldsOf("hat", value, ["picture", "back", "down", "eyes"]);
  const down = whole("hat: down", fields.down ?? 1, [-3, 16]);
  const picture = rowsOf("hat", fields.picture ?? null, colors, [2, HAT_LEFT + HAT_RIGHT], HAT_HIGH + 16);
  if (picture.length - down > HAT_HIGH)
    no("hat", `stands ${picture.length - down} rows above his head, and ${HAT_HIGH} is the most there is room for. Take rows out, or have more of them come down over his head with "down"`);
  return { picture, down, ...given(fields, "back", (back) => backOf("hat: back", back, colors, picture)), ...given(fields, "eyes", (eyes) => eyesOf("hat: eyes", eyes)) };
};
var clothesOf = (value, colors) => {
  const fields = fieldsOf("clothes", value, ["picture", "back", "up", "sleeves", "eyes"]);
  const up = whole("clothes: up", fields.up ?? 0, [0, COLLAR2 + 6]);
  const picture = rowsOf("clothes", fields.picture ?? null, colors, [WIDE, WIDEST], up + COLLAR2);
  if ((picture[0]?.length ?? 0) % 2 === 1)
    no("clothes", `are ${picture[0]?.length} wide. That has to be an even number, or they aren’t in the middle of him`);
  return {
    picture,
    up,
    ...given(fields, "back", (back) => backOf("clothes: back", back, colors, picture)),
    ...given(fields, "eyes", (eyes) => eyesOf("clothes: eyes", eyes)),
    ...given(fields, "sleeves", (letter) => typeof letter === "string" && (letter === "" || inkOf(letter, colors) !== undefined) ? letter : no("clothes: sleeves", 'has to be one letter with a color, or "" for none'))
  };
};
var ROOM = { eyes: [30, 16], nose: [20, 12], neck: [30, 14], hand: [10, 16], back: [9, 14] };
var accessoryOf = (value, colors) => {
  const fields = fieldsOf("accessory", value, ["on", "picture", "down"]);
  const on = oneOf("accessory: on", fields.on ?? null, PLACES);
  const [wide, high] = ROOM[on];
  return { on, picture: rowsOf("accessory", fields.picture ?? null, colors, [1, wide], high), down: whole("accessory: down", fields.down ?? 0, [-8, 8]) };
};
var costumeOf = (all) => {
  const fields = fieldsOf("", all, ["name", "colors", "hat", "clothes", "accessory"]);
  const name = nameOf(fields.name);
  const colors = colorsOf(fields.colors);
  const parts = Object.assign({}, ...together([() => given(fields, "hat", (hat) => hatOf(hat, colors)), () => given(fields, "clothes", (clothes) => clothesOf(clothes, colors)), () => given(fields, "accessory", (one) => accessoryOf(one, colors))]));
  return Object.keys(parts).length === 0 ? no("", "there is nothing to wear in it: it needs a hat, clothes or an accessory") : { name, colors, ...parts };
};
var MINIS = 5;
var SLOTS = ["hat", "clothes", "accessory"];
var memberOf = (where, value) => {
  if (typeof value === "string")
    return plain(value, 60);
  if (typeof value !== "object" || value === null)
    return no(where, 'has to be the name of a costume file, such as "beekeeper", or something such as { "hat": "Top hat", "clothes": "Suit" }');
  const fields = fieldsOf(where, value, SLOTS);
  return Object.assign({}, ...SLOTS.map((slot) => given(fields, slot, (name) => typeof name === "string" ? plain(name, 60) : no(`${where}: ${slot}`, 'has to be a name in " "'))));
};
var teamOf = (all) => {
  const fields = fieldsOf("", all, ["name", "team"]);
  const { him, minis } = fieldsOf("team", fields.team, ["him", "minis"]);
  if (!Array.isArray(minis) || minis.length === 0 || minis.length > MINIS)
    return no("team: minis", `has to be a list of one to ${MINIS}`);
  return { name: nameOf(fields.name), him: memberOf("team: him", him), minis: together(minis.map((mini, i) => () => memberOf(`team: mini ${i + 1}`, mini))) };
};
var thingOf = (name, value, colors) => {
  const where = `things: ${name}`;
  const fields = fieldsOf(where, value, ["picture", "comes", "behind", "onHead"]);
  return {
    picture: rowsOf(where, fields.picture ?? null, colors, [1, 40], 36),
    comes: oneOf(`${where}: comes`, fields.comes ?? "below", COMES),
    isBehind: isYes(`${where}: behind`, fields.behind ?? false),
    isOnHead: isYes(`${where}: onHead`, fields.onHead ?? false)
  };
};
var spotOf = (where, value, { picture }) => {
  if (value === "away")
    return value;
  if (!Array.isArray(value) || value.length < 2 || value.length > 3)
    return no(where, 'has to be "away", or where it goes, such as [30, 0]');
  const [x = null, y = null, flies = 0] = value;
  return [numberIn(`${where}: the first number`, x, [FROM_LEFT, TO_RIGHT - (picture[0]?.length ?? 0)]), numberIn(`${where}: the second number`, y, [0, HEIGHT]), numberIn(`${where}: the third number`, flies, [0, 40])];
};
var PAIR = [-2, 9];
var stepOf = (where, value, things) => {
  const fields = fieldsOf(where, value, ["takes", "pace", "look", "eyes", "arms", "feet", "jump", ...Object.keys(POSE), "move"]);
  const moves = Object.entries(fieldsOf(`${where}: move`, fields.move ?? {}, Object.keys(things)));
  const pose = Object.keys(POSE).map((key) => given(fields, key, (one) => numberIn(`${where}: ${key}`, one, POSE[key])));
  return Object.assign({
    takes: numberIn(`${where}: takes`, fields.takes ?? null, [1, LASTS.waiting]),
    pace: oneOf(`${where}: pace`, fields.pace ?? "smooth", PACES),
    jump: numberIn(`${where}: jump`, fields.jump ?? 0, [0, 12]),
    move: Object.fromEntries(moves.map(([name, spot]) => [name, spotOf(`${where}: ${name}`, spot, things[name])])),
    ...given(fields, "look", (look) => oneOf(`${where}: look`, look, LOOKS)),
    ...given(fields, "eyes", (eyes) => numbers(`${where}: eyes`, eyes, [[-3, 3], [-3, 3]], "two numbers, such as [3, 0] to look to the right")),
    ...given(fields, "arms", (arms) => numbers(`${where}: arms`, arms, [PAIR, PAIR], "two numbers, such as [0, 9] for his right arm up")),
    ...given(fields, "feet", (feet) => numbers(`${where}: feet`, feet, Array(4).fill([0, 3]), "four numbers, one for each foot"))
  }, ...pose);
};
var stepsOf = (where, value, things, isInside = false) => {
  if (!Array.isArray(value) || value.length === 0)
    return no(`${where}s`, 'has to be a list of steps, such as [{ "takes": 5, "arms": [0, 9] }]');
  return together(value.map((one, i) => () => {
    const here = `${where} ${i + 1}`;
    if (Object(one).repeat === undefined)
      return [stepOf(here, one, things)];
    if (isInside)
      no(here, "is a repeat in a repeat");
    const fields = fieldsOf(here, one, ["repeat", "steps"]);
    const again = stepsOf(`${here}, step`, fields.steps, things, true);
    return Array.from({ length: whole(`${here}: repeat`, fields.repeat ?? null, [1, 50]) }, () => again).flat();
  })).flat();
};
var actOf = (all) => {
  const fields = fieldsOf("", all, ["name", "when", "colors", "things", "steps"]);
  const name = nameOf(fields.name);
  const when = oneOf("when", fields.when ?? null, WHENS);
  const colors = colorsOf(fields.colors);
  const named = Object.entries(fieldsOf("things", fields.things ?? {}, Object.keys(Object(fields.things))));
  if (named.length > MOST_THINGS)
    no("things", `are ${named.length}, and ${MOST_THINGS} is the most`);
  const things = Object.fromEntries(together(named.map(([key, thing]) => () => [plain(key), thingOf(plain(key), thing, colors)])));
  const pieces = Object.values(things).reduce((sum, { picture }) => sum + piecesIn(picture).length, 0);
  if (pieces > MOST_IN_THINGS)
    no("things", `are too fine together: they come to ${pieces} pieces, and ${MOST_IN_THINGS} is the most`);
  const steps = stepsOf("step", fields.steps, things);
  if (steps.length > MOST_STEPS)
    no("steps", `are ${steps.length} with all that is repeated, and ${MOST_STEPS} is the most`);
  const took = steps.reduce((sum, { takes }) => sum + takes, 0) + HOME[when];
  if (took > LASTS[when])
    no("steps", `take ${took} tenths of a second with his way back, and ${LASTS[when]} is the most for "${when}"`);
  return { name, when, colors, things, steps };
};
var found = (make) => (text) => {
  try {
    if (text.length > MOST_TEXT)
      no("", `it is too long: ${text.length} characters, and ${MOST_TEXT} is the most`);
    return { is: make(readJson(text)) };
  } catch (error) {
    return { wrong: error instanceof Wrong ? error.message : "nobody can make sense of it" };
  }
};
var costumeFrom = found(costumeOf);
var wearableFrom = found((all) => Object.hasOwn(Object(all), "team") ? teamOf(all) : costumeOf(all));
var actFrom = found(actOf);

// vendor/busy-clawd/hooks/wardrobe.ts
var JACKET = "#3f4c6b";
var LAPEL = "#56658a";
var KNOT2 = "#9c2430";
var COLLAR3 = 10;
var suit = (x, y, h) => within(x, y + COLLAR3, x + 24, y + h, () => {
  const top = y + COLLAR3;
  r(x, top, 24, 20, JACKET);
  const at = x + paint.turned;
  times(3, (i) => {
    r(at + 8 + i, top + i * 2, 8 - i * 2, 2, PAPER);
    r(at + 7 + i, top + i * 2, 1, 2, LAPEL);
    r(at + 16 - i, top + i * 2, 1, 2, LAPEL);
  });
  if (dressed.isTied === true)
    return;
  r(at + 11, top, 2, 5, RED);
  r(at + 11, top + 2, 2, 1, KNOT2);
  r(at + 10, top + 5, 4, 2, RED);
});
var sleeve2 = (x, y, isRight) => r(isRight ? x + 1 : x + 2, y, 2, 4, JACKET);
var FUR = "#d8ded8";
var santa = (x, y) => {
  if (paint.isCoarse) {
    r(x + 14, y - 8, 10, 4, RED);
    r(x + 18, y - 12, 4, 4, RED);
    r(x + 22, y - 12, 4, 4, FUR);
    return r(x + 12, y - 4, 14, 4, FUR);
  }
  edge(x + 11, y - 1, 13, 2);
  r(x + 13, y - 4, 9, 3, RED);
  r(x + 15, y - 6, 7, 2, RED);
  r(x + 18, y - 8, 5, 2, RED);
  edge(x + 22, y - 8, 3, 3);
  r(x + 22, y - 8, 3, 3, PAPER);
  r(x + 11, y - 1, 13, 2, PAPER);
};
var piecesOf = (hat) => drawnBy(() => hat(0, HEIGHT / 2)).map(([x, y, w, h, color]) => [x, y - HEIGHT / 2, w, h, color]);
var reach = (pieces, from = Number.NEGATIVE_INFINITY, to = Number.POSITIVE_INFINITY) => Math.max(0, ...pieces.filter(([x, , w]) => x < to && x + w > from).map(([, y]) => Math.floor(-y)));
var LEAST = 4;
var FOREHEAD = 2;
var squash = (x, y, pieces, room) => {
  const top = Math.max(...pieces.map(([, at]) => -at));
  const hangs = Math.max(0, ...pieces.filter(([left, , w]) => left < 21 && left + w > 3).map(([, at, , h]) => Math.floor(at + h)));
  const low = 1 + Math.max(0, Math.min(FOREHEAD, FOREHEAD + 1 - hangs, LEAST - 1 - room));
  const to = (at) => half(at >= 1 ? at + low - 1 : low - (1 - at) * (room + low) / (top + 1));
  pieces.forEach(([left, at, w, h, color]) => put(x + left, y + to(at), w, Math.max(0.5, to(at + h) - to(at)), color));
};
var WARDROBE = {
  hat: { santa: { name: "Santa hat", draw: santa }, ...Object.fromEntries(Object.entries(HATS).map(([key, { draw, ...rest }]) => [key, { ...rest, draw: (x, y) => draw(x, y, 0) }])) },
  clothes: { suit: { name: "Suit", body: suit, arm: sleeve2 }, ...CLOTHES },
  accessory: ACCESSORIES
};
var SLOTS2 = ["hat", "clothes", "accessory"];
var THERE_IS = { hat: Object.keys(WARDROBE.hat), clothes: Object.keys(WARDROBE.clothes), accessory: Object.keys(WARDROBE.accessory) };
var NOTHING = {};
var lookFrom = (kept) => {
  const names = Object(kept);
  const worn = SLOTS2.flatMap((slot) => typeof names[slot] === "string" && (Object.hasOwn(WARDROBE[slot], names[slot]) || isOwn(names[slot])) ? [{ [slot]: names[slot] }] : []);
  return worn.length === 0 ? NOTHING : Object.assign({}, ...worn);
};
var everyoneFrom = (kept) => {
  const { him, minis } = Object(kept);
  const [a, b, c, d, e] = Array.isArray(minis) ? minis : [];
  return { him: lookFrom(him ?? (minis === undefined ? kept : undefined)), minis: [lookFrom(a), lookFrom(b), lookFrom(c), lookFrom(d), lookFrom(e)] };
};
var NOBODY = { him: NOTHING, minis: [NOTHING, NOTHING, NOTHING, NOTHING, NOTHING] };
var isSameLook = (one, other) => one === other || SLOTS2.every((slot) => one[slot] === other[slot]);
var find = (shelf, name) => name !== undefined && Object.hasOwn(shelf, name) ? shelf[name] : undefined;
var fitted2 = 0;
var once = (work) => {
  let [fine, coarse] = [new WeakMap, new WeakMap];
  let made = 0;
  return (of) => {
    if (made !== fitted2)
      [fine, coarse, made] = [new WeakMap, new WeakMap, fitted2];
    const known = paint.isCoarse ? coarse : fine;
    const was = known.get(of) ?? work(of);
    known.set(of, was);
    return was;
  };
};
var COLLARED = [0, 24, COLLAR3];
var between = (views) => views.reduce((one, other) => one === undefined || other === undefined ? one ?? other : [Math.max(one[0], other[0]), Math.min(one[1], other[1]), Math.min(one[2], other[2]), Math.max(one[3] ?? 0, other[3] ?? 0)], undefined);
var APART = 14;
var spanOf = once((face) => {
  const pieces = piecesOf((x, y) => face(x, y, APART));
  return [Math.min(...pieces.map(([x]) => x)), Math.min(6, Math.max(...pieces.map(([x, , w]) => x + w)) - APART)];
});
var beardOf = once((face) => Math.max(...piecesOf((x, y) => face(x, y, APART)).map(([, y, , h]) => y + h)));
var staysOn = (face, left, gap) => {
  if (paint.turned !== 0)
    return left;
  const [before, after] = spanOf(face);
  const side = paint.head[0];
  return Math.max(side - before, Math.min(side + 24 + paint.wider - gap - after, left));
};
var hatOf2 = once(({ draw }) => piecesOf(draw));
var hoodOf = once((garment) => piecesOf((x, y) => garment.body(x, y, 16)).filter(([, y]) => y < 0));
var fitOf = (hasHat) => once((look) => {
  const { clothes = "", accessory = "", hat: under = "" } = look;
  const garment = find(WARDROBE.clothes, look.clothes);
  const extra = find(WARDROBE.accessory, look.accessory);
  const hat = hasHat ? find(WARDROBE.hat, look.hat) : undefined;
  const line = lineAround(accessory, clothes, hat && under);
  const view = between([garment && (garment.view ?? COLLARED), extra?.view, hat?.view]);
  const reaches = extra?.mouth ?? view?.[2];
  const mouth = reaches === Infinity ? undefined : reaches;
  const its = hat === undefined ? [] : hatOf2(hat);
  const all = [...its, ...garment === undefined ? [] : hoodOf(garment)];
  const holds = extra?.over === undefined ? [] : piecesOf((x, y) => extra.over?.(x, y, y + 8));
  return {
    garment,
    extra,
    hat,
    line,
    view,
    mouth,
    isCovered: extra?.isSealed === true || mouth !== undefined && (extra?.isOnMouth === true || mouth > (hat?.view?.[2] ?? Infinity)),
    isSealed: extra?.isSealed === true || hat?.isSealed === true,
    its,
    held: reach(holds) > 0 ? (from, to) => reach(holds, from, to) : undefined,
    tall: reach(its),
    low: Math.max(0, ...its.map(([, y, , h]) => y + h)),
    top: all.length === 0 ? undefined : { tall: reach(all), over: (from, to) => reach(all, from, to), isOnEars: hat?.isSealed === true || its.some(([x, y, , h]) => x < 0 && y + h > 3) }
  };
});
var [hatted, hatless] = [fitOf(true), fitOf(false)];
var sleeves = [];
var shoulders;
var dress = (look = NOTHING, cap = 0) => {
  for (const key in dressed)
    delete dressed[key];
  sleeves = [];
  shoulders = undefined;
  if (isSameLook(look, NOTHING))
    return;
  const hasNightcap = look.hat === "nightcap";
  const gone = hasNightcap ? 0 : Math.min(1, cap / 0.8);
  const { garment, extra, hat, line, view, mouth, isCovered, isSealed, its, held, tall, low, top } = (gone < 1 ? hatted : hatless)(look);
  Object.assign(dressed, { isCovered, isSealed, isTied: extra?.isTied === true, hasNightcap, ...view && { view }, ...mouth !== undefined && { mouth }, ...held && { held } });
  let floor;
  dressed.arm = (x, y, isRight) => {
    const { length } = paint.parts;
    if (!isRight)
      floor = y;
    garment?.arm?.(x, y, isRight);
    if (paint.parts.length > length)
      sleeves.push([length, paint.parts.length - length]);
  };
  dressed.hang = (x, y, isRight) => drawnBy(() => garment?.arm?.(20, 20, isRight)).forEach(([left, top, w, h, color]) => put(x + half((top - 20) * 1.25), y + (isRight ? left - 21 : 24 - left - w), half(h * 1.25), w, color));
  const { face, over } = extra ?? {};
  if (face !== undefined) {
    dressed.beard = beardOf(face);
    dressed.face = (left, y, gap) => {
      const apart = Number.isInteger(gap) ? gap : Math.round(left + gap) - Math.round(left);
      lined(() => face(staysOn(face, Math.round(left), apart), Math.round(y), apart), line);
    };
  }
  if (over !== undefined)
    dressed.over = () => over(paint.head[0], paint.head[1], floor ?? paint.head[1] + 8);
  const draw = (x, y) => {
    if (hat === undefined)
      return;
    const room = y + half(paint.drop);
    if (gone > 0) {
      within(x - 12, y - HEIGHT, x + 36, y, () => hat.draw(x, y + Math.round(tall * gone)));
      within(x - 12, y, x + 36, y + Math.round(low * (1 - gone)), () => hat.draw(x, y));
    } else if (room < tall)
      squash(x, y, its, room);
    else
      hat.draw(x, y);
  };
  if (top !== undefined)
    dressed.hat = { x: 0, y: 0, draw, ...top };
  dressed.body = (x, y, h) => {
    const left = x + half(paint.origin);
    shoulders = [y + COLLAR3 + half(paint.drop), left, left + 24 + paint.wider];
    if (paint.lid !== undefined)
      floor = paint.lid;
    if (garment !== undefined)
      cutFor(x, () => garment.body(x, y, h));
    if (extra?.body !== undefined)
      cutFor(x, () => lined(() => extra.body?.(x, y, h), line));
    const on = x + Math.round(paint.wider / 2);
    if (dressed.hat !== undefined)
      Object.assign(dressed.hat, { x: on, y });
    draw(on, y);
    dressed.over?.();
  };
};
var sew = () => {
  if (shoulders === undefined)
    return;
  const [high, left, right] = shoulders;
  for (const [at, count] of sleeves.reverse()) {
    const [x, y, w, h, color] = paint.parts[at] ?? [0, HEIGHT, 0, 0, CLAY];
    const from = Math.max(x < left ? x : right, 0);
    const wide = (x < left ? left : x + w) - from;
    const long = Math.min(HEIGHT, high) - (y + h);
    if (long <= 0 || wide <= 0)
      continue;
    const more = [[from, y + h, wide, long, color]];
    const white = paint.parts.slice(at, at + count).find((part) => part[4] === PAPER);
    if (color === LINE && white !== undefined)
      more.push([from + (x < left ? 0.5 : 0), y + h - 0.5, wide - 0.5, long + 0.5, PAPER]);
    const [stripe, next] = paint.parts.slice(at, at + count).filter((part) => part[2] === w && part[3] === 1);
    if (stripe !== undefined && next !== undefined && next[1] > stripe[1]) {
      const apart = next[1] - stripe[1];
      for (let row = next[1] + apart;row < y + h + long; row += apart)
        if (row >= y + h)
          more.push([from, row, wide, 1, stripe[4]]);
    }
    paint.parts.splice(at + count, 0, ...more);
  }
  sleeves = [];
};

// vendor/busy-clawd/hooks/arrivals.ts
var arc = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
var along = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)));
var tallest = () => dressed.hat?.tall ?? 0;
var hidden = () => 20 + tallest();
var him = ({ down = 0, squash = 0, arms = 0, wave = 0, look = "open", ex = 0, ey = 0 } = {}) => {
  paint.drop += down;
  legs(12, 44);
  stub(8, 36 - arms + squash);
  stub(35, 36 - arms - wave + squash, true);
  body(12, 28 + squash, 16 - squash);
  eyes(16 + ex, 32 + squash + ey, look, 14);
  paint.drop -= down;
};
var popsUp = (t) => ({ down: hidden() * (1 - ease(t, 0, 7)) - 4 * arc(t, 5, 13), squash: 3 * arc(t, 12, 18) });
var PEEKING = 11;
var climbsUp = (t) => {
  const grip = 3 * ease(t, 0, 4) * (1 - along(t, 33, 36));
  if (t >= 9) {
    const hop = 3 * arc(t, 34, 43);
    const down = t < 32 ? hidden() - (hidden() - PEEKING) * ease(t, 9, 14) : PEEKING * (1 - ease(t, 32, 39)) - hop;
    const squash = 3 * arc(t, 42, 49) + 1.5 * arc(t, 28, 33);
    const [ex, look] = [t >= 16 && t < 22 ? -3 : t >= 24 && t < 30 ? 3 : 0, t >= 22 && t < 24 ? "shut" : "open"];
    if (t > 33)
      him({ down, squash, arms: hop, ex, look });
    else {
      paint.drop += down;
      body(12, 28 + squash, 16 - squash);
      eyes(16 + ex, 32 + squash, look, 14);
      paint.drop -= down;
    }
  }
  if (grip > 0)
    [6, 37].forEach((x) => r(x, 48 - grip, 5, 3, HAND));
};
var dropsIn = (t) => {
  him({ down: t < 9 ? -50 * (1 - along(t, 0, 9) ** 2) : -5 * arc(t, 14, 22), squash: 6 * arc(t, 8, 15) + 2.5 * arc(t, 21, 27), arms: t < 9 ? 5 : 0, look: t >= 9 && t < 15 ? "shut" : "open" });
  const late = t - 9;
  if (late < 0 || late > 7)
    return;
  for (const side of [-1, 1]) {
    r(24 + side * (17 + late * 1.3) - 1, 46 - late * 0.35, late < 3 ? 2 : 1, late < 3 ? 2 : 1, LINE);
    r(24 + side * (14 + late * 0.7) - 1, 44 - late * 0.7, 1, 1, LINE);
  }
};
var switchesOn = (t) => {
  if (t < 8) {
    const wide = 2 + 30 * ease(t, 2, 7);
    return r(24 - wide / 2, 36, wide, 1, PAPER);
  }
  const open = ease(t, 8, 14);
  const [top, low] = [36 - (8 + tallest()) * open, 37 + 11 * open];
  within(-12, top, 84, low, () => him({ look: t < 21 || t >= 25 && t < 27 ? "shut" : "open" }));
  if (open < 1)
    [top, low - 1].forEach((y) => r(8, y, 32, 1, PAPER));
};
var comesInALift = (t) => {
  const up = ease(t, 0, 12) * (1 - ease(t, 44, 56));
  const [low, open] = [44 * (1 - up), ease(t, 18, 27)];
  const lift = (draw) => {
    paint.drop += low;
    draw();
    paint.drop -= low;
  };
  lift(() => {
    r(2, 4, 44, 44, GRAY);
    r(5, 9, 38, 39, INK);
    r(20, paint.isCoarse ? 4 : 5, 8, paint.isCoarse ? 5 : 2, t < 13 ? RED : GREEN);
  });
  const door = Math.round(19 * (1 - open));
  if (door === 0)
    him({ look: t >= 29 && t < 31 ? "shut" : "open", arms: 4 * arc(t, 32, 42) });
  else
    within(5 + door, -20, 43 - door, 60, () => him());
  if (door > 0) {
    lift(() => {
      r(5, 9, door, 39, PALE);
      r(43 - door, 9, door, 39, PALE);
      if (door > 2)
        [4 + door, 43 - door].forEach((x) => r(x, 9, 1, 39, LINE));
    });
  }
};
var popsUpAndWaves = (t) => {
  const up = ease(t, 13, 17) * (1 - ease(t, 34, 38));
  him({ ...popsUp(t), wave: up * (9 + 1.5 * Math.sin((t - 15) * 0.9)), look: up > 0.5 ? "happy" : "open" });
};
var springsUp = (t) => {
  const x = paint.isCoarse && t >= 33.75 ? 0 : (hidden() + 1) * Math.exp(-t / 12) * Math.cos(Math.PI * t / 7.5);
  const up = x < 0 ? Math.min(11, -x) : 0;
  if (up > 1)
    for (let y = 0;y < up + 1; y += 2)
      r(19 + y / 2 % 2 * 2, 47 - y, 8, 1, y % 4 === 0 ? GRAY : LINE);
  him({ down: t <= 7 && x > 0 ? x : -up, squash: t > 7 && x > 0 ? Math.min(6, x) : 0, arms: Math.min(6, up * 0.8), look: up > 5 ? "happy" : "open" });
};
var sprouts = (t) => {
  const down = hidden() * (1 - ease(t, 22, 31)) - 3 * arc(t, 28, 38);
  const squash = 2.5 * arc(t, 37, 43);
  const small = 1 - ease(t, 47, 53);
  if (t > 21)
    him({ down, squash, ey: t > 38 && t < 47 ? -2 : 0, look: t > 45 && t < 48 ? "shut" : "open" });
  const foot = t > 21 ? Math.min(48, 28 + squash - tallest() + down) : 48;
  const tall = 7 * ease(t, 0, 7) * small;
  if (tall < 1)
    return;
  const sway = t > 12 && t < 23 ? Math.round(Math.sin(t * 0.9) * 1.2) : 0;
  r(23, foot - tall, 2, tall, GREEN);
  const wide = Math.round(5 * ease(t, 6, 12) * small);
  if (wide < 1)
    return;
  r(23 - wide + sway, foot - tall - 1, wide, 2, MINT);
  r(25 + sway, foot - tall - 2, wide, 2, GREEN);
  if (wide > 3 && !paint.isCoarse) {
    r(22 - wide + sway, foot - tall - 2, 2, 2, MINT);
    r(24 + wide + sway, foot - tall - 3, 2, 2, GREEN);
  }
};
var SLABS = [[44, 48], [40, 44], [36, 40], [32, 36], [-20, 32]];
var buildsUp = (t) => {
  if (t >= 27)
    return him({ squash: 2 * arc(t, 31, 37), look: t < 31 ? "shut" : "open" });
  SLABS.forEach(([top, low], i) => {
    const near = along(t, i * 5, i * 5 + 4);
    if (near === 0)
      return;
    const off = Math.round(-8 * (1 - near * near));
    paint.drop += off;
    within(-12, top, 84, low, () => him({ look: "shut" }));
    paint.drop -= off;
  });
};
var BOX = { side: "#c49a66", lid: "#a5784a", print: "#8f6a41" };
var isDelivered = (t) => {
  const up = 18 * ease(t, 0, 7) * (1 - ease(t, 42, 51));
  const rim = 48 - up;
  if (t >= 22) {
    const down = Math.round(hidden() * (1 - ease(t, 22, 29)) - 9 * ease(t, 26, 30) * (1 - ease(t, 42, 50)));
    const how = { down, squash: 2 * arc(t, 29, 35) + 2 * arc(t, 49, 55), look: t < 40 ? "happy" : "open" };
    if (up === 0)
      him(how);
    else {
      within(-12, -40, 84, Math.round(rim) - down, () => him(how));
      dress();
    }
  }
  if (up === 0)
    return;
  const shake = t > 9 && t < 20 ? Math.round(Math.sin(t * 1.7) * 1.4) : 0;
  if (t >= 21)
    [3, 38].forEach((x) => r(x, rim - 1, 7, 2, BOX.lid));
  else
    r(9 + shake, rim - 1, 30, 1, BOX.lid);
  r(10 + shake, rim, 28, up, BOX.side);
  r(10 + shake, rim, 28, 2, BOX.lid);
  r(22 + shake, rim, 4, 7, PAPER);
  r(14 + shake, rim + 11, 5, 1, BOX.print);
  r(14 + shake, rim + 13, 3, 1, BOX.print);
};
var LONG = 0.4;
var ARRIVE = {
  id: "arrive",
  title: "Turning up",
  when: "When a session starts, or is switched on again",
  mayBeNone: true,
  without: "He is simply there.",
  turns: [
    { id: "climb", name: "Climbs up", lasts: 51, draw: climbsUp },
    { id: "drop", name: "Drops in", lasts: 29, still: 11, draw: dropsIn },
    { id: "switch", name: "Switches on", lasts: 30, still: 11, draw: switchesOn },
    { id: "lift", name: "Comes up in a lift", lasts: 58, still: 24, share: LONG, draw: comesInALift },
    { id: "wave", name: "Pops up and waves", lasts: 40, still: 23, draw: popsUpAndWaves },
    { id: "spring", name: "Springs up", lasts: 44, still: 8, draw: springsUp },
    { id: "sprout", name: "Sprouts", lasts: 55, still: 34, share: LONG, draw: sprouts },
    { id: "build", name: "Builds up", lasts: 39, still: 17, draw: buildsUp },
    { id: "parcel", name: "Is delivered", lasts: 57, still: 32, share: LONG, draw: isDelivered }
  ]
};
var ARRIVALS = ARRIVE.turns;
var arrive = (which, t) => ARRIVALS[which]?.draw(t);

// vendor/busy-clawd/hooks/idles.ts
var PINK = "#ee8fb4";
var during = (t, from, to, soft = 4) => ease(t, from, from + soft) - ease(t, to - soft, to);
var wave = (t, period) => Math.sin(t / period * Math.PI * 2);
var isIn = (t, from, to) => t >= from && t < to;
var him2 = ({ look = "open", ex = 0, ey = 0, left = 0, right = 0, squash = 0, lean = 0, dx = 0, feet = [0, 0, 0, 0], slid = [0, 0, 0, 0], shoe, flat = 0, mouth } = {}) => {
  const { into } = paint;
  const at = (dx + lean) * into;
  const give = Math.round(squash * into);
  [2, 6, 16, 20].forEach((q, i) => {
    const x = 12 + dx * into + q + Math.round((slid[i] ?? 0) * into);
    const up = Math.round((feet[i] ?? 0) * into);
    r(x, 43, 2, 5 - up, CLAY);
    shoe?.(x, up);
  });
  const lies = flat * into;
  const to = (stands, down) => stands + (down - stands) * lies;
  const top = Math.round(to(28 + give, 40));
  if (lies > 0.5)
    [41, 45].forEach((y) => r(36 + at, y, (lies - 0.5) * 12, 2, CLAY));
  stub(8 + at, to(36 - left * into + give, 44));
  stub(to(35, 29) + at, to(36 - right * into + give, 44), true);
  body(12 + at, top, Math.round(to(44, 48)) - top);
  if (mouth !== undefined && dressed.isCovered !== true) {
    const [size, y] = mouth;
    r(24 - size / 2, dressed.mouth === undefined ? y : 28 + give + dressed.mouth - size, size, size, INK);
  }
  if (look !== "none")
    eyes(16 + at + ex * into, top + 4 - Math.round(2 * lies) + ey * into, into < 0.5 ? "open" : look, 14);
};
var thing = (draw, away = 24) => {
  const { drop } = paint;
  paint.drop += away * (1 - paint.into);
  draw();
  paint.drop = drop;
};
var mug = (x, y, t) => {
  times(2, (i) => {
    const u = (t + i * 8) % 16;
    if (u < 13 && y < 44)
      r(x + 1 + i * 2, y - 2 - u / 4, 1, 1, LINE);
  });
  const [left, top] = [Math.round(x), Math.round(y)];
  edge(left, top, 5, 5);
  edge(left + 5, top + 1, 1, 3);
  r(x, y, 5, 5, PAPER);
  r(x, y + 2, 5, 1, RED);
  r(x + 5, y + 1, 1, 3, PAPER);
};
var note = (x, y, isWhole) => {
  r(x, y + 4, 3, 2, LINE);
  if (!isWhole)
    return;
  r(x + 2, y, 1, 5, LINE);
  r(x + 3, y, 2, 1, LINE);
};
var turnedFace = (x, left, y, gap) => {
  const { turned } = paint;
  within(x, 0, x + 24, 48, () => dressed.face?.(left + turned, y, gap));
  const [from, to] = dressed.view ?? [0, 24];
  [left, left + gap].forEach((eye) => {
    const at = eye + turned;
    if (at >= x + Math.max(1, from) && at <= x - 2 + Math.min(23, to))
      r(at, y, 2, 4, INK);
  });
};
var turning = (slide, pose = {}) => {
  const dx = Math.round((pose.dx ?? 0) * paint.into);
  const high = 32 + Math.round((pose.squash ?? 0) * paint.into);
  paint.turned = Math.round(slide);
  him2({ ...pose, look: "none" });
  turnedFace(12 + dx, 16 + dx, high, 14);
  paint.turned = 0;
};
var walking = (t, isWalking) => {
  const up = (side) => isWalking && Math.floor(t / 2) % 2 === side ? 2 : 0;
  return [up(0), up(1), up(0), up(1)];
};
var [SETS_OFF, IS_BACK] = [12, 85];
var GLIDES = 0.78;
var crossings = (free) => free > 0 ? 2 : 6;
var crossing = (t, free) => {
  const all = Math.max(0, Math.min(IS_BACK - SETS_OFF, t - SETS_OFF)) / (IS_BACK - SETS_OFF) * crossings(free);
  const n = Math.min(crossings(free) - 1, Math.floor(all));
  return [n, all - n];
};
var moonwalkAt = (t, free) => {
  const [n, p] = crossing(t, free);
  const gone = ease(p, 0, GLIDES);
  return -(free > 0 ? Math.min(140, 12 + free) : 7) * (n % 2 === 0 ? gone : 1 - gone);
};
var twinkle = (x, y, isBig) => {
  r(x, y, 1, 1, PAPER);
  if (!isBig)
    return;
  r(x - 2, y, 2, 1, GOLD);
  r(x + 1, y, 2, 1, GOLD);
  r(x, y - 2, 1, 2, GOLD);
  r(x, y + 1, 1, 2, GOLD);
};
var [FELT, BAND] = ["#4a4a52", "#34343c"];
var fedora = (x, y) => {
  r(x + 5, y - 7, 6, 1, FELT);
  r(x + 13, y - 7, 6, 1, FELT);
  r(x + 4, y - 6, 16, 5, FELT);
  r(x + 11, y - 6, 2, 1, BAND);
  r(x + 4, y - 3, 16, 2, BAND);
  r(x - 2, y - 1, 28, 2, FELT);
  put(x - 2, y - 1, 6, 0.5, GRAY);
  put(x + 20, y - 1, 6, 0.5, GRAY);
};
var moonwalk = (t, free) => {
  const dx = moonwalkAt(t, free);
  const [n, p] = crossing(t, free);
  const isOff = isIn(t, SETS_OFF, IS_BACK);
  const isGliding = isOff && p < GLIDES;
  const faces = n % 2 === 0 ? 1 : -1;
  const has = during(t, 2, 108, 5) * paint.into;
  const steps = Math.abs(dx) / (free > 0 ? 9 : 3);
  const slides = Math.floor(steps) % 2;
  const by = steps % 1 < 0.5 ? 1 : -1;
  const foot = (side) => isGliding ? faces * (side === slides ? by : -by) : 0;
  const onToe = (side) => isGliding && side !== slides ? 1 : 0;
  const pose = during(t, IS_BACK, 110, 6);
  const right = 9 * pose;
  const squash = -2 * pose;
  const lean = isGliding ? faces * during(p, 0, GLIDES, 0.12) : 0;
  const it = {
    dx,
    lean,
    right,
    squash,
    ex: isGliding ? 3 * faces : 0,
    ey: isIn(t, 3, 11) ? 3 : 0,
    look: pose > 0.35 ? "happy" : "open",
    feet: pose > 0.6 ? [1, 1, 1, 1] : [onToe(0), onToe(1), onToe(0), onToe(1)],
    slid: [foot(0), foot(1), foot(0), foot(1)],
    shoe: (x, up) => {
      const high = Math.round(3 * has);
      if (high === 0)
        return;
      const toe = faces > 0 ? x : x - 1;
      if (high === 3)
        r(x, 45 - up, 2, 1, PAPER);
      r(x, 48 - Math.min(2, high) - up, 2, 2, GRAY);
      r(toe, 47, 3, 1, INK);
      if (high === 3)
        r(faces > 0 ? x + 2 : x - 1, 46, 1, 1, PALE);
    }
  };
  const high = 30 * Math.max(0, 1 - (t - 1) / 10, (t - 96) / 10);
  const gone = Math.acos(2 * paint.into - 1) / Math.PI;
  const isBehind = gone > 0 && high <= 10;
  const wear = () => {
    if (dressed.hat !== undefined || high >= 30)
      return;
    fedora(12 + Math.round((dx + lean) * paint.into), 28 + Math.round(squash * paint.into - high + (isBehind ? high + 9 : high - 30) * gone));
  };
  if (isBehind)
    wear();
  const spin = isOff && free > 0 && p >= GLIDES ? (p - GLIDES) / (1 - GLIDES) : 0;
  if (spin > 0)
    turning((spin < 0.5 ? spin * 48 : (spin - 1) * 48) * faces * paint.into, it);
  else
    him2(it);
  if (!isBehind)
    wear();
  const wide = Math.round(4 * has);
  if (wide === 0)
    return;
  const { into } = paint;
  const x = 41 - wide + Math.round((dx + lean) * into);
  const y = 36 - Math.round(right * into) + Math.round(squash * into);
  edge(x, y - 1, wide, 5);
  r(x, y - 1, wide, 5, PAPER);
  if (wide < 4)
    return;
  const glint = Math.floor(t / 2);
  r(x + pick([0, 2, 1, 3], glint), y + pick([0, 2, 3, 1], glint), 1, 1, BLUE);
  r(x + pick([3, 1, 2, 0], glint), y + pick([2, 0, 1, 3], glint), 1, 1, GOLD);
  if (into === 1 && (isIn(t, 8, 11) || isIn(t, 92, 96)))
    twinkle(x + 3, y - 3, isIn(t, 9, 10) || isIn(t, 93, 95));
};
var [TRIPS, LANDS, GETS_UP, GOES_HOME] = [23, 32, 43, 80];
var tripsFrom = (free) => free > 0 ? 2 : 15;
var tripAt = (t, free) => {
  const from = tripsFrom(free);
  const far = free > 0 ? Math.min(70, 1 + free) : 4;
  const lurch = (free > 0 ? 8 : 5) * (1 - (1 - Math.max(0, Math.min(1, (t - TRIPS) / 7))) ** 2);
  const walked = 1 - (1 - Math.min(1, Math.max(0, t - from) / (TRIPS - from))) ** 1.2;
  return -(far * walked + lurch) * (1 - ease(t, GOES_HOME, 107));
};
var flatAt = (t) => {
  const fall = Math.max(0, Math.min(1, (t - LANDS + 4) / 4)) ** 2;
  const bounce = isIn(t, LANDS, LANDS + 3) ? 0.2 * Math.sin((t - LANDS) / 3 * Math.PI) : 0;
  return (fall - bounce) * (1 - ease(t, GETS_UP, GETS_UP + 7));
};
var trip = (t, free) => {
  const dx = tripAt(t, free);
  const isStumbling = isIn(t, TRIPS, LANDS - 2);
  const over = ease(t, TRIPS - 1, TRIPS + 3) - ease(t, LANDS - 3, LANDS);
  const flail = isStumbling ? 3 * wave(t, 2.5) * over : 0;
  const ex = isIn(t, 1, TRIPS) ? -3 : isIn(t, 54, 60) ? -3 : isIn(t, 61, 67) ? 3 : isIn(t, 69, 75) ? 3 : isIn(t, GOES_HOME - 1, 107) ? 3 : 0;
  if (t >= GOES_HOME) {
    [80, 91].forEach((from, i) => {
      const u = t - from;
      if (u > 0 && u < 14 && paint.into > 0.5)
        note(41 + dx * paint.into + i * 2 + wave(u, 9), 29 - u * 0.7, u > 1.5 && u < 12.5 && paint.into === 1);
    });
  }
  him2({
    dx,
    ex,
    ey: isStumbling ? 2 : isIn(t, 69, 75) ? 3 : isIn(t, 81, 105) ? -1 : 0,
    look: isIn(t, LANDS - 1, GETS_UP - 4) || isIn(t, 60, 61) || isIn(t, 67, 69) ? "shut" : isIn(t, 75, 79) ? "happy" : "open",
    lean: -3 * over,
    squash: 4 * over - 2 * during(t, 49, 55, 2),
    left: 9 * over + flail,
    right: 9 * over - flail,
    slid: [0, 0, 0, isStumbling ? -1 : 0],
    feet: isStumbling ? [0, 0, 3 - Math.floor(t) % 2 * 2, 3] : walking(t, isIn(t, tripsFrom(free), TRIPS) || isIn(t, 81, 106)),
    flat: flatAt(t)
  });
  if (isIn(t, LANDS, LANDS + 6) && paint.into === 1) {
    const u = (t - LANDS) / 6;
    const size = u > 0.6 ? 1 : 2;
    [[-1, 5, 3], [-1, 9, 7], [1, 5, 4], [1, 9, 8]].forEach(([side, out, up]) => r(24 + dx + side * (19 + out * u * 0.4) - (side < 0 ? size : 0), 45 - up * Math.sin(u * 2.4), size, size, LINE));
  }
};
var IDLES = [
  { id: "around", name: "Looks around", lasts: 36, still: 8, draw: (t) => him2({ ex: isIn(t, 3, 13) ? -3 : isIn(t, 17, 30) ? 3 : 0, look: isIn(t, 14, 16) ? "shut" : "open" }) },
  { id: "box", name: "Looks at the message box", lasts: 30, draw: (t) => him2({ ey: 3 * during(t, 2, 26), look: isIn(t, 13, 15) ? "shut" : "open" }) },
  {
    id: "yawn",
    name: "Yawns",
    lasts: 34,
    draw: (t) => {
      const open = during(t, 4, 26, 7);
      him2({ look: open > 0.25 ? "shut" : "open", squash: -1.6 * open, left: 2 * open, right: 2 * open, mouth: [Math.round(open * paint.into * 5), 37 - open * 1.5] });
    }
  },
  {
    id: "stretch",
    name: "Stretches",
    lasts: 36,
    draw: (t) => {
      const up = during(t, 3, 30, 8);
      him2({ look: up > 0.4 ? "shut" : "open", squash: -2.6 * up, left: 9 * up, right: 9 * up, lean: isIn(t, 13, 21) ? wave(t - 13, 8) : 0 });
    }
  },
  { id: "tap", name: "Taps his foot", lasts: 40, still: 18, draw: (t) => him2({ feet: [0, 0, 0, isIn(t, 4, 36) && Math.floor(t / 2) % 2 === 1 ? 2 : 0], ex: isIn(t, 12, 28) ? 2 : 0 }) },
  { id: "sway", name: "Sways", lasts: 48, still: 18, draw: (t) => him2({ lean: 2 * wave(t, 24), look: isIn(t, 6, 42) ? "shut" : "open" }) },
  {
    id: "hum",
    name: "Hums a tune",
    lasts: 56,
    still: 24,
    draw: (t) => {
      him2({ look: isIn(t, 5, 50) ? "shut" : "open", squash: isIn(t, 4, 50) ? Math.max(0, wave(t, 6)) : 0 });
      [6, 20, 34].forEach((from, i) => {
        const u = t - from;
        if (u > 0 && u < 20 && paint.into > 0.5)
          note(41 + i * 3 + wave(u, 12), 30 - u * 0.65, u > 1.5 && u < 18.5 && paint.into === 1);
      });
    }
  },
  { id: "wave", name: "Waves", lasts: 30, still: 16, draw: (t) => him2({ look: isIn(t, 4, 26) ? "happy" : "open", right: 7 * during(t, 2, 27) + (isIn(t, 6, 23) ? 2 * wave(t, 5) : 0) }) },
  {
    id: "coffee",
    name: "Has a coffee",
    lasts: 80,
    draw: (t) => {
      const has = during(t, 0, 78, 5);
      const sip = during(t, 18, 34, 6) + during(t, 50, 64, 6);
      him2({ look: sip > 0.7 ? "shut" : "open", right: sip - has });
      const x = 38 - sip * 14;
      const y = 48 - has * 13 - sip;
      thing(() => {
        mug(x, y, t);
        hand(x + 5, y + 1);
      });
    }
  },
  {
    id: "book",
    name: "Reads a little book",
    lasts: 100,
    draw: (t) => {
      const y = 49 - 9 * during(t, 0, 98, 6);
      him2({ ey: isIn(t, 2, 96) ? 1 : 0, ex: isIn(t, 2, 96) ? Math.round(wave(t, 26) * 2) : 0 });
      thing(() => {
        r(15, y - 1, 18, 9, RED);
        r(16, y - 1, 7.6, 8, PAPER);
        r(25, y - 1, 8, 8, PAPER);
        times(3, (i) => {
          r(17, y + 1 + i * 2, 5, 1, LINE);
          r(26, y + 1 + i * 2, pick([5, 4, 5], i), 1, LINE);
        });
        [34, 68].forEach((from) => {
          const u = ease(t, from, from + 7);
          if (u > 0 && u < 1)
            r(24 + Math.min(0, 8 - u * 16), y - 2, Math.abs(8 - u * 16), 9, PALE);
        });
        hand(12, y + 2);
        hand(32, y + 2);
      });
    }
  },
  {
    id: "butterfly",
    name: "Meets a butterfly",
    lasts: 100,
    draw: (t) => {
      const come = ease(t, 0, 34);
      const go = ease(t, 66, 98);
      const flutter = 2 * (1 - during(t, 30, 70));
      const tall = dressed.hat?.over(9, 14) ?? 0;
      const x = 66 - come * 43 - go * 26 + wave(t, 13) * flutter;
      const y = -7 + come * (31 - tall) - go * (33 - tall) + wave(t, 9) * flutter;
      const isResting = come >= 1 && go <= 0 && paint.into === 1;
      him2({ ex: isIn(t, 1, 97) && x > 34 ? 3 : 0, ey: isIn(t, 1, 97) ? -2 : 0, look: isIn(t, 46, 60) ? "happy" : "open" });
      const wing = Math.floor((t + 9 * (1 - paint.into)) / (isResting ? 6 : 1.5)) % 2 === 0 ? 2 : 1;
      thing(() => {
        r(x - wing, y, wing, 3, BLUE);
        r(x + 1, y, wing, 3, BLUE);
        r(x, y, 1, 4, PALE);
      }, -30);
    }
  },
  {
    id: "sit",
    name: "Sits down for a bit",
    lasts: 96,
    draw: (t) => {
      const down = Math.round(4 * during(t, 2, 92, 7) * paint.into);
      if (down === 0)
        return him2();
      legs(12, 44);
      stub(8, 35 + down);
      stub(35, 35 + down, true);
      body(12, Math.min(31, 28 + down), down === 4 ? 17 : 16);
      if (down === 4) {
        r(14, 46, 5, 2, HAND);
        r(29, 46, 5, 2, HAND);
      }
      eyes(16 + (isIn(t, 30, 50) ? -2 : isIn(t, 58, 74) ? 2 : 0) * paint.into, Math.min(35, 32 + down), "open", 14);
    }
  },
  {
    id: "stroll",
    name: "Goes for a little stroll",
    lasts: 84,
    still: 16,
    draw: (t) => {
      const dx = -12 * ease(t, 2, 28) + 12 * ease(t, 48, 74);
      const isWalking = isIn(t, 3, 27) || isIn(t, 49, 73);
      const step = paint.into < 1 && dx !== 0 ? Math.floor(paint.into * 8) % 2 : isWalking ? Math.floor(t / 2) % 2 : -1;
      const up = (side) => step === side ? 2 : 0;
      him2({ dx, ex: isIn(t, 1, 30) ? -3 : isIn(t, 46, 75) ? 3 : 0, feet: [up(0), up(1), up(0), up(1)] });
    }
  },
  {
    id: "sneeze",
    name: "Sneezes",
    lasts: 40,
    still: 21,
    draw: (t) => {
      const breath = ease(t, 3, 17) - ease(t, 17.5, 18.5);
      const burst = ease(t, 17.5, 18.5) - ease(t, 19, 23);
      him2({ look: isIn(t, 7, 23) || isIn(t, 28, 30) ? "shut" : "open", squash: -1.6 * breath + 3 * burst, lean: -2 * breath + 2 * burst });
      if (isIn(t, 18, 27) && paint.into > 0.5 && dressed.isSealed !== true)
        times(4, (i) => r(40 + (t - 18) * (1 + i * 0.35), 36 + (i - 1.5) * (t - 17) * 0.4, 1, 1, PALE));
    }
  },
  {
    id: "balance",
    name: "Balances on one side",
    lasts: 56,
    draw: (t) => {
      const up = during(t, 3, 52, 6);
      him2({ feet: [3 * up, 3 * up, 0, 0], lean: 2 * up + during(t, 9, 46) * wave(t - 11, 11), left: 3 * up + up * wave(t, 11), right: 3 * up - up * wave(t, 11), ey: up > 0.5 ? 1 : 0 });
    }
  },
  {
    id: "ball",
    name: "Bounces a ball",
    lasts: 72,
    still: 39,
    draw: (t) => {
      const p = t % 9 / 9;
      const has = during(t, 0, 72, 4);
      const y = 45 - 13 * 4 * p * (1 - p) * has;
      const isAt = isIn(t, 1, 71);
      him2({ ex: isAt ? 3 : 0, ey: isAt && y > 38 ? 2 : 0, right: (isIn(p, 0.3, 0.7) ? 1 : -2) * has });
      thing(() => {
        const at = 3.5 * (1 - during(t, 0, 72, 2));
        r(42 + 14 * (1 - has), y + at, 3, 3, RED);
        r(42 + 14 * (1 - has), y + at, 1, 1, PINK);
      });
    }
  },
  {
    id: "sprout",
    name: "Watches a sprout grow",
    lasts: 110,
    still: 75,
    draw: (t) => {
      const tall = Math.round(9 * ease(t, 6, 60) * (1 - ease(t, 98, 109)) * paint.into);
      const isAt = isIn(t, 2, 108);
      const isGlad = isIn(t, 66, 90);
      him2({ ex: isGlad ? 2 : isAt ? 3 : 0, ey: isIn(t, 10, 60) ? 2 : isAt ? 1 : 0, look: isGlad ? "happy" : "open" });
      r(46, 48 - tall, 1, tall, GREEN);
      if (tall > 3)
        r(47, 48 - tall + 2, 2, 1, GREEN);
      if (tall > 5)
        r(44, 48 - tall + 4, 2, 1, GREEN);
      if (tall > 7) {
        r(45, 47 - tall, 3, 3, GOLD);
        r(46, 48 - tall, 1, 1, HAND);
      }
    }
  },
  {
    id: "music",
    name: "Listens to music",
    lasts: 84,
    draw: (t) => {
      const on = during(t, 0, 83, 8) * paint.into;
      const nod = isIn(t, 9, 74) ? Math.max(0, wave(t - 9, 7)) * 1.4 : 0;
      const y = 27 + Math.round(nod * paint.into) + 23 * (1 - on);
      const headphones = () => {
        r(12, y - 1, 24, 2, GRAY);
        r(10, y, 2, 4, GRAY);
        r(36, y, 2, 4, GRAY);
        r(9, y + 3, 4, 6, PALE);
        r(35, y + 3, 4, 6, PALE);
      };
      const { hat } = dressed;
      const has = hat?.isOnEars !== true;
      if (has && on < 1)
        headphones();
      him2({ look: isIn(t, 7, 77) ? "shut" : "open", squash: nod, feet: [0, 0, 0, nod > 0.7 ? 1 : 0] });
      if (!has || on < 1)
        return;
      headphones();
      hat?.draw(hat.x, hat.y);
      dressed.over?.();
    }
  },
  {
    id: "leaf",
    name: "Catches a leaf on his head",
    lasts: 84,
    draw: (t) => {
      const fall = Math.min(1, t / 36);
      const slip = Math.max(ease(t, 58, 72), 1 - paint.into);
      const isDown = fall >= 1;
      const tall = dressed.hat?.over(11, 15) ?? 0;
      const side = dressed.hat === undefined ? 1 : -1;
      him2({ ey: isIn(t, 1, 34) ? -2 : 0, ex: t < 34 ? Math.round(wave(t, 18) * 2) : isIn(t, 58, 80) ? 3 * side : 0, lean: isIn(t, 52, 60) ? wave(t, 4) : 0, look: isIn(t, 37, 40) ? "shut" : "open" });
      const x = 23 + slip * (side > 0 ? 18 : -20) + (isDown ? 0 : wave(t, 18) * 6 * (1 - slip));
      const high = -3 + fall * (29 - tall);
      const y = high + slip * slip * (46 - high) + 4 * Math.max(ease(t, 74, 82), ease(slip, 0.9, 1) * (paint.into < 1 ? 1 : 0));
      r(x, y, 4, 2, GOLD);
      r(x + 1, y - 1, 2, 1, GOLD);
    }
  },
  {
    id: "peek",
    name: "Hides, then peeks",
    lasts: 60,
    still: 36,
    draw: (t) => {
      const tall = dressed.hat?.tall ?? 0;
      const under = ((19 + tall) * during(t, 2, 56, 6) - (9 + tall) * during(t, 14, 46, 6)) * paint.into;
      paint.drop += under;
      him2({ ex: isIn(t, 18, 28) ? -3 : isIn(t, 31, 42) ? 3 : 0, look: isIn(t, 28, 31) ? "shut" : "open" });
      paint.drop -= under;
    }
  },
  {
    id: "scratch",
    name: "Scratches his head",
    lasts: 36,
    draw: (t) => him2({ right: 9 * during(t, 2, 32) + (isIn(t, 7, 27) ? 1.5 * wave(t, 3) : 0), ex: isIn(t, 5, 28) ? 2 : 0, ey: isIn(t, 5, 28) ? -2 : 0 })
  },
  {
    id: "turn",
    name: "Turns round",
    lasts: 60,
    draw: (t) => {
      const slide = (t < 8 ? ease(t, 2, 8) * 7 : t > 46 ? -7 * (1 - ease(t, 46, 53)) : 24) * paint.into;
      turning(slide, { lean: isIn(t, 14, 40) ? wave(t, 13) : 0 });
    }
  },
  {
    id: "bubble",
    name: "Blows a bubble",
    lasts: 60,
    still: 40,
    draw: (t) => {
      const size = Math.round((1 + 8 * ease(t, 8, 40)) * paint.into);
      const isPopped = t >= 42;
      const mouth = dressed.mouth === undefined ? 40 : 26 + dressed.mouth;
      him2({ ey: isIn(t, 14, 42) ? 1 : 0, look: isIn(t, 42, 46) || isIn(t, 50, 52) ? "shut" : "open" });
      if (dressed.isSealed === true)
        return;
      if (isIn(t, 7, 42)) {
        r(24 - size / 2, mouth - size / 2, size, size, PINK);
        if (size > 4)
          r(24 - size / 2 + 1, mouth - size / 2 + 1, 1, 1, PAPER);
      } else if (isPopped && t < 47)
        times(4, (i) => r(23 + pick([-1, 1, -1, 1], i) * (t - 38), mouth - 1 + pick([-1, -1, 1, 1], i) * (t - 39) * 0.7, 1, 1, PINK));
    }
  },
  {
    id: "sweep",
    name: "Sweeps up",
    lasts: 80,
    draw: (t) => {
      const has = during(t, 0, 78, 6);
      const sweep = isIn(t, 10, 70) ? wave(t, 10) * 3 : 0;
      const y = 48 - 21 * has;
      const isAt = isIn(t, 2, 76);
      him2({ ex: isAt ? 3 : 0, ey: isAt ? 2 : 0, right: has });
      thing(() => {
        r(42 + sweep * 0.4, y, 1, 16, HAND);
        r(40 + sweep, y + 16, 6, 2, GRAY);
        r(39 + sweep, y + 18, 8, 3, GOLD);
        hand(39 + sweep * 0.3, y + 8);
      });
      if (isIn(t, 10, 66) && paint.into > 0.5)
        times(3, (i) => r(50 + i * 3 + (t + i * 5) % 10 * 0.6, 46 - (t + i * 3) % 10 * 0.3, 1, 1, LINE));
    }
  },
  { id: "moonwalk", name: "Moonwalks", lasts: 110, still: 94, draw: moonwalk, at: moonwalkAt },
  { id: "trip", name: "Trips over nothing", lasts: 110, still: 34, draw: trip, at: tripAt },
  {
    id: "shiver",
    name: "Shivers",
    lasts: 44,
    still: 16,
    draw: (t) => {
      const cold = during(t, 3, 40, 5);
      him2({ lean: 1.5 * wave(t, 2.5) * cold, squash: 1.6 * cold, left: 3 * cold, right: 3 * cold, look: isIn(t, 6, 36) ? "shut" : "open" });
    }
  }
];

// vendor/busy-clawd/hooks/minis.ts
var COLLAR4 = 5;
var hat2 = (low, ...rows) => {
  const draw = picture(...rows);
  return (x, top) => draw(x - 1, top + low - rows.length);
};
var clothes2 = (...rows) => {
  const draw = picture(...rows);
  return (x, top) => draw(x, top + COLLAR4);
};
var SMALL_HATS = {
  santa: hat2(1, ".......rrr....", ".....rrrrrr...", "....rrrrr.ww..", "....rrrrr.ww..", "..wwwwwwwwww.."),
  year: hat2(1, ...smallYearBand(YEAR)),
  nightcap: hat2(2, "...bbbbbb.....", "..bbbbbbbbb...", ".bbbbbbbbbbb..", "bbbbbbbbbbbb..", "bbWWWWWWWWWWWW", "ww............", "ww............"),
  clock: hat2(1, "...rr....rr...", "....oooooo....", "...oWWkkWWo...", "...oWWWkWWo...", "....oooooo....")
};
var SUIT2 = clothes2("nnnWWWWWWnnn", "nnnnWrrWnnnn", "nnnnnrrnnnnn", "nnnnnrrnnnnn", "nnnnnnnnnnnn", "nnnnnnnnnnnn");
var OPEN_SUIT = clothes2("nnnWWWWWWnnn", "nnnnWWWWnnnn", "nnnnnWWnnnnn", "nnnnnnnnnnnn", "nnnnnnnnnnnn", "nnnnnnnnnnnn");
var SMALL_SLEEVES = { suit: sleeve("n") };
var officeSuit = (suit) => {
  const rows = ["jjlWWttWWljj", "jjllWttWlljj", "jjjlWttWljjj", "jjjjlttljjjj", "jjjjjlljjjjj", "jjjjjjjjjjjj"];
  const [tied, open] = [pictureIn(rows, inksOf(suit)), pictureIn(rows, inksOf(suit, true))];
  return (x, top) => (dressed.isTied === true ? open : tied)(x, top + COLLAR4);
};
var SMALL_CLOTHES = {
  suit: (x, top) => (dressed.isTied === true ? OPEN_SUIT : SUIT2)(x, top),
  ...Object.fromEntries(Object.entries(SUITS).map(([id, suit]) => [id, officeSuit(suit)])),
  hivis: clothes2("LLyLxxxxLyLL", "LLyLLLLLLyLL", "yyyyyyyyyyyy", "LLyLLLLLLyLL", "LLyLLLLLLyLL", "LLyLLLLLLyLL"),
  sheriff: clothes2("TTThhhhTToTT", "TTThhhhToooT", "TTThhhhToToT", "TTThhhhTTTTT", "TTThhhhTTTTT", "TTThhhhTTTTT"),
  hawaii: clothes2("qqqqxxxxqqqq", "qWqqqqqqqoqq", "qqqqoqqqqqqq", "qqqqqqqWqqqq", "qqqqqqqqqqqq", "qqWqqqqqqoqq"),
  breton: clothes2("WWWWWWWWWWWW", "nnnnnnnnnnnn", "WWWWWWWWWWWW", "nnnnnnnnnnnn", "WWWWWWWWWWWW", "nnnnnnnnnnnn"),
  christmas: clothes2("rrrrrrrrrrrr", "WrWrWrWrWrWr", "rrrrrrrrrrrr", "gggggggggggg", "rrrrrrrrrrrr", "rrrrrrrrrrrr"),
  football: clothes2("uuuuxxxxuuuu", "uuuWuWWWuuuu", "uuuWuWuWuuuu", "uuuWuWWWuuuu", "uuuuuuuuuuuu", "uuuuuuuuuuuu"),
  pyjamas: clothes2(...Array(6).fill("bpbpbppbpbpb"))
};
var helmet = (x, top, color) => {
  r(x + 2, top - 5, 8, 2, color);
  r(x, top - 3, 12, 6, color);
};
var COARSE_HATS = {
  helmet: (x, top) => helmet(x, top, "#f9d74c"),
  foreman: (x, top) => helmet(x, top, WHITISH),
  welder: (x, top) => {
    r(x, top - 5, 12, 4, "#f9d74c");
    r(x, top - 1, 12, 4, "#62b96c");
  },
  year: (x, top) => {
    [0, 8].forEach((q) => r(x + q, top - 11, 4, 6, GOLD));
    r(x, top - 5, 12, 6, "#4d5162");
  },
  nightcap: (x, top) => {
    r(x + 2, top - 9, 8, 4, BLUE);
    r(x, top - 5, 12, 4, BLUE);
    r(x - 2, top - 5, 2, 8, BLUE);
    r(x - 2, top + 3, 2, 4, PAPER);
    r(x, top - 1, 12, 4, PAPER);
  },
  clock: (x, top) => {
    r(x, top - 5, 12, 6, GOLD);
    r(x + 4, top - 5, 4, 6, PAPER);
    [0, 8].forEach((q) => r(x + q, top - 9, 4, 4, RED));
  }
};
var wings = (...rows) => {
  const [left, right] = [picture(...rows), picture(...rows.map((row) => [...row].reverse().join("")))];
  return (x, top) => onMini(x, top, () => {
    left(-(rows[0]?.length ?? 0), 0);
    right(24, 0);
  });
};
var nose2 = (...rows) => {
  const draw = picture(...rows);
  return (eye, y) => draw(eye + 4 - (rows[0]?.length ?? 0) / 2, y + 1);
};
var SMALL_ACCESSORIES = {
  wings: { body: wings("ww...", "wwww.", "wwwww", ".wwww", ".wwww", "..www") },
  bat: { body: wings("v.....", "vv..vv", "vvvvvv", "vvvvvv", "vvvvvv", "v.vv.v", "..v..v") },
  redNose: { face: nose2("rr", "rr") }
};
var HEAD = 24;
var gistOf = (draw) => {
  const pieces = drawnBy(() => onMini(0, HEAD, draw));
  const areas = new Map;
  pieces.forEach(([, , w, h, color]) => areas.set(color, (areas.get(color) ?? 0) + w * h));
  const [color = PAPER, other = color] = [...areas].sort(([, a], [, b]) => b - a).map(([one]) => one);
  return { color, other, isHood: pieces.some(([, y]) => y < HEAD) };
};
var find2 = (list, key) => key !== undefined && Object.hasOwn(list, key) ? list[key] : undefined;
var worn = (look = {}) => {
  const [hatOf, smallHat] = [find2(HATS, look.hat), find2(SMALL_HATS, look.hat)];
  const [clothesOf, smallClothes] = [find2(CLOTHES, look.clothes), find2(SMALL_CLOTHES, look.clothes)];
  const [thing, smallThing] = [find2(ACCESSORIES, look.accessory), find2(SMALL_ACCESSORIES, look.accessory)];
  if ([hatOf, smallHat, clothesOf, smallClothes, thing, smallThing].every((one) => one === undefined))
    return;
  const arm = clothesOf?.arm ?? find2(SMALL_SLEEVES, look.clothes);
  const line = lineAround(look.accessory, look.clothes, look.hat);
  return {
    arm: (x, y, isRight) => onMini(isRight ? x - 0.5 : x - 1, y, () => arm?.(0, 0, isRight)),
    side: (x, from, shoulder, isRight) => {
      if (arm === undefined || from >= shoulder)
        return;
      const [, , , , color = LINE] = drawnBy(() => arm(0, 0, isRight)).findLast(([, , w, h]) => w === 3 && h >= 3) ?? [];
      const long = shoulder - from;
      put(x, from, 1, long, color === PAPER ? LINE : color);
      if (color === PAPER)
        put(isRight ? x : x + 0.5, from - 0.5, 0.5, long + 0.5, PAPER);
    },
    body: (x, top, hem) => {
      const tall = (hem - top) * 2;
      if (paint.isCoarse) {
        const gist = clothesOf === undefined && smallClothes === undefined ? undefined : gistOf(() => smallClothes === undefined ? clothesOf?.body(0, 0, 18) : smallClothes(0, 0));
        if (gist?.isHood === true) {
          r(x, top - 3, 12, 5, gist.color);
          [0, 8].forEach((q) => r(x + q, top - 5, 4, 2, gist.color));
        }
        if (gist !== undefined)
          r(x + 4, top + COLLAR4, 4, 48 - top - COLLAR4, gist.isHood ? gist.other : gist.color);
        smallThing?.body?.(x, top);
        const coarseHat = find2(COARSE_HATS, look.hat) ?? smallHat;
        if (coarseHat !== undefined)
          coarseHat(x, top);
        else
          onMini(x, top, () => hatOf?.draw(0, 0, 0));
        return;
      }
      const { isTied = false } = dressed;
      dressed.isTied = thing?.isTied === true;
      if (smallClothes !== undefined)
        within(x, top, x + 12, hem, () => smallClothes(x, top));
      else
        onMini(x, top, () => clothesOf?.body(0, 0, tall));
      dressed.isTied = isTied;
      if (smallThing !== undefined)
        smallThing.body?.(x, top);
      else
        onMini(x, top, () => lined(() => thing?.body?.(0, 0, tall), line));
      if (smallHat !== undefined)
        smallHat(x, top);
      else
        onMini(x, top, () => hatOf?.draw(0, 0, 0));
      onMini(x, top, () => thing?.over?.(0, 0, 8));
    },
    face: (eye, y) => {
      if (paint.isCoarse)
        return;
      if (smallThing !== undefined)
        smallThing.face?.(eye, y);
      else
        onMini(eye, y, () => lined(() => thing?.face?.(0, 0, 14), line));
    }
  };
};
var miniLegs = (x, stride = 0) => {
  if (paint.isCoarse)
    [1, 9].forEach((q, i) => r(x + q, 45, 4, stride === i + 1 ? 1 : 3, CLAY));
  else
    [2, 4, 9, 11].forEach((q, i) => r(x + q, 45, 1, 3 - (stride > 0 && i % 2 === stride - 1 ? 1 : 0), CLAY));
};
var ownHat = (x, top, color) => {
  r(x + 4, top - 4, 4, 2, color);
  if (paint.isCoarse)
    r(x, top - 2, 12, 4, color);
  else
    r(x + 2, top - 2, 8, 2, color);
};

// vendor/busy-clawd/hooks/spent.ts
var GLYPHS = {
  0: [".##.", "#..#", "#..#", "#..#", "#..#", "#..#", ".##."],
  1: [".##.", "###.", ".##.", ".##.", ".##.", ".##.", "####"],
  2: [".##.", "#..#", "...#", "..#.", ".#..", "#...", "####"],
  3: ["###.", "...#", "...#", ".##.", "...#", "...#", "###."],
  4: ["#..#", "#..#", "#..#", "####", "...#", "...#", "...#"],
  5: ["####", "#...", "###.", "...#", "...#", "#..#", ".##."],
  6: [".##.", "#...", "#...", "###.", "#..#", "#..#", ".##."],
  7: ["####", "...#", "...#", "..#.", "..#.", ".#..", ".#.."],
  8: [".##.", "#..#", "#..#", ".##.", "#..#", "#..#", ".##."],
  9: [".##.", "#..#", "#..#", ".###", "...#", "...#", ".##."],
  ":": [".", ".", ".", "#", ".", "#", "."],
  A: [".##.", "#..#", "#..#", "####", "#..#", "#..#", "#..#"],
  D: ["###.", "#..#", "#..#", "#..#", "#..#", "#..#", "###."],
  E: ["####", "#...", "#...", "###.", "#...", "#...", "####"],
  F: ["####", "#...", "#...", "###.", "#...", "#...", "#..."],
  H: ["#..#", "#..#", "#..#", "####", "#..#", "#..#", "#..#"],
  I: ["###", ".#.", ".#.", ".#.", ".#.", ".#.", "###"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#..#", "##.#", "##.#", "#.##", "#.##", "#..#", "#..#"],
  O: [".##.", "#..#", "#..#", "#..#", "#..#", "#..#", ".##."],
  R: ["###.", "#..#", "#..#", "###.", "#.#.", "#..#", "#..#"],
  S: [".###", "#...", "#...", ".##.", "...#", "...#", "###."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#..#", "#..#", "#..#", "#..#", "#..#", "#..#", ".##."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"]
};
var piecesOf2 = (rows) => {
  const [wide, high] = [rows[0]?.length ?? 0, rows.length];
  const all = [];
  times(high, (y) => times(wide, (x) => times(high - y, (h) => times(wide - x, (w) => {
    if (rows.slice(y, y + h + 1).every((row) => !row.slice(x, x + w + 1).includes(".")))
      all.push([x, y, w + 1, h + 1]);
  }))));
  const left = new Set(rows.flatMap((row, y) => [...row.matchAll(/#/g)].map(({ index }) => y * wide + index)));
  const its = ([x, y, w, h]) => [...left].filter((dot) => dot % wide >= x && dot % wide < x + w && dot >= y * wide && dot < (y + h) * wide);
  const pieces = [];
  while (left.size > 0) {
    const best = all.reduce((one, other) => its(other).length > its(one).length ? other : one);
    its(best).forEach((dot) => left.delete(dot));
    pieces.push(best);
  }
  return pieces;
};
var known = new Map;
var glyphOf = (letter) => {
  const rows = GLYPHS[letter] ?? [];
  const one = known.get(letter) ?? { wide: rows[0]?.length ?? 0, pieces: piecesOf2(rows) };
  known.set(letter, one);
  return one;
};
var TIME_WIDE = 21;
var timeAt = (x, y, text, color) => {
  const glyphs = [...text].map(glyphOf);
  let left = x + Math.floor((TIME_WIDE - glyphs.reduce((sum, { wide }) => sum + wide + 1, -1)) / 2);
  glyphs.forEach(({ wide, pieces }) => {
    pieces.forEach(([a, b, w, h]) => put(left + a, y + b, w, h, color));
    left += wide + 1;
  });
};
var CLOCK = { wide: 25, tall: 12 };
var RINGS = 8;
var RINGS_EVERY = 13;
var QUIET = RINGS_EVERY + RINGS;
var isRinging = (rung) => rung !== undefined && rung < QUIET && rung % RINGS_EVERY < RINGS;
var DIM = "#3a4742";
var clock = ({ text, gone, up, rung }, x = 58) => {
  const { wide, tall } = CLOCK;
  const high = Math.round(tall * up);
  if (high <= 0)
    return;
  const rings = isRinging(rung);
  const beat = Math.floor((rung ?? 0) * 1.5) % 2;
  const [left, top] = [x + (rings ? beat / 2 : 0), 48 - high];
  const long = Math.round(TIME_WIDE * gone);
  if (paint.isCoarse) {
    r(x + 2, top - 4, 4, 4, LINE);
    r(x + 18, top - 4, 4, 4, LINE);
    r(x, top, 24, tall, PALE);
    r(x + 2, top + 4, 20, 4, INK);
    return r(x + 2, top + 4, Math.max(2, 20 * gone & ~1), 4, GOLD);
  }
  [4, wide - 8].forEach((q, i) => put(left + q, top - 1 - (rings && beat === i ? 0.5 : 0), 4, 1.5, GRAY));
  put(left, top, wide, tall, GRAY);
  put(left + 1, top + 1, wide - 2, tall - 2, INK);
  timeAt(left + 2, top + 2, text, PALE);
  put(left + 2, top + 10, TIME_WIDE, 1, DIM);
  if (long > 0)
    put(left + 2, top + 10, long, 1, GOLD);
  if (!rings)
    return;
  const u = (rung ?? 0) % RINGS_EVERY / RINGS;
  [2, 5, wide - 6, wide - 3].forEach((q, i) => put(x + q + half(i % 2 === 0 ? -u : u), top - 4 - half(2 * u), 1, 2, LINE));
};

// vendor/busy-clawd/hooks/bar.ts
var WOOD = "#8f5d3b";
var LIGHT_WOOD = "#cfa468";
var BAR = 40;
var BAR_WIDE = 71;
var lowered = (down, draw) => {
  const { drop } = paint;
  paint.drop += down;
  draw();
  paint.drop = drop;
};
var popUp = (p) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
var ALL_THERE = 24;
var LEAVES_BAR = 34;
var upBy = ({ t, rung = 0, leaving = 0 }, from, goes = LEAVES_BAR) => t < from ? 0 : popUp(Math.min(1, (t - from) / 5)) * (1 - ease(rung, goes, goes + 6)) * (1 - ease(leaving, 0, 0.7));
var cocktail = (drink, wide) => (x, y) => {
  const deep = (wide - 1) / 2;
  times(deep, (j) => {
    r(x - deep + j, y - deep - 3 + j, wide - j * 2, 1, PALE);
    r(x - deep + j + 1, y - deep - 3 + j, wide - j * 2 - 2, 1, drink);
  });
  r(x, y - 3, 1, 2, PALE);
  r(x - 1, y - 1, 3, 1, PALE);
};
var umbrella = (x, y, color) => {
  put(x + 2, y - 9, 0.5, 3, WOOD);
  r(x, y - 9, 5, 1, color);
  r(x + 1, y - 10, 3, 1, color);
};
var beer = (x, y) => {
  edge(x - 2, y - 6, 4, 2);
  r(x + 2, y - 4, 1, 3, LINE);
  r(x - 2, y - 4, 4, 4, GOLD);
  r(x - 2, y - 6, 4, 2, PAPER);
};
var guest = ({ x, look, hat, ex, isShut, isHappy, lift }) => {
  const on = worn(look);
  const top = 33;
  const hem = top + 9;
  [2, 4, 9, 11].forEach((q) => r(x + q, hem - 1, 1, 3, CLAY));
  [[0, 0, 0], [12, 13, lift]].forEach(([dx, sleeve, up]) => {
    r(x + dx, top + 4 - up, 2, 2, CLAY);
    on?.arm(x + sleeve, top + 4 - Math.round(up), dx > 0);
    on?.side(x + sleeve, top + 6 - Math.round(up), top + 5, dx > 0);
  });
  r(x + 1, top, 12, hem - top, CLAY);
  if (on === undefined)
    ownHat(x + 1, top, hat);
  else
    on.body(x + 1, top, hem);
  on?.face(x + 3 + ex, top + 2);
  [3, 10].forEach((q) => {
    const eye = x + q + ex;
    if (isHappy)
      [-1, 0, 1].forEach((dx) => r(eye + dx, top + 2 + Math.abs(dx), 1, 1, INK));
    else if (isShut)
      r(eye - (ex > 0 ? 1 : 0), top + 3, 2, 1, INK);
    else
      r(eye, top + 2, 1, 2, INK);
  });
};
var ROUND = 240;
var SIPS = [[8, 22], [32, 44], [54, 66]];
var SIPS_END = 72;
var inRound = (t) => t < ALL_THERE ? -1 : (t - ALL_THERE) % ROUND;
var STILL_BAR = ALL_THERE + SIPS_END + 20;
var atTheBar = (moment, [first, second], shown) => {
  const { t, rung = 0, leaving = 0 } = moment;
  const p = inRound(t);
  const w = 1 - ease(leaving, 0, 1);
  const sip = (i) => during(p, SIPS[i]?.[0] ?? 0, SIPS[i]?.[1] ?? 1) * w * (1 - ease(rung, 0, 5));
  const cheers = during(rung, 6, 24, 4) * w;
  const [his, its, other] = [sip(0), sip(1), sip(2)];
  const isHappy = cheers > 0.3;
  paint.into = w;
  him2({ look: his > 0.6 ? "shut" : isHappy ? "happy" : "open", ex: isIn(p, 34, 46) ? -2 : isIn(p, 56, 68) ? 2 : 0, right: Math.max(his, 4 * cheers) });
  paint.into = 1;
  [[-9, first, GOLD, its, 10], [43, second, GREEN, other, 14]].forEach(([x, look, hat, sips, from], i) => {
    const up = upBy(moment, from, LEAVES_BAR + 2 + i * 2);
    if (up <= 0)
      return;
    lowered(26 * (1 - up), () => {
      r(x + 1, 44, 12, 4, LIGHT_WOOD);
      r(x + 1, 45, 12, 1, WOOD);
      guest({ x, look, hat, lift: Math.max(sips, 3 * cheers), isShut: sips > 0.6 || isIn(p, 20 + i * 27, 22 + i * 27), isHappy, ex: isIn(p, 10, 30) ? i === 0 ? 1 : -1 : 0 });
    });
  });
  const up = upBy(moment, 2);
  if (up <= 0)
    return;
  lowered(26 * (1 - up), () => {
    r(-12, BAR, BAR_WIDE, 1, LIGHT_WOOD);
    r(-12, BAR + 1, BAR_WIDE, 2, WOOD);
    [-10, 55].forEach((x) => r(x, BAR + 3, 2, 5, WOOD));
    const glass = (draw, rests, mouth, sips, high) => draw(Math.round(rests + (mouth - rests) * sips), Math.round(BAR - high * sips - 4 * cheers));
    glass((x, y) => {
      cocktail("#ee8fb4", 9)(x, y);
      umbrella(x, y, MINT);
      hand(x - 2, y - 3);
    }, 39, 25, his, 1);
    glass((x, y) => {
      beer(x, y);
      r(x + 1, y - 3, 2, 2, HAND);
    }, 5, -1, its, 0);
    glass((x, y) => {
      cocktail(BLUE, 5)(x, y);
      r(x + 1, y - 2, 2, 2, HAND);
    }, 56, 50, other, 0);
  });
  if (shown !== undefined)
    board(shown, rung);
};
var board = ({ text, gone, up }, rung) => {
  const high = Math.min(up, 1 - ease(rung, LEAVES_BAR, LEAVES_BAR + 6));
  if (high <= 0)
    return;
  lowered(20 * (1 - high), () => {
    [61, 80].forEach((x) => r(x, 45, 2, 3, WOOD));
    r(59, 33, 25, 13, WOOD);
    r(60, 34, 23, 11, INK);
    timeAt(61, 35, text, PAPER);
    r(61, 43, TIME_WIDE, 1, DIM);
    if (gone > 0)
      r(61, 43, TIME_WIDE * gone, 1, GOLD);
  });
};

// vendor/busy-clawd/hooks/cells.ts
var ACROSS = 4;
var DOWN = 8;
var ROWS = HEIGHT / DOWN;
var OLDER = {
  0: 32,
  1: 118440,
  2: 118443,
  3: 129922,
  5: 9624,
  10: 9629,
  15: 9600,
  20: 130022,
  40: 130023,
  63: 129925,
  64: 118435,
  80: 9622,
  85: 9612,
  90: 9630,
  95: 9627,
  128: 118432,
  160: 9623,
  165: 9626,
  170: 9616,
  175: 9628,
  192: 9602,
  240: 9604,
  245: 9625,
  250: 9631,
  252: 9606,
  255: 9608
};
var ALL = Array.from({ length: 256 }, (_, mask) => mask);
var NEWER = 118016;
var newer = ALL.filter((mask) => OLDER[mask] === undefined);
var BLOCKS = ALL.map((mask) => String.fromCodePoint(OLDER[mask] ?? NEWER + newer.indexOf(mask)));
var SCARCE = { 1: 5, 2: 10, 20: 21, 40: 42, 64: 80, 128: 160 };
var scarce = new Map(Object.keys(SCARCE).map((mask) => [BLOCKS[Number(mask)] ?? "", Number(mask)]));
var known2 = new Map;
var made = new Map;

// vendor/busy-clawd/hooks/cases.ts
var BLACK = "#0c0c0c";
var TERM_GREEN = "#5fd38a";
var TERM_GRAY = "#8b9691";
var DIM2 = "#3a4742";
var sign = (x, y, rows, color) => rows.forEach((row, j) => {
  for (const run of row.matchAll(/#+/g))
    put(x + run.index, y + j, run[0].length, 1, color);
});
var CROSS = ["##..##", ".####.", "..##..", ".####.", "##..##"];
var TICK = [".......##", "......##.", "##...##..", ".##.##...", "..###....", "...#....."];
var FAN = [[0, 2.4], [5, 7.4], [9.6, 12], [14.2, 16.6]].map(([near, far]) => {
  const runs = [];
  for (let y = -17;y <= 2; y++) {
    let from;
    for (let x = -14;x <= 14; x++) {
      const [a, b] = [x + 0.5, y + 0.5];
      const d = Math.hypot(a, b);
      const isOn = d >= near && d < far && (near === 0 || Math.abs(a) <= -b + 0.5);
      if (isOn)
        from ??= x;
      else if (from !== undefined) {
        runs.push([from, y, x - from]);
        from = undefined;
      }
    }
  }
  return runs;
});
var TRY = 35;
var GOES_OUT = 18;
var THROUGH = 1e6;
var FULL = 12;
var levelAt = (t) => {
  if (t >= THROUGH)
    return Math.min(4, 2 + Math.floor((t - THROUGH) / 3));
  const p = t % TRY;
  return p < 3 ? 1 : p < 9 ? 2 : p < GOES_OUT ? 3 : 1;
};
var signal = (x, y, w, h, t) => {
  r(x, y, w, h, INK);
  const [cx, cy] = [x + w / 2, y + Math.round(h / 2) + 7];
  FAN.forEach((runs, i) => runs.forEach(([a, b, c]) => r(cx + a, cy + b, c, 1, i < levelAt(t) ? BLUE : DIM2)));
  if (t < THROUGH)
    [[0, 0], [4, 0], [2, 2], [0, 4], [4, 4]].forEach(([a = 0, b = 0]) => r(cx + 7 + a, cy - 3 + b, 2, 2, RED));
};
var signalRest = (t) => t >= THROUGH ? THROUGH + FULL : Math.max(t, t - t % TRY + GOES_OUT);
var LEANS = [18, 30];
var SHRUGS = [53, 62];
var isAsking = (t) => isIn(t % (4 * TRY), ...SHRUGS);
var trying = (t, screen, leaving) => ({
  lean: 2 * during(t % (4 * TRY), ...LEANS, 3) * (1 - leaving),
  shrug: 4 * during(t % (4 * TRY), ...SHRUGS, 2) * (1 - leaving),
  ex: isAsking(t) ? -1 : screen >= THROUGH ? 0 : 2,
  look: screen >= THROUGH + 8 ? "happy" : "open"
});
var [THUD, GIVES] = [2.2, 2.4];
var [GLINTS, AGAIN, GLINT] = [30, 600, 7];
var glintAt = (t) => (t - GLINTS) % AGAIN;
var SHIELD_IS_UP = 10;
var [STEEL, SHINE] = ["#5b7487", "#7b93a5"];
var widthAt = (down) => down < 0.42 ? 1 : 1 - ((down - 0.42) / 0.58) ** 2.3;
var plate = (cx, top, wide, high, color, cut) => {
  let last;
  const lay = (y) => last && put(last[0], last[2], last[1] - last[0], y - last[2], color);
  for (let y = 0;y <= high; y += 0.5) {
    const side = y < high ? half(wide / 2 * widthAt((y + 0.25) / high)) : 0;
    const [from, to] = cut === undefined ? [cx - side, cx + side] : [Math.max(cx - side, cut(y)[0]), Math.min(cx + side, cut(y)[1])];
    if (last !== undefined && last[0] === from && last[1] === to)
      continue;
    lay(top + y);
    last = from < to ? [from, to, top + y] : undefined;
  }
};
var [ROWS2, COARSEST_ROWS] = [[0, 0, 0, 0, 0, 0, 2, 2, 4, 4, 6, 10], [0, 0, 0, 2, 4, 8]];
var coarseEmblem = (cx, y, h) => {
  const [left, top] = [Math.round((cx - 12 + paint.origin) / 4) * 4 - paint.origin, Math.ceil(y / DOWN) * DOWN];
  const [rows, tall] = paint.isCoarsest ? [COARSEST_ROWS, 4] : [ROWS2, 2];
  const fit = rows.slice(Math.max(0, rows.length - Math.round((y + h - top) / tall)));
  fit.forEach((by, i) => r(left + by, top + i * tall, 24 - 2 * by, tall, STEEL));
};
var emblem = (cx, top, high, glint) => {
  const wide = 2 * Math.round(high * 0.55);
  plate(cx, top, wide, high, PALE);
  plate(cx, top + 2, wide - 4, high - 4.5, STEEL);
  if (glint === undefined)
    return;
  const at = cx - wide + 2 * wide * (glint / GLINT);
  plate(cx, top + 2, wide - 4, high - 4.5, SHINE, (y) => [half(at - y / 2), half(at - y / 2) + 3.5]);
};
var shield = (x, y, w, h, t, leaving, behind) => {
  const there = Math.min(1, t / THUD) ** 2 * (1 - leaving ** 2);
  if (there < 1)
    behind();
  const step = paint.isCoarse ? DOWN : 1;
  const up = Math.round(h * (1 - there) / step) * step;
  const low = up === 0 ? y + h : Math.round((y + h - up) / step) * step;
  const gives = t > THUD && t < THUD + GIVES ? Math.sin((t - THUD) / GIVES * Math.PI) : 0;
  within(x, y, x + w, low, () => {
    r(x, y, w, h, INK);
    if (paint.isCoarse)
      coarseEmblem(x + w / 2, y - up, h);
    else
      emblem(x + w / 2, y + 1 - up - half(gives), h - 2, t >= GLINTS && glintAt(t) <= GLINT ? glintAt(t) : undefined);
  });
};
var facing = (t, leaving) => {
  const start = ease(t, THUD - 0.4, THUD + 0.8) - ease(t, THUD + 2, THUD + 4.8);
  const stays = 1 - ease(leaving, 0, 1);
  const isLooking = t >= THUD + 1.6 && leaving < 0.5;
  return { lean: -1.4 * start, shrug: 3 * start, low: 14 * ease(t, THUD + 2, THUD + 5) * stays, ex: isLooking ? 2 : 0, ey: isLooking ? -1 : 0, look: isIn(t, THUD, THUD + 1.4) ? "shut" : "open" };
};
var goesOff = (x, y, w, h, u) => {
  if (u >= 1)
    return r(x, y, w, h, INK);
  const shut = Math.round((h / 2 - 1) * Math.min(1, u * 1.4));
  r(x, y, w, shut, INK);
  r(x, y + h - shut, w, shut, INK);
  if (u <= 0.7)
    return;
  r(x, y + h / 2 - 1, w, 2, INK);
  r(x + w / 2 - 24 * (1 - u), y + h / 2 - 1, 48 * (1 - u), 1, PALE);
};
var nightcap = (y, on) => {
  if (on <= 0 || dressed.hasNightcap === true)
    return;
  nightcapOn(12, y - Math.round(34 * (1 - ease(on, 0, 1))));
  dressed.over?.();
};
var NIGHT = 240;
var SIPS2 = [40, 54];
var NODS = [120, 136, 141, 143];
var WIDE_AWAKE = 150;
var goodnight = (t, comes, cocoa, leaving, isWoken = false) => {
  const cap = dressed.hasNightcap === true ? 1 : comes;
  const p = t % NIGHT;
  const has = ease(cocoa, 0, 1);
  const sip = during(p, ...SIPS2, 5) * (1 - leaving);
  const nod = (ease(p, NODS[0], NODS[1]) - ease(p, NODS[2], NODS[3])) * (1 - leaving);
  const isSettling = leaving === 0 && cocoa > 0 && cocoa < 0.5;
  const squash = (isSettling ? 1 : 0) + 2.4 * nod;
  const isAwake = isWoken || cap < 1 || cocoa < 0.5 || leaving > 0 || isIn(p, NODS[3] - 1, WIDE_AWAKE);
  const isShut = sip > 0.7 || nod > 0.6;
  him2({ squash, right: sip - has, look: isShut ? "shut" : isAwake ? "open" : "none", ey: cap < 1 ? -2 * (1 - ease(cap, 0, 1)) : 0 });
  const y = 28 + Math.round(squash);
  if (!isShut && !isAwake && clicked.him?.(16, y + 4, 14) !== true) {
    dressed.face?.(16, y + 4, 14);
    [16, 30].forEach((x) => paint.isBlinking ? r(x - 1, y + 6, 4, 1, INK) : r(x, y + 6, 2, 2, INK));
  }
  nightcap(y, cap);
  if (has <= 0)
    return;
  const [a, b] = [38 - sip * 14, 48 - has * 13 - sip + nod];
  mug(a, b, t);
  hand(a + 5, b + 1);
};
var NOTICED = [5, 20];
var gaveOut = (u, hasFailed, hat, isBlinking, worn) => {
  const nudge = isIn(u, 5.5, 7) || isIn(u, 8.5, 10) ? 1 : 0;
  const shrug = during(u, 11.5, 18, 2);
  const isReaching = isIn(u, 4, 11);
  const top = 37 + Math.round(u < 1.5 ? -1 : -shrug);
  const lid = Math.round(13 - 12 * ease(u, 17.5, 21));
  if (paint.isCoarse) {
    r(17 + nudge, 45 - lid, 16, lid + 3, lid === 13 && hasFailed ? RED : GRAY);
    if (lid > 3)
      r(19 + nudge, 47 - lid, 12, lid - 3, BLACK);
    if (lid === 13 && hasFailed && !paint.isCoarsest)
      [[22, 36], [26, 36], [24, 38], [22, 40], [26, 40]].forEach(([x = 0, y = 0]) => r(x + 1 + nudge, y, 2, 2, RED));
  } else {
    r(17 + nudge, 45 - lid, 16, lid, GRAY);
    if (lid > 2)
      r(18 + nudge, 46 - lid, 14, lid - 2, BLACK);
    if (lid === 13 && hasFailed)
      sign(22 + nudge, 36, CROSS, RED);
    r(14 + nudge, 45, 20, 2, PALE);
    r(14 + nudge, 47, 20, 1, GRAY);
  }
  if (hasFailed)
    [1, 4].forEach((from, i) => {
      const v = (u - from) / 9;
      const size = v > 0.6 ? 1 : 2;
      if (v > 0 && v < 1)
        r(27 + i * 2 + Math.sin(v * 5) * 1.5, 30 - v * 9, size, size, LINE);
    });
  miniLegs(nudge);
  [
    [0, top + 4 - 3 * shrug],
    [12, top + 4 - (isReaching ? 3 : 3 * shrug)]
  ].forEach(([x = 0, y = 0]) => {
    r(x + nudge, y, 2, 2, CLAY);
    worn?.arm((x > 0 ? 13 : 0) + nudge, Math.round(y), x > 0);
    worn?.side((x > 0 ? 13 : 0) + nudge, Math.round(y) + 2, top + 5, x > 0);
  });
  r(1 + nudge, top, 12, 46 - top, CLAY);
  if (worn === undefined)
    ownHat(1 + nudge, top, hat);
  worn?.body(1 + nudge, top, 46);
  if (u < 11) {
    const [x, y] = isReaching ? [14, 38] : [13, 41];
    r(x + nudge, y, 2, 2, HAND);
    worn?.arm(x + nudge, y, true);
  }
  const ex = u < 11 ? 1 : 0;
  worn?.face(3 + ex + nudge, top + 2);
  miniEyes().map((q) => paint.isCoarse ? q - ex : q - 1).forEach((q) => shrug > 0.5 || isBlinking ? r(q + ex - (ex > 0 ? 1 : 0) + nudge, top + 3, 2, 1, INK) : r(q + ex + nudge, top + 2, 1, 2, INK));
};
var callDrops = (x, y, w, h, hasFailed) => {
  r(x, y, w, h, BLACK);
  if (hasFailed)
    sign(x + Math.floor(w / 2) - 3, y + Math.floor(h / 2) - 3, CROSS, RED);
};
var leftOn = (one) => {
  const { drop: his } = paint;
  paint.drop = one.what === "watch" && paint.isCoarse ? Math.round(one.drop / DOWN) * DOWN : one.drop;
  if (one.what === "watch")
    (paint.isCoarse ? coarseMonitor : monitor)(one);
  else
    littleTerminal(one);
  paint.drop = his;
};
var outcome = (x, y, over, how) => {
  if (how === "completed")
    sign(x, y, TICK.map((row) => row.slice(0, Math.ceil(over * 4))), TERM_GREEN);
  else if (how === "failed")
    sign(x + 1, y, CROSS, RED);
};
var littleTerminal = ({ t, over, how }) => {
  const { isCoarse } = paint;
  r(63, 23, 21, 17, GRAY);
  r(64, 24, 19, isCoarse ? 14 : 15, BLACK);
  r(71, 40, 5, 5, GRAY);
  r(67, 45, 13, 3, PALE);
  if (over === undefined && isCoarse) {
    r(66, 26, 2, 2, TERM_GREEN);
    r(70, 26, 8, 2, PAPER);
    const last = Math.floor(t / 13);
    times(2, (j) => {
      const long = pick([12, 7, 10, 14, 6, 11, 8], last + j);
      r(66, 30 + j * 4, j === 1 ? Math.min(long, t % 13 * 1.6) : long, 2, (last + j) % 4 === 0 ? GOLD : TERM_GRAY);
    });
  } else if (over === undefined) {
    r(66, 26, 1, 1, TERM_GREEN);
    r(67, 27, 1, 1, TERM_GREEN);
    r(66, 28, 1, 1, TERM_GREEN);
    r(69, 27, 4, 1, PAPER);
    r(74, 27, 6, 1, PAPER);
    const last = Math.floor(t / 13);
    times(3, (j) => {
      const long = pick([12, 7, 10, 14, 6, 11, 8], last + j);
      const typed = j === 2 ? Math.min(long, t % 13 * 1.6) : long;
      r(66, 30 + j * 3, typed, 1, (last + j) % 4 === 0 ? GOLD : TERM_GRAY);
      if (j === 2)
        r(67 + typed, 29 + j * 3, 1, 2, TERM_GREEN);
    });
  } else
    outcome(69, 29, over, how);
};
var DOT = 1.5;
var [SCREEN_BLUE, LAPTOP_BLUE] = ["#1d2a33", "#22333a"];
var dots = (x, up, w, h, color) => put(55.5 + x * DOT, 38.5 - up * DOT, w * DOT, h * DOT, color);
var TYPES = [8, 32];
var [NEXT, NEXT_LATER] = [240, 900];
var lineAt = (t) => t < 10 * NEXT ? { line: Math.floor(t / NEXT), p: t % NEXT } : { line: 10 + Math.floor((t - 10 * NEXT) / NEXT_LATER), p: (t - 10 * NEXT) % NEXT_LATER };
var isShutAt = (p) => isIn(p, TYPES[1] + 3, TYPES[1] + 5) || isIn(p, 130, 132);
var hopAt = (u) => isIn(u, 0.6, 1.4) || isIn(u, 3.2, 4.2) ? 1 : isIn(u, 1.4, 3.2) ? 2 : 0;
var monitor = ({ t, over, how, news }) => {
  put(54, 20, 30, 21, GRAY);
  put(55, 21, 28, 19, SCREEN_BLUE);
  put(66, 41, 6, 4, GRAY);
  put(64, 45, 10, 3, PALE);
  if (over !== undefined && how === "stopped")
    return;
  put(81, 40, 1, 1, RED);
  const { line, p } = lineAt(t);
  const isTyping = over === undefined && news === undefined && isIn(p, ...TYPES);
  const isGlad = news !== undefined || over !== undefined && how === "completed";
  const isSad = over !== undefined && !isGlad;
  const up = isSad ? -1 : hopAt(news ?? (isGlad ? (over ?? 0) - 1 : 0));
  [1, 3, 6, 8].forEach((x) => dots(x, Math.max(1, 2 + up), 1, isSad ? 1 : 2, CLAY));
  dots(1, 7 + up, 8, 5, CLAY);
  dots(0, (isGlad ? 6 : 5) + up, 1, 1, CLAY);
  dots(9, isGlad ? 6 + up : isTyping && Math.floor(p / 2) % 2 === 0 ? 5 : 4 + up, 1, 1, isGlad ? CLAY : HAND);
  const isShut = isSad || !isGlad && isShutAt(p);
  (isGlad ? [2, 6] : [3, 7]).forEach((x) => dots(x, (isShut ? 5 : 6) + up, 1, isShut ? 1 : 2, INK));
  if (over !== undefined)
    return outcome(72, 28, over, how);
  dots(11, 1, 7, 1, PALE);
  dots(12, 6, 6, 5, GRAY);
  dots(13, 5, 4, 3, LAPTOP_BLUE);
  times(2, (j) => {
    const long = pick([3, 2, 4, 2, 3, 4, 1], line + j);
    dots(13, 5 - j * 2, j === 0 ? long : Math.max(0, Math.min(long, Math.floor((p - TYPES[0]) / 5))), 1, (line + j) % 3 === 0 ? GOLD : TERM_GREEN);
  });
};
var [SMALL_TICK, SMALL_CROSS] = [["..#", "#.#", ".#."], ["#.#", ".#.", "#.#"]];
var coarseMonitor = ({ t, over, how, news }) => {
  r(52, 16, 32, 28, GRAY);
  r(54, 20, 28, 20, BLACK);
  r(62, 44, 12, 4, PALE);
  if (over !== undefined && how === "stopped")
    return;
  const { p } = lineAt(t);
  const isGlad = news !== undefined || over !== undefined && how === "completed";
  const isTyping = over === undefined && isIn(p, ...TYPES) && Math.floor(p / 3) % 2 === 0;
  r(58, 24, 12, 12, CLAY);
  [60, 66].forEach((x) => r(x, 28, 2, 4, BLACK));
  [58, 62, 64, 68].forEach((x) => r(x, 36, 2, 4, CLAY));
  r(56, isGlad ? 28 : 32, 2, 4, CLAY);
  r(70, isGlad || isTyping ? 28 : 32, 2, 4, CLAY);
  if (over === undefined) {
    r(76, 28, 4, 8, GRAY);
    return r(74, 36, 6, 4, PALE);
  }
  (isGlad ? SMALL_TICK : SMALL_CROSS).forEach((row, j) => [...row].forEach((dot, i) => dot === "#" && r(74 + i * 2, 24 + j * 4, 2, 4, isGlad ? TERM_GREEN : RED)));
};
var mix = (a, b, p) => a + (b - a) * p;
var bump = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
var soft = (x, y, w, h, color) => put(half(x), half(y), half(x + w) - half(x), half(y + h) - half(y), color);
var through = (v, from, to) => {
  const i = Math.max(1, from.findIndex((at, j) => j === from.length - 1 || j > 0 && v <= at));
  const [a = 0, b = 1, c = 0, d = 1] = [from[i - 1], from[i], to[i - 1], to[i]];
  return mix(c, d, (v - a) / (b - a));
};
var bend = (draw, cuts, toX, toY) => drawnBy(draw).forEach(([x, y, w, h, color]) => {
  const edges = [x, ...w > 7 ? cuts.filter((at) => at > x + 0.01 && at < x + w - 0.01) : [], x + w];
  let last;
  const lay = () => {
    if (last !== undefined)
      put(last[0], last[1], last[2] - last[0], last[3] - last[1], color);
  };
  edges.slice(1).forEach((to, i) => {
    const from = edges[i] ?? to;
    const middle = (from + to) / 2;
    const left = half(toX(from));
    const right = Math.max(left + 0.5, half(toX(to)));
    const top = half(toY(y, middle));
    const bottom = Math.max(top + 0.5, half(toY(y + h, middle)));
    if (last !== undefined && last[1] === top && last[3] === bottom)
      last[2] = right;
    else {
      lay();
      last = [left, top, right, bottom];
    }
  });
  lay();
});
var LID = { left: 4, top: 0, wide: 40, tall: 19 };
var SCREEN = { left: 6, top: 2, wide: 36, tall: 15 };
var LAPTOP_HEIGHT = 26;
var HOLLOW = 1.5;
var seatOn = (flat) => mix(24, 37, flat);
var softLaptop = (flat, dent, drop, page) => {
  const most = Math.max(0, Math.min(1, flat));
  const seat = seatOn(flat) + drop;
  const wide = mix(20, 26, flat);
  const base = mix(23, 28, flat);
  const low = 48 - mix(5, 4, most) + drop;
  soft(24 - base, low, base * 2, 3, PALE);
  soft(24 - base, 48 + drop - mix(2, 1.5, most), base * 2, 4, GRAY);
  times(11, (i) => soft(24 + (i - 5) * (base - 3) / 5 - 1, low + 1, 2, 1, GRAY));
  const was = [4, 6, 42, 44];
  const is = [24 - wide, 26 - wide, 22 + wide, 24 + wide];
  const toX = (x) => through(x, was, is);
  const cuts = [wide - 1, 17, 15, 13, -13, -15, -17, 1 - wide].map((a) => through(24 - a, is, was));
  const riseAt = (x) => {
    const a = Math.abs(toX(x) - 24);
    return a < 13 ? 0 : a < 15 ? 0.3 : a < 17 ? 0.7 : 1;
  };
  const edge = mix(2, 1.5, most);
  const toY = (y, top) => through(y, [0, 2, 17, 19], [top, top + edge, low - edge, low]);
  bend(() => {
    r(LID.left, LID.top, LID.wide, LID.tall, GRAY);
    r(SCREEN.left, SCREEN.top, SCREEN.wide, SCREEN.tall, BLACK);
  }, cuts, toX, (y, x) => toY(y, seat - dent * riseAt(x) + (Math.abs(toX(x) - 24) > wide - 1 ? 1 : 0)));
  const give = dent * ease(flat, 0.05, 0.6);
  bend(page, cuts, toX, (y, x) => toY(y, Math.max(seat, seatOn(0) + drop) - give * riseAt(x)));
};
var perched = (top, sit, air, look, ex, ey, arms, give) => {
  const { drop } = paint;
  paint.drop = drop + top - 48 - air;
  if (sit < 1)
    him2({ look, ex, ey, left: arms, right: arms, squash: give });
  else {
    const down = Math.round(sit) + give;
    stub(8, 36 + down - arms);
    stub(35, 36 + down - arms, true);
    body(12, 28 + down, 20 - down);
    r(14, 47, 5, 2, HAND);
    r(29, 47, 5, 2, HAND);
    eyes(16 + ex, 32 + down + ey, look, 14);
  }
  paint.drop = drop;
};
var ROUND2 = 45;
var LANDS2 = 10;
var SPRINGS = [15, 21];
var SLIDES = [23, 35];
var RESTS = 36;
var LAST_PRESS = SLIDES[0];
var belt = (draw, dx) => drawnBy(draw).forEach(([x, y, w, h, color]) => {
  const left = Math.max(SCREEN.left, x + half(dx));
  const right = Math.min(SCREEN.left + SCREEN.wide, x + half(dx) + w);
  if (right > left)
    put(left, y, right - left, h, color);
});
var batches = ({ n, p, isLast }, line) => {
  const [from, room] = [SCREEN.left + 2, SCREEN.wide - 4];
  const middle = SCREEN.top + SCREEN.tall / 2;
  const across = SCREEN.wide + 4;
  const batch = (which, pressed) => () => times(4, (j) => drawnBy(() => line(which, j, from, room)).forEach(([x, y, w, h, color]) => put(x, mix(SCREEN.top + 1 + j * 3.5 + y, middle, 0.92 * pressed), w, h, color)));
  if (p < LANDS2)
    return belt(batch(n, ease(p, 8.5, 10.5)), 0);
  const gone = isLast === true ? 0 : ease(p, ...SLIDES);
  const settled = ease(p, ...SPRINGS);
  const [long, thick] = [mix(room, 14, settled), mix(6, 2, settled)];
  belt(() => put(half(from + (room - long) / 2), middle - thick / 2, half(long), thick, CLAY), -across * gone);
  if (gone > 0)
    belt(batch(n + 1, 0), across * (1 - gone));
};
var compacting = (press, line, isCalled) => {
  const { p, up, sat, isLast = false, isGlad = false, isLeaving = false } = press;
  const isOn = up >= 1 && !isLeaving;
  const u = (p - 1.5) / 7;
  const arc = isOn && u > 0 && u < 1 ? 22 * u * (1 - u) : 0;
  const air = Math.max(0, arc - 3);
  const free = Math.min(1, air / 2);
  const settling = isLeaving ? 0 : 0.12 * bump(up, 0.6, 1) + 0.1 * bump(sat, 0, 1);
  const [upFrom, upTo] = SPRINGS;
  const flat = settling + (ease(p, 7.5, 10.5) + 0.06 * bump(p, 10, 13)) * (1 - ease(p, upFrom, upTo)) - 0.06 * bump(p, upTo - 1.5, upTo + 4) - 0.04 * free;
  const drop = LAPTOP_HEIGHT * (1 - ease(up, 0, 1));
  if (up > 0)
    softLaptop(flat, mix(HOLLOW, 4, Math.max(0, Math.min(1, flat))) * (1 - free), drop, () => batches(press, line));
  const isBreath = isOn && !isLast && (isIn(p, 24, 27.5) || isIn(p, 31, 34.5));
  const isSmiling = isGlad && isLast && p > upFrom + 1;
  const [ex, ey] = isCalled ? [-3, 0] : !isLeaving && !isOn ? [0, 3] : isLeaving || isLast ? [0, 0] : [isIn(p, 25, 30.5) ? -3 : 0, isIn(p, 18, RESTS) ? 2 : 0];
  const arms = arc > 2 || !isLeaving && isIn(up, 0.3, 1) ? 2 : 0;
  const give = isBreath || isOn && sat >= 1 && p < 1.5 && p > 0 ? 1 : 0;
  perched(Math.min(48, seatOn(flat) + drop), 3 * ease(sat, 0, 1) - Math.min(3, arc), air, isSmiling ? "happy" : isOn && isIn(p, 7.5, upFrom + 1) ? "shut" : "open", ex, ey, arms, give);
};

// vendor/busy-clawd/hooks/mail.ts
var isIn2 = (t, from, to) => t >= from && t < to;
var mix2 = (from, to, p) => from + (to - from) * p;
var during2 = (t, from, to, soft) => ease(t, from, from + soft) - ease(t, to - soft, to);
var isNodding = (t, from) => isIn2(t, from, from + 1.3) || isIn2(t, from + 2.6, from + 3.9);
var WALL = "#33443c";
var half2 = (n) => Math.round(n * 2) / 2;
var picture2 = (x, y, rows, inks) => rows.forEach((row, j) => {
  for (const run of row.matchAll(/([^.])\1*/g))
    put(half2(x) + run.index, half2(y) + j, run[0].length, 1, inks[run[1] ?? ""] ?? INK);
});
var LEVEL = ["........##", ".....####.", "..#######.", "########..", "..lllllll.", ".....llll.", "........ll"];
var CLIMB = ["##........", ".####.....", ".l######..", "..l#######", "..ll####..", "..llll....", "...ll.....", "...ll.....", "....l....."];
var DIVE = ["....#.....", "...##.....", "...##.....", "..####....", "..####ll..", "..##llllll", ".###llll..", ".####.....", "##........"];
var plane = (x, y, rows) => {
  rows.forEach((row, j) => {
    for (const run of row.matchAll(/[^.]+/g))
      edge(half2(x) + run.index, half2(y) + j, run[0].length, 1);
  });
  picture2(x, y, rows, { "#": PAPER, l: LINE });
};
var LETS_GO = 4;
var fliesFor = (place) => 7.5 + place * 1.2;
var landsAt = ({ flies }) => LETS_GO + flies;
var opensAt = (one) => landsAt(one) + (one.isDiving ? 2 : 1.5);
var thrownFrom = ({ stub: [x, y] }, isRight) => [x + (isRight ? 8 : 0) - 9, y - 5];
var flying = (one, place, room) => {
  const { t, from, isDiving, fallen = 0 } = one;
  const his = room * HELPER_WIDTH + LEFT;
  const start = [his + from[0], from[1]];
  const its = (room - 1 - place) * HELPER_WIDTH;
  const end = isDiving ? [its + INSET + 12, 50] : [its + INSET + 19, 25];
  const down = HEIGHT * fallen ** 2;
  if (t < LETS_GO)
    return plane(start[0] + ease(t, 2.6, 3.4), mix2(HEIGHT, start[1], ease(t, 0, 2.6)) + down, LEVEL);
  if (t >= landsAt(one))
    return isDiving ? undefined : plane(end[0], end[1] + down, LEVEL);
  const far = start[0] - end[0];
  const bend = Math.min(far / 2, 26);
  const drop = isDiving ? 24 : bend;
  const spot = (p) => {
    const gone = p * far;
    const lift = 15 * ease(gone, 0, bend) * ease(far - gone, 0, drop);
    return [start[0] - gone + (1 - ease(p, 0, 0.1)), start[1] + (end[1] - start[1]) * (far > 60 ? ease(gone, far - drop, far) : p) - lift];
  };
  const s = (t - LETS_GO) / one.flies;
  const [x, y] = spot(s);
  const slope = (spot(Math.min(1, s + 0.06))[1] - y) / (0.06 * far);
  plane(x, Math.max(0.5, y) + down, fallen > 0 || slope > 0.7 ? DIVE : slope < -0.7 ? CLIMB : LEVEL);
};
var READS = { page: 13, face: 14, nod: 6 };
var PUTS_AWAY = 9.5;
var isHolding = ({ how, t }) => how === "page" && isIn2(t, 0, 12);
var attends = ({ how, t }) => ({
  ey: how !== "page" ? 0 : t < 1 ? -1 : isIn2(t, 2, 7) ? 1 : 0,
  isNodding: how === "page" ? isIn2(t, 7, 8.2) || isIn2(t, 9.4, 10.6) : isNodding(t, how === "face" ? 6 : 1)
});
var holdsAt = ({ t }) => 41 - 3 * ease(t, 0, 1) * (1 - ease(t, PUTS_AWAY, 12));
var heldPage = ({ t }) => {
  const open = ease(t, 0, 2);
  const high = Math.round(4 + 7 * open);
  const x = half2(19 - 5 * open);
  const y = half2(27 + 2 * open + 18 * ease(t, PUTS_AWAY, 12));
  edge(x, y, 10, high);
  put(x, y, 10, high, PAPER);
  if (open > 0.6)
    times(3, (i) => put(x + 2, y + 2 + i * 2.5, i === 2 ? 4 : 6, 1, LINE));
};
var hisFace = (x, y, { t }, frame) => {
  const top = y + Math.round(11 * ease(t, 12, READS.face));
  within(x, top, x + 14, y + Math.round(11 * ease(t, 0, 1.5)), () => {
    r(x, y, 14, 11, WALL);
    const slide = Math.round(12 * (1 - ease(t, 0.5, 2.5)));
    if (paint.isCoarse) {
      r(x, y, 14, 11, frame);
      r(x + 1 + slide, y + 3, 12 - slide, 8, CLAY);
      return [3, 9].forEach((q) => r(x + q + slide, y + 7, 2, 2, frame));
    }
    r(x + 2 + slide, y + 4, 10, 7, CLAY);
    r(x + 4 + slide, y + 6, 1, 2, INK);
    r(x + 9 + slide, y + 6, 1, 2, INK);
  });
};
var ARRIVES = 11.5;
var TYPED = 9;
var PUSHED = 10.5;
var POPS = 17;
var TAKEN = 15;
var SENT = 16.5;
var GOT = 21.5;
var messageOf = ({ way }) => MESSAGE.turns.find(({ id }) => id === way);
var opens = ({ isGetting }) => isGetting ? GOT : SENT;
var GOES = 5;
var GONE = 7.7;
var TUCKS = 3.4;
var TUCKED = 7;
var THINKS = 55;
var THOUGHT = 2;
var placeAt = (place, isRight) => isRight ? { ...place, middle: place.middle + 8, side: [37, place.side[1]] } : place;
var OUT_OF_SIGHT = HEIGHT;
var REAL = { "#": PAPER, "-": LINE, l: CLAY };
var SEEN = { "#": "#a3b8ad", "-": "#5d766a", l: HAND };
var LETTERS = [
  ["#########", "#-#####-#", "##-lll-##", "###lll###", "#########", "---------"],
  ["###########", "#-#######-#", "##-#####-##", "###-lll-###", "####lll####", "###########", "-----------"],
  ["#############", "#-#########-#", "##-#######-##", "###-#####-###", "####-lll-####", "#####lll#####", "#############", "-------------"],
  ["###############", "#-###########-#", "##-#########-##", "###--#####--###", "#####-lll-#####", "######lll######", "######lll######", "###############", "---------------"]
];
var NOTE = ["##########", "#------###", "##########", "#----##ll#", "#######ll#", "----------"];
var letter = (x, y) => {
  edge(half2(x), half2(y), 15, 9);
  picture2(x, y, LETTERS[3], REAL);
};
var behind = ([x, y, w, h], draw) => within(x, y, x + w, y + h, draw);
var letterAt = (cx, cy, near, [x, y, w, h]) => {
  const rows = LETTERS[near < 0.2 ? 0 : near < 0.5 ? 1 : near < 0.8 ? 2 : 3] ?? LETTERS[3];
  const [wide, high] = [rows[0]?.length ?? 0, rows.length];
  const [left, top] = [half2(cx - wide / 2), half2(cy - high / 2)];
  if (near >= 0.8)
    return letter(left, top);
  within(-LEFT, 0, x - 2, HEIGHT, () => {
    edge(left, top, wide, high);
    picture2(left, top, rows, REAL);
  });
  within(x - 2, 0, x + w, y + h, () => picture2(left, top, rows, SEEN));
};
var page = (x, y, wide, high) => {
  const [left, top, across, tall] = [half2(x), half2(y), Math.round(wide), Math.round(high)];
  edge(left, top, across, tall);
  put(left, top, across, tall, PAPER);
  put(left, top + tall - 1, across, 1, LINE);
  times(Math.floor((tall - 4) / 3), (i) => put(left + 2, top + 2 + i * 3, across - (i % 2 === 0 ? 6 : 8), 1, LINE));
  if (tall > 9)
    put(left + across - 6, top + tall - 5, 3, 3, CLAY);
};
var SMALL = { wide: 16, body: 11, high: 14 };
var other = ([gx, gy, , gh], { x, down = 0, ex = 0, ey = 0, look = "open", step = -1, wave = 0, busy = 0 }) => {
  const left = Math.round(gx + x);
  const top = Math.round(gy + gh - SMALL.high + down);
  [1, 4, 10, 13].forEach((q, i) => r(left + q, top + SMALL.body, 2, 3 - (step === i % 2 ? 1 : 0), CLAY));
  if (busy < 1)
    r(left - 3, top + 5, 3, 3, CLAY);
  if (busy < 2)
    r(left + SMALL.wide, top + 5 - wave, 3, 3, CLAY);
  r(left, top, SMALL.wide, SMALL.body, CLAY);
  [3, 12].forEach((q) => {
    const at = left + q + ex;
    if (look === "open")
      return r(at, top + 3 + ey, 1, 3, INK);
    if (look === "shut")
      return r(at - 1, top + 4, 3, 1, INK);
    r(at - 1, top + 4, 1, 1, INK);
    r(at, top + 3, 1, 1, INK);
    r(at + 1, top + 4, 1, 1, INK);
  });
};
var stepping = (u, ...walks) => walks.some(([from, to]) => isIn2(u, from, to)) ? Math.floor(u / 1.2) % 2 : -1;
var reads = ([gx, gy, , gh], x, down, open) => {
  const top = gy + gh - 7 + down;
  const left = Math.round(gx + x) + 3;
  const fold = Math.round(top + NOTE.length * (1 - open));
  within(gx, 0, WIDTH, fold, () => picture2(left, top, LETTERS[0], SEEN));
  within(gx, fold, WIDTH, HEIGHT, () => picture2(left, top, NOTE, SEEN));
  [1, 13].forEach((q) => r(gx + x + q, top + 1, 2, 2, HAND));
};
var middleOf = ([, , w]) => Math.round((w - SMALL.wide) / 2) + 1;
var asideOf = ([, , w]) => w - SMALL.wide - 5;
var heldBy = ([gx, gy, , gh], x, down) => [gx + x - 4, gy + gh - 7 + down];
var ALONG = 12;
var BACK = 1.2;
var LOOKS_UP = 11;
var following = (read, wide, lines) => {
  const page = ALONG * lines;
  const p = read % (5 * page + 2 * LOOKS_UP);
  const looks = (from) => during2(p, from, from + LOOKS_UP, BACK);
  const up = looks(2 * page) + looks(5 * page + LOOKS_UP);
  const q = p < 2 * page ? p : Math.min(5 * page, Math.max(2 * page, p - LOOKS_UP));
  const line = Math.floor(q / ALONG) % lines;
  const back = ease(q % ALONG, ALONG - BACK, ALONG);
  return { along: Math.min(wide, Math.floor(q % ALONG / (ALONG - BACK) * (wide + 1))) * (1 - back), down: mix2(line, (line + 1) % lines, back), up };
};
var BLINKS = [16, 40, 43, 96, 122, 166];
var isShut = (read) => BLINKS.some((at) => isIn2(read % 187, at, at + 2));
var waiting = (read) => {
  const p = read % 187;
  return { ex: -1, ey: isIn2(p, 64, 78) || isIn2(p, 140, 150) ? 1 : 0, look: isShut(read) ? "shut" : "open", step: stepping(p, [108, 112.8]) };
};
var studying = (read, g) => {
  const { along, down, up } = following(read, 2, 2);
  const stays = 1 - ease(g, 0, 1);
  return { ex: mix2(along - 1, -2, up) * stays, ey: down * (1 - up) * stays, look: g > 0 ? "happy" : isShut(read) ? "shut" : "open", busy: 2 };
};
var watching = (u, from, g) => ({
  ex: 2 * ease(u, from, from + 1) - ease(g, 0, 0.6) - ease(g, GOES, GONE),
  ey: 0,
  isAside: false,
  look: isIn2(g, 0.6, GONE) ? "happy" : undefined,
  lift: 0
});
var says = (g) => ({ ex: -1, look: "happy", wave: (3 + Math.sin(g * 1.8)) * during2(g, 0, GOES + 1, 1) });
var hops = (g) => 2 * Math.sin(Math.min(1, g / 3) * Math.PI);
var thoughtOf = (read, g, away) => ({
  t: Math.max(0, read - THINKS),
  size: Math.max(0, Math.min(1, (read - THINKS) / THOUGHT, 1 - g / THOUGHT, 1 - away / 0.4))
});
var towards = (rest, [x, y], p) => {
  const from = rest ?? [x, OUT_OF_SIGHT];
  return p <= 0 ? rest === undefined ? OUT_OF_SIGHT : 0 : [mix2(from[0], x, p), mix2(from[1], y, p)];
};
var lowOf = (one) => typeof one === "number" ? one : OUT_OF_SIGHT;
var goesAway = (away) => ({
  drops: OUT_OF_SIGHT * Math.min(1, away / 0.55) ** 2,
  leaves: ease(away, 0, 0.6),
  slackens: 1 - ease(away, 0, 0.45),
  returns: ease(away, 0.5, 1)
});
var letsGo = (one, away) => {
  const { drops, returns } = goesAway(away);
  if (away === 0)
    return one;
  if (typeof one === "number")
    return one * (1 - returns);
  return drops < OUT_OF_SIGHT ? [one[0], one[1] + drops] : OUT_OF_SIGHT * (1 - returns);
};
var rounded = (i, tall) => Math.sqrt(Math.max(0, 1 - ((i + 0.5) / (tall / 2) - 1) ** 2));
var TALL = 17;
var bulge = ([x], y, far) => times(TALL, (i) => {
  const e = Math.round(far * rounded(i, TALL));
  if (e < 1)
    return;
  r(x - 2 - e, y - TALL / 2 + i, 2, 1, GRAY);
  r(x - e, y - TALL / 2 + i, e, 1, WALL);
});
var GIVES2 = "#50685c";
var SHINES = "#a9beb3";
var pocket = ([x], y, far) => times(TALL, (i) => {
  const e = Math.round(far * rounded(i, TALL));
  if (e < 1)
    return;
  const top = y - TALL / 2 + i;
  r(x - 2, top, e + 1, 1, GIVES2);
  r(x - 1 + e, top, 2, 1, GRAY);
  if (i < TALL / 2 && e > 2)
    r(x - 2 + e, top, 1, 1, SHINES);
});
var wobble = (since) => since < 0 || since > 4.5 ? 0 : 4 * Math.abs(Math.cos(since * 1.5)) * (1 - since / 4.5);
var popping = (u, from, g) => {
  const p = Math.max(0, Math.min(1, (u - from) / 3)) - 1;
  return 16 * (ease(g, GOES, GONE) - (2.4 * p ** 3 + 1.4 * p ** 2));
};
var pushesIn = ({ u, g, read, away }, { glass, side, hands }) => {
  const [gx, gy, gw, gh] = glass;
  const { drops, leaves, slackens } = goesAway(away);
  const push = ease(u, 6, PUSHED);
  const down = popping(u, 0.2, g) + 16 * leaves - hops(g);
  const x = asideOf(glass);
  const cy = side[1] + 4.5;
  const rises = (HEIGHT - side[1]) * (1 - ease(u, 3.2, 5.6));
  const cx = mix2(side[0], gx - 6, push) + 7.5;
  const holding = [Math.min(side[0] - 1, cx - 9.5), side[1] + 3 + rises];
  const right = u < 3.2 ? OUT_OF_SIGHT * ease(u, 1.4, 3.2) : u < PUSHED - 1 ? holding : towards(hands[1], holding, 1 - ease(u, PUSHED - 1, PUSHED + 1.5));
  return {
    ...watching(u, 5, g),
    thought: thoughtOf(read, g, away),
    low: [0, lowOf(letsGo(right, away))],
    screen: () => {
      r(gx, gy, gw, gh, WALL);
      other(glass, { x, down, ...u < TAKEN ? { ex: -1, look: isIn2(u, 2.6, 5.6) ? "happy" : "open", busy: u > PUSHED + 2 ? 1 : 0 } : studying(read, g) });
      if (u >= TAKEN)
        reads(glass, x, down, ease(u, TAKEN, SENT));
    },
    front: () => {
      if (isIn2(u, 3.2, PUSHED)) {
        pocket(glass, cy, Math.max(0, cx + 9.5 - gx) * ease(u, 5.5, 8) * slackens);
        letterAt(cx, cy + rises + drops, 1, glass);
      } else if (u >= PUSHED) {
        bulge(glass, cy, wobble(u - PUSHED) * slackens);
        const takes = ease(u, PUSHED + 0.5, PUSHED + 3);
        const brings = ease(u, PUSHED + 3, TAKEN);
        const [hx, hy] = heldBy(glass, x, down);
        if (u < TAKEN)
          behind(glass, () => letterAt(mix2(mix2(gx + 5, hx, takes), gx + x + 7.5, brings), mix2(cy, hy, takes) + 3 * brings + 30 * leaves, 0.75 * (1 - takes), glass));
      }
      holds(letsGo(right, away));
    }
  };
};
var holds = (one) => {
  if (typeof one !== "number")
    hand(one[0], one[1]);
};
var tucked = (g) => (HEIGHT + 4) * ease(g, TUCKS, TUCKED);
var comesUp = (g) => OUT_OF_SIGHT * (1 - ease(g, TUCKED, TUCKED + 2));
var comesThrough = ({ u, read, g, away }, { glass, side, hands }) => {
  const [gx, gy, gw, gh] = glass;
  const { drops, leaves, slackens } = goesAway(away);
  const down = popping(u, 6, g) + 16 * leaves - hops(g);
  const tries = 4 * during2(u, 11.6, 13, 0.7);
  const push = ease(u, 13, POPS);
  const x = mix2(asideOf(glass), 11, ease(u, 10.6, 11.8)) - 5 * push + (middleOf(glass) - 4) * ease(u, POPS + 0.5, POPS + 3);
  const cy = side[1] + 4.5;
  const [hx, hy] = heldBy(glass, x, down);
  const hop = ease(u, POPS, POPS + 1.8);
  const at = mix2(gx - 9, side[0], hop);
  const { along, down: line, up } = following(read, 2, 3);
  const y = side[1] - 3 * Math.sin(hop * Math.PI) + 2 * up + tucked(g);
  const right = g < TUCKED ? towards(hands[1], [at - 2, y + 3], ease(u, POPS - 2.5, POPS)) : comesUp(g);
  const starts = ease(u, POPS + 3, GOT) * (1 - ease(g, 0, 1));
  return {
    ex: (ease(u, 8.6, 9.4) + ease(u, 11.2, 12)) * (1 - ease(g, GOES, GONE)) - (2 - along) * (1 - up) * starts,
    ey: line * (1 - up) * starts,
    isAside: false,
    look: isIn2(u, 9.4, 11.2) ? "happy" : undefined,
    lift: 0,
    thought: thoughtOf(read, g, away),
    low: [0, lowOf(letsGo(right, away))],
    screen: () => {
      r(gx, gy, gw, gh, WALL);
      other(glass, {
        x,
        down,
        ...u < GOT ? { ex: -1, look: isIn2(u, 8.8, 10.8) ? "happy" : "open", step: stepping(u, [10.6, 11.8], [13.5, 16.5], [POPS + 0.5, POPS + 3]) } : g === 0 ? waiting(read) : says(g)
      });
    },
    front: () => {
      if (u < POPS) {
        const cx = hx - tries * 0.5 - 7 * push;
        const mid = mix2(hy, cy, ease(u, 10.8, 12));
        const near = 0.75 * push;
        const from = cx - (near < 0.2 ? 4.5 : near < 0.5 ? 5.5 : 6.5);
        bulge(glass, cy, Math.max(tries * 0.7, push > 0 ? gx - from + 2 : 0) * slackens);
        within(gx - 40, gy, gx + gw, gy + gh, () => letterAt(cx + (push > 0 ? 24 * leaves : 0), mid + 24 * leaves, near, [gx - 40, gy, gw + 40, gh]));
        behind(glass, () => r(cx + 3 * near + 3, mid + 24 * leaves, 3, 2, HAND));
      } else {
        bulge(glass, cy, wobble(u - POPS) * 1.5 * slackens);
        const open = ease(u, POPS + 2, POPS + 4);
        if (open === 0)
          letter(at, y + drops);
        else if (g < TUCKED)
          page(at, y - 3 * open + drops, 15, 9 + 6 * open);
      }
      holds(letsGo(right, away));
    }
  };
};
var lapOf = ({ middle, eyes: high }) => [middle - 8, high + 5];
var reach2 = ([gx, , gw], x, at, y) => within(-LEFT, 0, gx + gw, HEIGHT, () => {
  r(at, y, Math.max(0, gx + x - at), 3, CLAY);
  r(at, y, 3, 3, HAND);
});
var frontOf = ({ glass, pass }) => Math.max(2, pass[0] + 17 - glass[0]);
var walking2 = (glass, u, from, g) => mix2(glass[2] + (g === 0 ? 10 : 4), middleOf(glass), ease(u, from, from + 3.4) - ease(g, GOES, GONE + 0.5));
var isTaken = ({ u, read, g, away }, place) => {
  const { glass, pass, hands } = place;
  const [gx, gy, gw, gh] = glass;
  const { drops, leaves } = goesAway(away);
  const near = ease(u, 5.6, 8) - ease(u, PUSHED + 0.5, PUSHED + 4);
  const x = walking2(glass, u, 0, g) + (frontOf(place) - middleOf(glass)) * near + (gw + 12) * leaves;
  const isReaching = isIn2(u, 7.4, PUSHED + 2.6);
  const [lx, ly] = lapOf(place);
  const offer = ease(u, 5.5, 8);
  const at = mix2(lx, pass[0], offer);
  const y = mix2(ly, pass[1], offer) + (HEIGHT - ly) * (1 - ease(u, 3.4, 5.4));
  const stub = Math.min(gy + gh - 6, pass[1] + 1);
  const fetches = OUT_OF_SIGHT * ease(u, 1.6, 3.4);
  const left = u < 3.4 ? fetches : towards(hands[0], [at - 2, y + 3], 1 - ease(u, PUSHED, PUSHED + 2.5));
  const right = u < 3.4 ? fetches : towards(hands[1], [Math.min(at, lx + 2) + 13, y + 3], 1 - ease(u, 6, 8.4));
  return {
    ...watching(u, 5.4, g),
    ey: isIn2(u, 3.6, 5.4) ? 1 : 0,
    thought: thoughtOf(read, g, away),
    low: [lowOf(letsGo(left, away)), lowOf(letsGo(right, away))],
    screen: () => {
      r(gx, gy, gw, gh, WALL);
      other(glass, {
        x,
        down: -hops(g),
        ...u < TAKEN ? { ex: away === 0 ? -1 : 0, look: isIn2(u, 3.4, 5.6) ? "happy" : "open", busy: isReaching || u > PUSHED + 2 ? 1 : 0 } : studying(read, g),
        step: away > 0 ? Math.floor(away * 6) % 2 : g > 0 ? stepping(g, [GOES, GONE]) : stepping(u, [0, 3.2], [5.6, 8], [PUSHED + 0.5, PUSHED + 4])
      });
      if (u >= TAKEN)
        reads(glass, x, -hops(g), ease(u, TAKEN, SENT));
    },
    front: () => {
      if (isIn2(u, 3.4, PUSHED))
        letter(at, y + drops);
      if (isIn2(u, 7.4, PUSHED))
        reach2(glass, x, mix2(gx + x - 3, pass[0] + 13, ease(u, 7.4, 9) * (1 - leaves)), stub);
      if (isIn2(u, PUSHED, TAKEN)) {
        const back = ease(u, PUSHED, PUSHED + 3);
        const [hx, hy] = heldBy(glass, x, 0);
        const brings = ease(u, PUSHED + 3, TAKEN);
        const cx = mix2(mix2(pass[0] + 7.5, hx, Math.max(back, leaves)), gx + x + 7.5, brings);
        letterAt(cx, mix2(pass[1] + 4.5, hy, back) + 3 * brings, 1 - Math.max(back, leaves), glass);
        if (isReaching)
          reach2(glass, x, Math.min(cx + mix2(5.5, 2.5, back), gx + x - 3), mix2(stub, gy + gh - 9, back));
      }
      holds(letsGo(left, away));
      holds(letsGo(right, away));
    }
  };
};
var leansOut = ({ u, read, g, away }, place) => {
  const { glass, pass, hands } = place;
  const [gx, gy, gw, gh] = glass;
  const { drops, leaves } = goesAway(away);
  const near = ease(u, 11, 13.6) - ease(u, POPS + 1.5, POPS + 4);
  const x = walking2(glass, u, 5.4, g) + (frontOf(place) - middleOf(glass)) * near + (gw + 12) * leaves;
  const out = ease(u, 12.6, 15.8);
  const isReaching = isIn2(u, 12.6, POPS + 2);
  const [lx, ly] = lapOf(place);
  const open = ease(u, POPS + 2.5, POPS + 4.5);
  const at = mix2(pass[0], lx, ease(u, POPS + 0.4, POPS + 2)) - open;
  const { along, down: line, up } = following(read, 3, 2);
  const y = mix2(pass[1], ly, ease(u, POPS, POPS + 1)) + up + tucked(g);
  const wide = 15 + 2 * open;
  const takes = ease(u, POPS - 2.5, POPS);
  const [left, right] = g >= TUCKED ? [comesUp(g), comesUp(g)] : [towards(hands[0], [at - 2, y + 2], takes), towards(hands[1], [at + wide - 2, y + 2], takes)];
  const stub = Math.min(gy + gh - 6, pass[1] + 1);
  const starts = ease(u, POPS + 0.5, POPS + 1.5) * (1 - up) * (1 - ease(g, 0, 1));
  return {
    ex: mix2((ease(u, 8, 9) + ease(u, 11.2, 12)) * (1 - ease(g, GOES, GONE)), along - 2, starts),
    ey: line * starts,
    isAside: false,
    look: isIn2(u, 9.4, 11.2) ? "happy" : undefined,
    lift: 0,
    thought: thoughtOf(read, g, away),
    low: [lowOf(letsGo(left, away)), lowOf(letsGo(right, away))],
    screen: () => {
      r(gx, gy, gw, gh, WALL);
      other(glass, {
        x,
        down: -hops(g),
        ...u < GOT ? { ex: away > 0 ? 0 : -1, look: isIn2(u, 8.8, 11) ? "happy" : "open", busy: isReaching ? 1 : 0, step: stepping(u, [5.4, 8.6], [11, 13.6], [POPS + 1.5, POPS + 4]) } : g === 0 ? waiting(read) : { ...says(g), step: stepping(g, [GOES, GONE]) },
        ...away > 0 && { step: Math.floor(away * 6) % 2 }
      });
    },
    front: () => {
      const [hx, hy] = heldBy(glass, x, 0);
      if (u < POPS) {
        const cx = mix2(hx, pass[0] + 7.5, out * (1 - leaves));
        letterAt(cx, mix2(hy, pass[1] + 4.5, out), out * (1 - leaves), glass);
        if (isReaching)
          reach2(glass, x, Math.min(gx + x - 3, cx + mix2(3.5, 5.5, out)), mix2(gy + gh - 9, stub, out));
        else
          behind(glass, () => r(cx + 3, hy, 3, 2, HAND));
      } else {
        const back = Math.max(ease(u, POPS, POPS + 2), leaves);
        if (isReaching)
          reach2(glass, x, mix2(pass[0] + 13, gx + x - 3, back), mix2(stub, gy + gh - 9, back));
        if (open === 0)
          letter(at, y + drops);
        else if (g < TUCKED)
          page(at, y + drops, wide, 9 + 2 * open);
      }
      holds(letsGo(left, away));
      holds(letsGo(right, away));
    }
  };
};
var portrait = (x, floor, { color, worn }, isShut) => {
  r(x - 6, floor - 8, 12, 8, CLAY);
  if (worn === undefined)
    ownHat(x - 6, floor - 8, color);
  worn?.body(x - 6, floor - 8, floor);
  worn?.face(x - 4, floor - 6);
  [x - 4, x + 3].forEach((q) => r(q, floor - (isShut ? 5 : 6), 1, isShut ? 1 : 2, INK));
};
var calls = ({ to = 0, was, isSeen }, u, away, { glass }, known) => {
  const { leaves } = goesAway(away);
  return {
    ex: 0,
    ey: 0,
    isAside: isSeen === true && u > TYPED + 1 && away === 0,
    lift: 0,
    low: [0, 0],
    screen: () => {
      const [x, y, w, h] = glass;
      r(x, y, w, h, WALL);
      const comes = was === undefined ? ease(u, 0, 2) : ease(u, 1, 2.5);
      if (was !== undefined && comes === 0)
        portrait(x + 9, y + h - 1 + 14 * ease(u, 0, 1), known(was), false);
      else
        portrait(x + 9, y + h - 1 + 14 * Math.max(1 - comes, leaves), known(to), isSeen !== true && isNodding(u, ARRIVES - 0.5));
      const go = Math.max(ease(u, TYPED, ARRIVES), leaves);
      const left = x + 13 - go * 13;
      const wide = Math.round((w - 15) * (1 - go) * comes);
      if (wide < 2)
        return;
      r(left + 1, y + 2, wide, 8, PAPER);
      r(left + 1, y + 10, 2, 2, PAPER);
      r(left + 3, y + 4, Math.min(wide - 4, u * 2), 2, CLAY);
      r(left + 3, y + 7, Math.min(wide - 7, Math.max(0, u - 5) * 2.4), 1, LINE);
    }
  };
};
var throws = (_, t, away) => ({ ex: 0, ey: 0, isAside: isIn2(t, 1, 9) && away === 0, lift: 5 * during2(t, 0.5, 7, 2.5) * (1 - ease(away, 0, 1)), low: [0, 0] });
var MESSAGE = {
  id: "message",
  title: "Messaging a subagent",
  when: "When Claude writes to one of its own agents",
  turns: [
    { id: "plane", name: "A paper plane", flies: true, still: 7, lasts: 9, next: 7, holds: 0, pose: throws },
    { id: "call", name: "A call", still: 12, lasts: 15, next: 12.5, holds: 8, pose: calls }
  ]
};
var LETTER = {
  id: "letter",
  title: "Letters between sessions",
  when: "When Claude writes to another session, or hears from one",
  turns: [
    { id: "jelly", name: "Pushed through the screen", still: 9, holds: 5.6, gives: pushesIn, gets: comesThrough },
    { id: "walk", name: "Handed over", still: 9.5, holds: 5.4, gives: isTaken, gets: leansOut }
  ]
};
var stage = (show, at, isRight, known) => {
  const { way, isGetting, t, away = 0 } = show;
  const place = placeAt(at, isRight);
  const message = messageOf(show);
  if (message !== undefined)
    return message.pose(show, t, away, place, known);
  const { gives, gets } = LETTER.turns.find(({ id }) => id === way) ?? { gives: pushesIn, gets: comesThrough };
  return (isGetting ? gets : gives)({ u: Math.min(t, opens(show)), read: show.line ?? 0, g: Math.max(0, t - opens(show)), away }, place);
};

// vendor/busy-clawd/hooks/nap.ts
var mix3 = (from, to, p) => from + (to - from) * p;
var at = (from, to, p) => Math.round(mix3(from, to, p));
var bump2 = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
var REPEATS = 3;
var WAITS = 5;
var TURNS = 3.5;
var typedAt = (t, most) => {
  if (t < WAITS)
    return { letters: t < 0 ? 0 : 1, turned: 1 };
  const fills = most / REPEATS;
  const p = (t - WAITS) % (fills + TURNS);
  return p < fills ? { letters: Math.min(most, 1 + Math.floor(p * REPEATS + 0.001)), turned: 1 } : { letters: 0, turned: (p - fills) / TURNS };
};
var BEFORE_KEY = -25;
var STILL_PAGE = 8;
var PITCH = 5;
var roomOn = (w, h) => [Math.floor((w - 2) / PITCH), Math.floor((h - 2) / PITCH)];
var letters = (x, y, across, many) => {
  const lines = Math.ceil(many / across);
  const inLine = (j) => Math.min(across, many - j * across);
  const deep = (i) => Math.ceil((many - i) / across) * PITCH - 1;
  times(Math.min(across, many), (i) => put(x + i * PITCH + 1, y, 1, deep(i), INK));
  times(lines, (j) => {
    const top = y + j * PITCH;
    put(x, top - (j === 0 ? -1 : 2), across * PITCH - 1, j === 0 ? 1 : 4, PAPER);
    if (j > 0)
      put(x, top - 2, inLine(j - 1) * PITCH - 1, 1, INK);
    put(x, top, inLine(j) * PITCH - 1, 1, INK);
    if (j === lines - 1)
      put(x, top + 3, inLine(j) * PITCH - 1, 1, INK);
  });
  times(Math.min(across, many) - 1, (i) => put(x + i * PITCH + 4, y, 1, deep(i + 1), PAPER));
  times(many, (i) => put(x + i % across * PITCH + 2, y + Math.floor(i / across) * PITCH + 1, 1, 1, INK));
};
var COARSE = ["####", "..#.", ".#..", "####"];
var coarseLetters = (x, y, full) => {
  if (paint.isCoarsest)
    return times(Math.ceil(full * 3), (j) => r(x, y + j * 8, Math.min(28, (full * 3 - j) * 30), 4, INK));
  times(Math.ceil(full * 6), (i) => COARSE.forEach((row, j) => r(x + i % 3 * 10 + row.indexOf("#") * 2, y + Math.floor(i / 3) * 10 + j * 2, (row.lastIndexOf("#") - row.indexOf("#") + 1) * 2, 2, INK)));
};
var zeds = (x, y, w, h, t) => {
  const [across, down] = roomOn(w, h);
  const most = across * down;
  const { letters: typed, turned } = typedAt(t, most);
  r(x, y, w, h, PAPER);
  if (paint.isCoarse)
    return coarseLetters(x + 2, y + (paint.isCoarsest ? 4 : 2), typed / most);
  const gone = Math.round((h + 2) * ease(turned, 0, 1));
  within(x, y, x + w, y + h, () => {
    if (turned < 1) {
      within(x, 0, x + w, y + h - gone, () => letters(x + 2, y + 2 - gone, across, most));
      r(x, y + h - gone, w, 2, PALE);
    }
    const top = turned < 1 ? y + h + 2 - gone : y;
    if (typed > 0)
      letters(x + 2, top + 2, across, typed);
    if (typed < most && (t >= 0 || Math.floor((t - BEFORE_KEY) / 5) % 2 === 0))
      r(x + 2 + typed % across * PITCH, top + 2 + Math.floor(typed / across) * PITCH, 1, 4, INK);
  });
};
var [NODS2, JERKS, IS_AWAKE, BREATHES, DROPS, HITS, SETTLES] = [6, 12, 13.6, 20, 21.4, 24.2, 26.3];
var LIES = 28;
var BREATH = 34;
var STILL_ASLEEP = LIES + BREATH;
var [LIFTS, IS_UP, DROPS_KEY, LOOKS2, LOOKED] = [QUIET + 1, QUIET + 9, QUIET + 14, QUIET + 18, QUIET + 32];
var CLEARS = QUIET + 26;
var WAKES = QUIET + 34;
var WAKES_ON_BOX = QUIET + 20;
var LOOKS_AGAIN = QUIET + 18;
var downAt = (t) => {
  if (t < NODS2)
    return 0;
  if (t < JERKS)
    return 0.22 * ease(t, NODS2, JERKS);
  if (t < IS_AWAKE)
    return 0.22 * (1 - ease(t, JERKS, IS_AWAKE));
  if (t < DROPS)
    return -0.06 * bump2(t, BREATHES, DROPS);
  if (t < HITS)
    return ((t - DROPS) / (HITS - DROPS)) ** 2;
  return 1 + 0.12 * bump2(t, HITS, SETTLES);
};
var isShutAt2 = (t) => isIn(t, 9, JERKS) || t >= DROPS;
var stillDown = ({ rung = 0, leaving = 0 }) => (1 - ease(rung, LIFTS, IS_UP)) * (1 - ease(leaving, 0, 1));
var FLOPS = 0.7;
var leftArm = (p, [x], up, down) => stub(x - at(4, 5, p), at(up, down, Math.max(0, p)));
var rightArm = (p, [x, , w], up, down) => stub(x + w - at(1, 0, p), at(up, down, Math.max(0, p)), true);
var reaches = (p, [x, , w], up, down, far, high) => {
  const y = at(up, down, p);
  stub(x + w - 1, y, true);
  if (Math.round(2 * p) > 0)
    stub(x + w - 1 + Math.round(2 * p), y, true);
  if (p < FLOPS)
    hand(x + w + at(far, 5, p), at(high, down, p));
  else if (!paint.isCoarse)
    r(x + w + at(far, 5, p), y, 4, 3, HAND);
};
var legsTo = ([x, y, , h], ground) => {
  const long = ground - y - h + 1;
  if (long > 1)
    [2, 6, 16, 20].forEach((q) => r(x + q, y + h - 1, 2, long, CLAY));
};
var ON_LAPTOP = {
  up: [12, 27, 24, 17],
  down: [17, 30, 27, 14],
  face: [7, 12],
  line: 41,
  clock: -12,
  floor: 48,
  side: 3,
  lean: 2,
  behind: (p, box) => {
    legsTo(box, 48);
    leftArm(p, box, 35, 41);
    reaches(p, box, 35, 38, 3, 35);
  }
};
var onGiant = (isRight) => ({
  up: [isRight ? 14 : 6, 20, 24, 16],
  down: [isRight ? 11 : 5, 26, 27, 14],
  face: [7, 12],
  line: 40,
  clock: 58,
  behind: (p, box) => {
    legsTo(box, 40);
    leftArm(p, box, 28, 36);
    rightArm(p, box, 28, 36);
  }
});
var ON_BIG = {
  up: [12, 23, 24, 20],
  down: [14, 28, 28, 14],
  face: [7, 12],
  line: 42,
  clock: 58,
  perch: 40,
  behind: (p, box) => {
    if (p >= FLOPS)
      return;
    leftArm(p, box, 32, 39);
    rightArm(p, box, 32, 39);
  },
  over: (p, [x, , w]) => {
    if (p < FLOPS)
      return [x - 4, x + w].forEach((q) => hand(q, at(36, 39, p)));
    const y = paint.isCoarse ? 38 : 40;
    within(0, 0, 60, y + 3, () => [0, 2].forEach((q) => {
      stub(x - 5 + q, y);
      stub(x + w - 2 + q, y, true);
    }));
  }
};
var ON_SMALL = {
  up: [10, 28, 24, 18],
  down: [17, 33, 27, 14],
  face: [7, 12],
  line: 44,
  clock: 58,
  floor: 48,
  side: 3,
  lean: 2,
  behind: (p, box) => {
    if (!paint.isCoarse)
      [2, 17].forEach((q) => r(box[0] + q - 4 * Math.max(0, p), 46, 5, 2, HAND));
    leftArm(p, box, 36, 44);
    reaches(p, box, 36, 41, 2, 37);
  }
};
var LID2 = 32;
var OVER_LID = {
  up: [10, 20, 24, 14],
  down: [11, 21, 27, 14],
  face: [5, 12],
  line: 30,
  clock: 54,
  floor: LID2,
  lid: LID2,
  behind: (p) => {
    const gone = 6 * Math.max(0, Math.min(1, (p - 0.25) / (FLOPS - 0.25)));
    hand(2 + gone, 41);
    hand(38 - gone, 41);
  },
  over: (p, [x, , w]) => {
    if (p < FLOPS)
      return;
    const long = Math.round(6 * Math.min(1, p));
    [x + 1, x + w - 6].forEach((q, i) => {
      r(q, LID2, 5, long, CLAY);
      within(q, LID2, q + 5, LID2 + long, () => dressed.hang?.(q, LID2, i === 1));
    });
  }
};
var BOX2 = {
  up: [12, 28, 24, 16],
  down: [11, 34, 27, 14],
  face: [4, 14],
  line: 48,
  clock: 58,
  behind: (p, box) => {
    legsTo(box, 48);
    leftArm(p, box, 36, 44);
    rightArm(p, box, 36, 44);
  }
};
var lying = ([x, y, w, h], lean) => {
  paint.wider = w - 24;
  if (lean > 0) {
    r(x + lean, y, w - lean, 2, CLAY);
    r(x + lean / 2, y + 2, w - lean / 2, 3, CLAY);
    r(x, y + 5, w, h - 5, CLAY);
  } else
    r(x, y, w, h, CLAY);
  paint.head = [x, y];
  dressed.body?.(x, y, h);
};
var stuckKey = (x, y, rung, floor) => {
  const u = Math.max(0, rung - DROPS_KEY);
  if (rung < LIFTS + 2 || paint.isCoarse)
    return;
  within(0, 0, 60, floor, () => {
    r(x, y + 1.6 * u * u, 4, 3, PALE);
    r(x + 1, y + 1 + 1.6 * u * u, 2, 1, GRAY);
  });
};
var sleeps = ({ up, down, face: [across, gap], line, floor = line, side = 0, lean = 0, lid, perch, behind, over }, around, moment, hasKey) => {
  const { t, rung, leaving = 0 } = moment;
  const isWaking = rung !== undefined;
  const p = downAt(t) * stillDown(moment);
  const q = Math.max(0, downAt(t - 0.7) * stillDown({ ...moment, rung: Math.max(0, (rung ?? 0) - 0.7) }));
  const breath = t > LIES && !isWaking && leaving === 0 ? Math.round((1 - Math.cos((t - LIES) / BREATH * Math.PI * 2)) / 2) : 0;
  const [x, y, w, h] = [0, 1, 2, 3].map((i) => at(up[i] ?? 0, down[i] ?? 0, p));
  const him = (from, to) => within(from, -HEIGHT, to, lid ?? HEIGHT, () => lying([x, y - breath, w, h + breath], p > FLOPS ? lean : 0));
  him(Math.max(x + w, around.edge), 2 * WIDTH);
  around.behind();
  behind(p, [x, y, w, h]);
  paint.lid = p >= FLOPS ? perch ?? lid : lid;
  him(-WIDTH, around.edge);
  delete paint.lid;
  paint.head = [x, y];
  const isAwake = (rung ?? 0) >= IS_UP - 2;
  const look = leaving > 0.6 ? "open" : isAwake ? isIn(rung ?? 0, LOOKS2 + 5, LOOKS2 + 7) ? "shut" : "open" : isShutAt2(t) ? "shut" : "open";
  const rests = Math.max(down[1] + 1, line - Math.max(5, dressed.beard ?? 0));
  const [from, to] = [up[1] + 4, hasKey && paint.isCoarse ? Math.min(35, rests) : rests];
  const eye = x + Math.floor((w - 24) / 2) + at(across, gap === 12 ? 7 : across + 1, q) + Math.round((paint.isCoarse ? Math.min(1, side) : side) * q) + (hasKey && isIn(rung ?? 0, LOOKS2, LOOKED) ? 2 : 0);
  eyes(eye, at(from, to, q), look, gap);
  if (hasKey && isWaking && leaving === 0)
    stuckKey(eye + gap - 3, at(from, to, q) + 5, rung, floor);
  paint.wider = 0;
  around.front();
  over?.(p, [x, y, w, h]);
};
var napping = (bed, desk, glass, screen, moment, shown) => {
  const behind = () => {
    desk.behind(screen);
    if (shown !== undefined)
      clock(shown, bed.clock);
  };
  sleeps(bed, { behind, front: desk.keys, edge: glass - 2 }, moment, true);
};
var flopped = (moment) => sleeps(BOX2, { behind: () => {
  return;
}, front: () => {
  return;
}, edge: WIDTH }, moment, false);

// vendor/busy-clawd/hooks/thoughts.ts
var mix4 = (from, to, p) => from + (to - from) * p;
var wave2 = (t, period) => Math.sin(t / period * Math.PI * 2);
var arc2 = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
var risesFrom = (x) => {
  const { hat, held } = dressed;
  const [left] = paint.head;
  const over = (from, to) => Math.max(hat?.over(from - hat.x, to - hat.x) ?? 0, held?.(from - left, to - left) ?? 0);
  let at = x + 22;
  while (over(at - 1, at + 3) > 2 || over(at + 1, at + 6) > 5)
    at -= 1;
  return at;
};
var trail = (x, y, size, color, gone = 0) => {
  const from = risesFrom(x);
  const at = (left, top, big) => r(mix4(left, x + 17, gone), mix4(top, y - 16, gone), big, big, color);
  if (size > 0.3)
    at(from + 2, y - 8, 3);
  if (size > 0 && !paint.isCoarse)
    at(from, y - 4, 2);
};
var DOTS = [1, 2, 3, 2];
var dotsAt = (t) => pick(DOTS, Math.floor(t / 8));
var dot = (x, y, i) => r(x + 11 + i * 5, y - 16, 3, 3, INK);
var loop = (x, y, t) => times(dotsAt(t), (i) => dot(x, y, i));
var gathered = (t, plain) => Math.min(3, dotsAt(plain - Math.floor(t)) + Math.floor(t / 3));
var FLATTER = 2;
var bubble = (x, y, size, dots, color = PALE, gone = 0, flat = 0) => {
  const top = y - 20;
  if (size > 0.45) {
    const across = Math.round(12 * ease(size, 0, 1)) * 2;
    const tall = Math.round(10 * ease(size, 0, 1));
    const less = Math.round(FLATTER * flat);
    const left = x + 6 + Math.round((24 - across) * 0.6);
    r(left, top + 11 - tall, across, tall - 2 - less, color);
    r(left + 2, top + 10 - tall, across - 4, tall - less, color);
  }
  trail(x, y, size, color, gone);
  if (size >= 1)
    dots();
};
var thought = (x, y, t, size) => bubble(x, y, size, () => loop(x, y, t));
var staysFor = (i, plain, into) => i < dotsAt(plain) ? 1 : Math.min(1, 2 * into);
var BONKS = [8, 21, 34];
var bonks = {
  id: "bonk",
  name: "Bonks his forehead on the desk",
  lasts: 48,
  still: 35,
  isAtDesk: true,
  words: /^(Smooshing|Kneading|Crunching|Hashing|Befuddling|Puzzling|Flummoxing|Honking)$/i,
  pose: (t) => {
    const down = BONKS.reduce((sum, at) => sum + ease(t, at - 5, at) - ease(t, at + 3, at + 8) - 0.18 * arc2(t, at, at + 2.5), 0);
    return { dip: 7 * down, ey: 1.5 * down, look: down > 0.5 ? "shut" : "open" };
  },
  draw: (t, { x, y, size, into, plain }) => {
    if (into < 0.5)
      return thought(x, y, plain, size);
    const many = BONKS.filter((at) => t >= at).length;
    const hop = BONKS.reduce((sum, at) => sum + arc2(t, at, at + 4), 0);
    bubble(x, y, size, () => times(Math.max(1, many), (i) => r(x + 11 + i * 5, y - 16 - (i === many - 1 ? hop * 2 : 0), 3, 3, INK)));
  }
};
var TURNS2 = [[4, 30], [34, 60]];
var turnedBy = (t) => TURNS2.reduce((sum, [from, to]) => sum + ease(t, from, to), 0);
var spins = {
  id: "spin",
  name: "Spins slowly round",
  lasts: 64,
  still: 14,
  words: /^(Flibbertigibbeting|Spinning|Swirling|Whirring|Whirlpooling|Orbiting|Twisting|Whisking|Topsy-turvying|Churning)$/i,
  pose: (t) => {
    const p = turnedBy(t) % 1;
    const step = p > 0.03 && p < 0.97 ? Math.floor(t / 3) % 2 : -1;
    return { turned: p < 0.5 ? p * 48 : (p - 1) * 48, ex: 0, ey: 0, feet: [step === 0 ? 1 : 0, step === 1 ? 1 : 0], offKeys: during(t, 0, 64) };
  },
  draw: (t, { x, y, size, into, plain }) => {
    if (into < 0.5)
      return thought(x, y, plain, size);
    const gone = turnedBy(t) * 18;
    bubble(x, y, size, () => within(x + 8, y - 20, x + 28, y - 10, () => times(4, (i) => r(x + 5 + (i * 6 + gone + 6) % 24, y - 16, 3, 3, INK))));
  }
};
var BEAT = 4;
var [FIRST, THROWS, SLIPS] = [16, 12, 6];
var throwAt = (nth) => FIRST + nth * BEAT;
var ALL_BACK = throwAt(THROWS + 2) + SLIPS;
var handOf = (nth) => nth % 2 === 0 ? 0 : 1;
var whereIs = (i, t) => {
  const nth = pick([0, 2, 1], i);
  const [caught, last] = [throwAt(nth) - BEAT, throwAt(THROWS + nth)];
  if (t < caught - SLIPS || t >= last + SLIPS)
    return { from: "bubble", to: "bubble", p: 0 };
  if (t < caught)
    return { from: "bubble", to: handOf(nth), p: 1 - (caught - t) / SLIPS };
  if (t >= last)
    return { from: handOf(THROWS + nth), to: "bubble", p: (t - last) / SLIPS };
  const now = nth + 3 * Math.floor((t - caught) / (3 * BEAT));
  const [from, since] = [handOf(now), t - throwAt(now)];
  return since < 0 ? { from, to: from, p: 0 } : { from, to: from === 0 ? 1 : 0, p: since / (2 * BEAT) };
};
var [LETS_GO2, WAITS2, GIVES3] = [4.8, 2.4, 0.4];
var swings = (hand, t) => {
  const [first, last] = [throwAt(hand), throwAt(THROWS + 2 - hand)];
  if (t < first - BEAT)
    return WAITS2 * ease(t, 2, 8);
  if (t >= last)
    return LETS_GO2 * (1 - ease(t, last + 1, last + 8));
  const p = (t - first + 2 * BEAT) % (2 * BEAT);
  if (p < BEAT)
    return mix4(LETS_GO2, WAITS2, ease(p, 0, BEAT - 1));
  return p < BEAT + 1.5 ? mix4(WAITS2, GIVES3, ease(p, BEAT, BEAT + 1.5)) : mix4(GIVES3, LETS_GO2, ease(p, BEAT + 1.5, 2 * BEAT));
};
var raised = (hand, t) => !paint.isCoarse ? swings(hand, t) : swings(hand, t) > 3.4 ? 4 : 0;
var juggles = {
  id: "juggle",
  name: "Juggles his three dots",
  lasts: ALL_BACK + 8,
  still: 36,
  words: /^(Juggling|Prestidigitating|Razzle-dazzling|Razzmatazzing|Orchestrating|Choreographing|Tomfoolering|Shenaniganing)$/i,
  pose: (t) => {
    const { from, to, p } = whereIs(0, t);
    const at = (place) => place === "bubble" ? 0 : place === 0 ? -2.4 : 2.4;
    return { arms: [raised(0, t), raised(1, t)], ex: mix4(at(from), at(to), ease(p, 0, 1)), ey: from === to && from !== "bubble" ? 0 : -1, offKeys: during(t, 0, ALL_BACK + 8, 5) };
  },
  draw: (t, { x, y, size, front, into, plain }) => {
    const [side, top] = paint.head;
    const busy = during(t, 0, ALL_BACK + 6, 5) * into;
    if (front < 16) {
      const hang = top + 8 + 5 * (1 - busy);
      within(side - LEFT, 0, side, top + front, () => stub(side - 4, hang - raised(0, t) * into));
      within(side + 24, 0, side + 24 + LEFT, top + front, () => stub(side + 23, hang - raised(1, t) * into, true));
    }
    const { arms } = paint;
    const flat = (ease(t, FIRST - 1, FIRST + 3) - ease(t, throwAt(THROWS) - 3, throwAt(THROWS) + 1)) * into;
    bubble(x, y, size, () => {
      return;
    }, PALE, busy, flat);
    const there = ease(size, 0, 1);
    const home = (i) => [x + 18 + 2.4 * (1 - there) + (i - 1) * 5 * there - 2, y - 11 - 5 * there];
    const tall = paint.isCoarse ? 4 : 3;
    const over = (hand, up) => Math.round(arms[hand][1] + raised(hand, t) * into) - up - tall;
    const beside = (hand) => !paint.isCoarse ? arms[hand][0] + 2 * hand : 4 * (hand === 0 ? Math.floor(arms[0][0] / 4) : Math.ceil((arms[1][0] + 1) / 4));
    const place = (i) => {
      const { from, to, p } = whereIs(i, t);
      const [homeX, homeY] = home(i);
      if (from === "bubble") {
        if (to === "bubble")
          return [homeX, homeY];
        const [begins, ends, falls] = to === 1 ? [0.1, 0.85, 1.6] : [0.5, 0.95, 1.2];
        return [mix4(homeX, beside(to), ease(p, begins, ends)), mix4(homeY, over(to, WAITS2), p ** falls)];
      }
      if (to === "bubble")
        return [mix4(beside(from), homeX, ease(p, 0.1, 0.7)), mix4(over(from, LETS_GO2), homeY, 1 - (1 - p) ** 2)];
      if (from === to)
        return [beside(from), arms[from][1] - tall];
      const [highest, steep] = from === 0 ? [top - (paint.isCoarse ? 8 : 10), 4] : [top - (paint.isCoarse ? 5.5 : 4.5), 2];
      const [starts, ends] = [over(from, LETS_GO2), over(to, WAITS2)];
      return [mix4(beside(from), beside(to), ease(p, 0, 1)), mix4(starts, ends, p) - (mix4(starts, ends, 0.5) - highest) * (1 - Math.abs(2 * p - 1) ** steep)];
    };
    const many = t < ALL_BACK ? gathered(t, plain) : Math.max(dotsAt(plain), 3 - Math.floor((t - ALL_BACK) / 3));
    times(many, (i) => {
      const [a, b] = place(i);
      const [homeX, homeY] = home(i);
      const big = half(3 * there * staysFor(i, plain, into));
      const [left, high] = [mix4(homeX, a, into * there), mix4(homeY, b, into * there)];
      const low = y - 10 - Math.round(FLATTER * flat);
      if (paint.isCoarse) {
        const [column, row] = [4 * Math.round(left / 4), 4 * Math.round(high / 4)];
        if (row + 4 <= low)
          put(homeX, homeY, big, big, INK);
        else if (big > 1)
          put(column, row, 4, 4, LINE);
        return;
      }
      put(half(left), half(high), big, big, LINE);
      within(x + 6, 0, x + 30, low, () => put(half(left), half(high), big, big, INK));
    });
  }
};
var THREAD = [
  [16, -11, 5, true],
  [16, -6, 8],
  [24, -6, 5, true],
  [18, -1, 7],
  [11, 0, 7],
  [4, 1, 7],
  [-2, 2, 6],
  [-3, 2, 6, true],
  [-3, 8, 8],
  [5, 9, 7],
  [12, 10, 7],
  [19, 11, 8],
  [26, 9, 2, true],
  [19, 9, 7],
  [12, 10, 7],
  [5, 11, 7],
  [-3, 12, 8],
  [-3, 13, 2, true],
  [-2, 14, 8],
  [6, 13, 7]
];
var isLeftward = (i) => i >= 3 && i <= 6 || i >= 13 && i <= 16;
var THICK_THREAD = [[16, -12, 6, true], [16, -6, 8], [24, -6, 8, true], [0, 0, 26], [-2, 0, 12, true], [-2, 10, 28]];
var longOf = (thread) => thread.reduce((sum, [, , long]) => sum + long, 0);
var tangles = {
  id: "tangle",
  name: "Gets tangled in his thought",
  lasts: 74,
  words: /^(Noodling|Bamboozling|Canoodling|Discombobulating|Unravell?ing|Reticulating|Wrangling|Finagling|Fiddle-faddling|Slithering)$/i,
  pose: (t) => ({ lean: 1.4 * during(t, 26, 50, 3) * wave2(t - 26, 8), ex: isIn(t, 4, 12) ? 3 : isIn(t, 12, 20) ? -3 : 2 * during(t, 24, 52, 3) * wave2(t - 26, 8), ey: isIn(t, 4, 24) ? 1 : 0, look: isIn(t, 30, 33) || isIn(t, 46, 50) ? "shut" : "open" }),
  draw: (t, { x, y, size, front, into, plain }) => {
    const out = (ease(t, 3, 26) - ease(t, 52, 70)) * into;
    thought(x, y, plain, size);
    if (out === 0)
      return;
    const [side, top] = paint.head;
    const [thread, thick] = paint.isCoarse ? [THICK_THREAD, 2] : [THREAD, 1];
    let left = longOf(thread) * out * size;
    within(-20, 0, 100, top + front, () => thread.forEach(([a, b, long, isDown], i) => {
      const some = Math.min(long, left);
      left -= long;
      if (some <= 0)
        return;
      if (isDown === true)
        r(side + a, top + b, thick, some, PALE);
      else
        r(side + a + ((paint.isCoarse ? i === 3 : isLeftward(i)) ? long - some : 0), top + b, some, thick, PALE);
    }));
  }
};
var PUFFS = [[8, 16], [19, 27], [30, 38]];
var POPS2 = 46;
var fullAt = (t) => PUFFS.reduce((sum, [from, to]) => sum + ease(t, from, to), 0) / 3;
var CRAM = [
  [-1, 0, 0],
  [0, 0, 0],
  [1, 0, 0],
  [-2, 0, 0.05],
  [2, 0, 0.09],
  [0, -1, 0.19],
  [0, 1, 0.205],
  [-1, -1, 0.22],
  [1, 1, 0.235],
  [1, -1, 0.25],
  [-1, 1, 0.265],
  [-2, 1, 0.38],
  [2, -1, 0.41],
  [-2, -1, 0.45],
  [2, 1, 0.49],
  [3, 0, 0.54],
  [-3, 0, 0.58],
  [3, 1, 0.69],
  [-3, -1, 0.71],
  [3, -1, 0.73],
  [-3, 1, 0.75],
  [-4, 0, 0.83],
  [4, 0, 0.85],
  [4, -1, 0.87],
  [-4, 1, 0.89],
  [4, 1, 0.91],
  [-4, -1, 0.93]
];
var inCharacter = (x, y) => [4 * Math.round(x / 4), 4 * Math.round(y / 4)];
var grownAt = (i, full) => i < 3 ? 1 : Math.max(0, Math.min(1, (full - (CRAM[i]?.[2] ?? 1)) / 0.06));
var reaches2 = (y, full, there, quivers = 0) => {
  const more = Math.min(1, 1.8 * full);
  const top = Math.max(0, y - 10 - Math.round(10 * there + 4 * more));
  return [top, Math.min(y - 3, Math.max(y - 10, top + Math.round(10 * there + 8 * more))) - quivers];
};
var blows = {
  id: "blow",
  name: "Blows it up until it pops",
  lasts: POPS2 + 24,
  still: 28,
  words: /^(Percolating|Fermenting|Leavening|Proofing|Billowing|Bloviating|Pontificating|Incubating|Hullaballooing)$/i,
  pose: (t) => ({ dip: PUFFS.reduce((sum, [from, to]) => sum - 1.4 * arc2(t, from - 3, from + 1) + 1.6 * arc2(t, from, to), 0) + 2 * arc2(t, POPS2, POPS2 + 6), ex: 1, ey: isIn(t, 2, POPS2) ? -1 : 0, look: isIn(t, POPS2, POPS2 + 4) ? "shut" : "open" }),
  draw: (t, { x, y, size, into, plain }) => {
    const late = t - POPS2;
    const full = fullAt(t) * (late < 0 ? into * size : 1);
    const there = ease(size, 0, 1);
    const quivers = late < 0 && t > PUFFS[2][1] ? 0.6 * Math.max(0, wave2(t, 3)) * into : 0;
    const across = 2 * Math.round(12 * there + 9 * full + quivers);
    const [top, low] = reaches2(y, full, there, Math.round(quivers));
    const left = x + 6 + Math.round(14.4 * (1 - there) - 9 * full - quivers);
    const blown = fullAt(t);
    const some = Math.min(1, blown * 6) * into;
    const [highest, lowest] = reaches2(y, blown, 1);
    const [middle, center] = [x + 16 + some / 2, mix4(y - 16, (highest + lowest - 3) / 2, some)];
    const at = (column, row) => [middle + column * mix4(5, 4.5, Math.min(1, blown * 1.5) * into), center + row * 4.5];
    if (late >= 0) {
      const [side, head] = paint.head;
      const big = half(3 * (1 - ease(late, 5, 12)) * into * size);
      CRAM.forEach(([column, row], i) => {
        const [a, b] = at(column, row);
        const [over, down] = [half(a + column * 1.1 * ease(late, -2, 8)), half(Math.max(0, b + row * 0.6 * late - (0.9 + i * 5 % 7 * 0.12) * late + 0.3 * late ** 2))];
        const isOnHim = over > side - 3 && over < side + 24;
        const ground = isOnHim ? head - (dressed.hat?.over(over - side, over - side + 3) ?? 0) : y + 28;
        if (!paint.isCoarse)
          return within(-LEFT, 0, x + 42, ground, () => put(over, down, big, big, LINE));
        const [left, line] = inCharacter(over, down);
        if (big > 1 && left < x + 36 && line + 8 <= ground)
          put(left, line, 2, paint.isCoarsest ? 4 : 2, LINE);
      });
      return thought(x, y, plain, size * mix4(1, ease(late, 10, 20), into));
    }
    trail(x, y, size, PALE, ease(full, 0.4, 0.7));
    if (across < 7)
      return;
    r(left, top + 1 + Math.round(2 * some), across, low - top - 2 - 2 * Math.round(2 * some), PALE);
    r(left + 1, top + 1, across - 2, low - top - 2, PALE);
    r(left + 2 + Math.round(some), top, across - 4 - 2 * Math.round(some), low - top, PALE);
    within(left, top, left + across, low, () => CRAM.forEach(([column, row], i) => {
      const [a, b] = at(column, row);
      if (paint.isCoarse && full >= CRAM[3][2]) {
        const [first, line] = inCharacter(x + 16, center);
        if (i < 3 || grownAt(i, full) > 0.5)
          put(first + column * 4 + (paint.isCoarsest && row !== 0 ? 2 : 0), line + row * 4, 2, paint.isCoarsest ? 4 : 2, INK);
        return;
      }
      const grown = i < 3 ? i < gathered(t, plain) ? staysFor(i, plain, into) : 0 : grownAt(i, full);
      const big = half(3 * grown);
      put(half(a + (3 - big) / 2), half(b + (3 - big) / 2), big, big, INK);
    }));
  }
};
var DROPS2 = [[9, 0], [25, 3], [15, 5], [5, 7], [21, 9], [29, 2], [11, 6]];
var FALLS = 11;
var SOAKS = [14, 58];
var rains = {
  id: "rain",
  name: "Gets rained on",
  lasts: 80,
  still: 45,
  words: /^(Marinating|Drizzling|Precipitating|Misting|Infusing|Stewing|Simmering|Brewing|Thundering|Nebulizing)$/i,
  pose: (t) => ({ ex: isIn(t, 8, 20) ? 1 : 0, ey: isIn(t, 8, 20) ? -2 : isIn(t, 20, 60) ? 1 : 0, look: isIn(t, 22, 60) ? "shut" : "open", dip: 1.5 * during(t, 20, 62, 4), lean: 1.6 * during(t, 63, 74, 3) * wave2(t - 63, 4) }),
  draw: (t, { x, y, size, into, plain }) => {
    const dark = during(t, 2, 76, 12) * into;
    if (dark === 0)
      return thought(x, y, plain, size);
    const cloud = (color) => {
      const hump = Math.min(y - 20, Math.round(3 * dark));
      if (size >= 1 && hump > 0)
        r(x + 12, y - 20 - hump, 9, hump, color);
      bubble(x, y, size, () => loop(x, y, plain), color);
    };
    cloud(PALE);
    within(x - LEFT, y - Math.round(24 * dark), x + 36, y, () => cloud(GRAY));
    const now = t + FALLS * (1 - into);
    const [side, top] = paint.head;
    DROPS2.forEach(([dx, after]) => {
      const u = (now - SOAKS[0] - after) % FALLS;
      const began = now - u;
      if (now < SOAKS[0] + after || began > Math.min(t, SOAKS[1]))
        return;
      const at = x + dx;
      const isOnHim = at > side - 2 && at < side + 25;
      const ground = isOnHim ? top - (dressed.hat?.over(at - side, at - side + 1) ?? 0) : top + 16;
      const fallen = y - 10 + 34 * (u / FALLS) ** 1.6;
      if (paint.isCoarse && fallen < y - 4)
        return;
      if (fallen + 3 <= ground)
        r(at, fallen, 1, 3, BLUE);
      else if (isOnHim && fallen < ground + 3)
        [-1, 1].forEach((way) => r(at + way, ground - 1, 1, 1, BLUE));
    });
  }
};
var SILLIES = [bonks, spins, juggles, tangles, blows, rains];

// vendor/busy-clawd/hooks/tiny.ts
var EDGE = 32;
var SEAT = [18, 26];
var TINY_HEIGHT = 9;
var TINY_HOPS = 7;
var tinyAt = ({ id, age, seat, drop = 0, leaving, cut, isBlinking }, color) => {
  if (seat === undefined || drop >= TINY_HEIGHT)
    return;
  const t = age + id * 7;
  const isBusy = leaving === undefined;
  const isCut = cut !== undefined && leaving !== undefined;
  const hop = leaving === undefined || isCut || leaving >= TINY_HOPS ? 0 : 3 * Math.sin(leaving / TINY_HOPS * Math.PI);
  const x = SEAT[seat] ?? SEAT[0];
  const top = EDGE - 5 - Math.round(hop * 2) / 2 + Math.round(drop * 2) / 2 + (isBusy && t % 31 < 22 && Math.floor(t / 2) % 2 === 1 ? 0.5 : 0);
  within(x - 1, 0, x + 7, EDGE, () => {
    put(x + 2, top - 2, 2, 1, color);
    put(x + 1, top - 1, 4, 1, color);
    put(x, top, 6, 5, CLAY);
    const arm = top + (isCut ? 1 : 2.5);
    put(x - 0.5, arm, 0.5, 1, CLAY);
    put(x + 6, arm, 0.5, 1, CLAY);
    [1, 4].forEach((q) => isBlinking === true || !isBusy ? put(x + q - 0.5, top + 2, 1.5, 0.5, INK) : put(x + q, top + 1.5, 1, 1.5, INK));
  });
  if (drop > 0)
    return;
  const swings = isBusy ? Math.floor(t / 9) % 3 : 0;
  times(2, (i) => put(x + 1 + i * 3, Math.min(top + 5, EDGE), 1, 1.5 - (swings === i + 1 ? 0.5 : 0), CLAY));
};

// vendor/busy-clawd/hooks/swarm.ts
var TAU = Math.PI * 2;
var mix5 = (from, to, p) => from + (to - from) * p;
var clamp = (n) => Math.max(0, Math.min(1, n));
var dice = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
var EXACT = 10;
var manyFor = (done, most) => done <= EXACT ? done : EXACT + (most - EXACT) * (1 - Math.exp(-(done - EXACT) / 60));
var OPENS = 6;
var ROLLS = 3;
var [RUSHES, GREENS, ENDS] = [21, 33, 60];
var LONG_AGO = -1000;
var FRAME = 1 / 3;
var FRESH = { t: 0, shown: 0, was: 0, since: LONG_AGO, many: 0, born: [], taken: [], open: 0 };
var settled = (swarm, done) => ({
  ...swarm,
  shown: done,
  was: done,
  since: swarm.t + LONG_AGO,
  many: done,
  born: Array.from({ length: Math.min(EXACT, done) }, (_, i) => swarm.born[i] ?? swarm.t + LONG_AGO),
  taken: Array.from({ length: Math.min(EXACT, Math.max(0, done - EXACT)) }, (_, i) => swarm.taken[i] ?? swarm.t + LONG_AGO),
  open: OPENS
});
var BIG = 1.5;
var HIGH = 7 * BIG;
var wideOf = (n) => (String(n).length * 5 - 1) * sizeFor(n);
var sizeFor = (n) => n >= 1e4 ? 1 : BIG;
var digits = (cx, y, now, was, rolled, color) => {
  const size = sizeFor(now);
  const is = String(now);
  const old = String(was).padStart(is.length, " ");
  const from = half(cx - wideOf(now) / 2);
  const glyph = (letter, x, dy, edge, ink) => drawnBy(() => timeAt(0, 0, letter, ink)).forEach(([a, b, w, h]) => put(x + (a - Math.floor((TIME_WIDE - 4) / 2)) * size - edge, y + b * size + dy - edge, w * size + 2 * edge, h * size + 2 * edge, ink));
  within(from - 1, y - 0.5, from + wideOf(now) + 1, y + HIGH + 0.5, () => [...is].forEach((letter, i) => {
    const x = from + i * 5 * size;
    const before = old[i] ?? " ";
    const isSame = before === letter || rolled >= 1;
    const dy = isSame ? 0 : half((1 - ease(rolled, 0, 1)) * (HIGH + 2));
    for (const [edge, ink] of [[0.5, INK], [0, color]]) {
      glyph(letter, x, dy, edge, ink);
      if (!isSame && before !== " ")
        glyph(before, x, dy - HIGH - 2, edge, ink);
    }
  }));
};
var COARSE2 = [
  ["###", "#.#", "#.#", "#.#", "###"],
  [".#.", "##.", ".#.", ".#.", "###"],
  ["###", "..#", "###", "#..", "###"],
  ["###", "..#", ".##", "..#", "###"],
  ["#.#", "#.#", "###", "..#", "..#"],
  ["###", "#..", "###", "..#", "###"],
  ["###", "#..", "###", "#.#", "###"],
  ["###", "..#", "..#", ".#.", ".#."],
  ["###", "#.#", "###", "#.#", "###"],
  ["###", "#.#", "###", "..#", "###"]
];
var coarseNumber = (x, y, w, h, n, color) => {
  const [across, down] = [2, 4];
  const letters = [...String(n)];
  const left = x + 2 * Math.round((w - (letters.length * 4 - 1) * across) / 4);
  const top = 4 * Math.round((y + (h - 5 * down) / 2) / 4);
  letters.forEach((letter, i) => COARSE2[Number(letter)]?.forEach((row, j) => [...row].forEach((dot, k) => dot === "#" && r(left + (i * 4 + k) * across, top + j * down, across, down, color))));
};
var SHADES = ["#1f3d31", "#2f6b52", "#4fae84", "#9df0c8"];
var amongBy = ({ taken, t }, i) => {
  const from = taken[i];
  return i >= EXACT ? 1 : from === undefined ? 0 : ease(t, from, from + 16);
};
var sizeOf = ({ many }, i) => i < EXACT ? 1 : clamp(many - i);
var seenAt = (swarm, i, { x, y, z, size = 1 }) => {
  const from = swarm.born[i];
  if (i >= EXACT)
    return { x, y, z, size };
  if (from === undefined || swarm.t < from)
    return { x, y, z, size: 0 };
  const [far, among] = [1 + 1.1 * (1 - ease(swarm.t, from, from + 9)), amongBy(swarm, i)];
  return { x: x * far, y: y * far, z: mix5(1, z, among), size: mix5(1, size, among) };
};
var LONG2 = 5.6;
var placeOf = (i) => i < EXACT ? i / EXACT * LONG2 : i * 0.618034 % 1 * LONG2;
var wrapped = (s) => ((s + Math.PI) % TAU + TAU) % TAU - Math.PI;
var [FLOWS, TURNS3] = [0.13, 0.021];
var TURNS_OFF = 13.6;
var roundIt = ({ swarm, wide }, i, s, x, y) => {
  const isFront = Math.cos(s) > 0;
  const togo = wrapped(isFront ? s : s - Math.PI);
  const side = Math.sin((swarm.t - togo / FLOWS) * TURNS3) >= 0 ? 1 : -1;
  const clears = ease(TURNS_OFF - Math.abs(x), 0, TURNS_OFF - Math.min(wide + 1.2, 12)) * (isFront ? 1 : 1 - amongBy(swarm, i));
  const high = HIGH / 2 + 1.2 + (i < EXACT ? 0.6 : 3.4) * dice(i + 9);
  const own = side * y;
  return [mix5(y, side * 0.5 * (own + high + Math.sqrt((own - high) ** 2 + 1.5)), clears), clears];
};
var ribbon = (flight, i) => {
  const { t } = flight.swarm;
  const s = t * FLOWS - placeOf(i);
  const broad = i < EXACT ? 1.2 : 5;
  const [side, up] = [(dice(i) - 0.5) * broad, (dice(i + 50) - 0.5) * broad];
  const slow = t * TURNS3;
  const x = 13.8 * Math.sin(s);
  const [y, clears] = roundIt(flight, i, s, x, 10 * Math.sin(2 * s + slow) * (0.75 + 0.25 * Math.sin(slow * 1.7)));
  return [
    seenAt(flight.swarm, i, {
      x: x + side * Math.cos(t * 0.17 + i),
      y: y + up * Math.sin(t * 0.19 + i * 2) * (1 - clears),
      z: Math.cos(s + 0.6 * Math.sin(slow)),
      size: sizeOf(flight, i)
    })
  ];
};
var [RING2, TWIST] = [0.4, 7.5];
var vortexAt = (flight, i, ago) => {
  const { swarm } = flight;
  const t = swarm.t - ago;
  const isEarly = i < EXACT;
  const pulled = isEarly ? Math.max(0, t - (swarm.taken[i] ?? Infinity)) : t;
  const gone = isEarly ? pulled - 8 * (1 - Math.exp(-pulled / 8)) : t;
  const f = ((gone * (0.012 + 0.006 * dice(i)) + (isEarly ? RING2 : dice(i + 20))) % 1 + 1) % 1;
  const turn = (isEarly ? i * 2.39996 + 0.1 * (t - gone) - TWIST * RING2 ** 1.5 : dice(i + 40) * TAU) + TWIST * f ** 1.5 + 0.03 * gone;
  const far = mix5(21, 3, f ** 0.85) + (isEarly ? 1.1 * Math.sin(t * 0.07 + i * 2) * Math.exp(-gone / 10) : 0);
  return seenAt(swarm, i, { x: Math.cos(turn) * far, y: Math.sin(turn) * far * 0.74, z: Math.sin(turn) * 0.8 - 1.3 * clamp(f * 2 - 0.9), size: sizeOf(flight, i) * clamp(f * 8) * clamp((1 - f) * 7) });
};
var vortex = (flight, i) => (amongBy(flight.swarm, i) < 0.6 ? [0] : i < 60 ? [0, 0.8, 1.6] : [0, 0.9]).map((ago) => vortexAt(flight, i, ago));
var SWARM = {
  id: "swarm",
  title: "A swarm of agents",
  when: "While a workflow has more than five of them",
  turns: [
    { id: "ribbon", name: "A ribbon round the number", isInApp: true, most: 230, fly: ribbon },
    { id: "vortex", name: "A vortex round the number", isInApp: true, most: 170, fly: vortex }
  ]
};
var wayAt = (way) => pick(SWARM.turns, way);
var halfWide = ({ shown, was, since, t }) => mix5(wideOf(was), wideOf(shown), ease(t, since, since + 8)) / 2;
var RESERVED2 = 170;
var swarming = (x, y, w, h, swarm) => {
  const { t, shown, was, since, over = 0 } = swarm;
  const { most, fly } = wayAt(swarm.way);
  const [cx, cy] = [x + w / 2, y + h / 2];
  const rush = ease(over, 0, RUSHES);
  const flight = { swarm, many: manyFor(swarm.many, most), wide: halfWide(swarm) };
  const [wide, high] = [wideOf(shown) / 2 + 0.5, HIGH / 2 + 0.5];
  const dot = ({ x: a, y: b, z, size = 1 }, dim) => {
    const big = size * (z > 0.35 ? 1 : 0.5);
    if (size <= 0.2)
      return;
    const [left, top] = [cx + a * w * (1 - rush) / 32, cy + b * h * (1 - rush) / 26];
    const long = Math.max(0.5, half(big));
    put(half(left - big / 2), half(top - big / 2), long, long, SHADES[Math.round(clamp((z + 1) / 2 - dim) * 3)] ?? SHADES[0]);
  };
  const isOver = ({ x: a, y: b }) => Math.abs(a) < wide && Math.abs(b) < high;
  const every = rush > 0.97 ? [] : Array.from({ length: Math.ceil(Math.max(EXACT, flight.many)) }, (_, i) => fly(flight, i));
  let spare = MOST_PARTS - RESERVED2 - paint.parts.length - every.length;
  const all = every.map((its) => (spare -= its.length - 1) >= 0 ? its : its.slice(0, 1));
  const draw = (isFront) => all.forEach((its, i) => [...its].reverse().forEach((one, j) => {
    if (one.z > 0 === isFront && !(isFront && isOver(one) && i % 4 !== 0 && amongBy(swarm, i) >= 0.5))
      dot(one, (its.length - 1 - j) * 0.22);
  }));
  r(x, y, w, h, INK);
  const green = ease(over, RUSHES - 3, GREENS);
  if (green > 0)
    r(x, y, w, Math.round(h * green), GREEN);
  draw(false);
  digits(cx, cy - HIGH / 2 - 0.25, shown, was, (t - since) / ROLLS, PAPER);
  draw(true);
};
var swarmScreen = (x, y, w, h, swarm, bars) => {
  const { open, shown, over = 0 } = swarm;
  if (open < OPENS)
    bars();
  within(x, y, x + w, y + Math.round(h * open / OPENS), () => {
    if (!paint.isCoarse)
      return swarming(x, y, w, h, swarm);
    r(x, y, w, h, over > RUSHES ? GREEN : INK);
    coarseNumber(x, y, w, h, shown, PAPER);
  });
};
var swarmOf = (way, done, t = 60) => settled({ ...FRESH, run: 0, way, t }, done);

// vendor/busy-clawd/hooks/trials.ts
var isIn3 = (t, from, to) => t >= from && t < to;
var arc3 = (t, from, to) => isIn3(t, from, to) ? Math.sin((t - from) / (to - from) * Math.PI) : 0;
var [SIDE, WIDE2] = [-11, 11];
var PAGE = 2;
var PAGES = 12;
var ASKEW = [0, 0.5, -0.5, 0.5, 1, 0, -0.5, 0, 0.5, -0.5, 1, 0];
var stack = (high, give) => {
  if (high < 0.5)
    return;
  if (paint.isCoarse) {
    const step = paint.isCoarsest ? 4 : 2;
    return times(Math.round(high / step), (i) => r(-12, 48 - (i + 1) * step, 12, step, i % 2 === 0 ? LINE : PALE));
  }
  const top = 48 - half(high);
  times(Math.ceil((48 - top) / PAGE), (i) => {
    const y = Math.max(top, 46 - i * PAGE);
    const [x, w] = [SIDE + (ASKEW[i % ASKEW.length] ?? 0) - give, WIDE2 + give * 2];
    const from = Math.max(-12, x - 0.5);
    put(from, y - 0.5, x + w + 0.5 - from, 48 - i * PAGE - y + 0.5, LINE);
    if (i % 5 === 3)
      put(x + w, y, 1.5, 1, i % 2 === 0 ? CLAY : GOLD);
    put(x, y, w, 48 - i * PAGE - y - 0.5, PAPER);
  });
  put(SIDE, 48, WIDE2, 4, PAPER);
};
var fallen = (high, p) => {
  if (paint.isCoarse)
    return;
  const y = half(-3 + (49.5 - high) * p ** 2);
  put(SIDE - 0.5, y - 0.5, WIDE2 + 1, 2.5, LINE);
  put(SIDE, y, WIDE2, 1.5, PAPER);
};
var [SLIPS2, LIES_DOWN] = [15, 12];
var isFull = (high) => high >= PAGES * PAGE;
var sheet = (x, y, h) => {
  const [top, high] = [half(y), half(h)];
  if (high <= 0)
    return;
  if (paint.isCoarse) {
    const from = Math.round((top - 2) / 8) * 8;
    r(x - 1, high < 8 ? top : from, 12, high < 8 ? high : 24, PALE);
    if (high > 7)
      r(x + 1, from + 4, 8, paint.isCoarsest ? 4 : 2, CLAY);
    return;
  }
  put(x - 0.5, top - 0.5, WIDE2 + 1, high + 1, LINE);
  put(x, top, WIDE2, high, PAPER);
  if (high > 5)
    put(x + 2, top + 2, 5, 2, CLAY);
  [7, 7, 4].forEach((long, i) => high > 7 + i * 2 && put(x + 2, top + 5.5 + i * 2.5, long, 1, LINE));
};
var slip = ({ t, onto = 0 }) => {
  const stays = onto > 0 && !isFull(onto);
  const lies = stays ? ease(t, LIES_DOWN, SLIPS2) : 0;
  const high = 14 + (PAGE - 14) * lies;
  const { drop } = paint;
  paint.drop += (16 + onto) * (1 - ease(t, 0, 4)) - 1.5 * arc3(t, 2.5, 5) + (stays ? 0 : (16 + onto) * Math.max(0, (t - LIES_DOWN) / (SLIPS2 - LIES_DOWN)) ** 2);
  sheet(SIDE, 48 - onto - high, high + (lies > 0 ? 0 : 6));
  paint.drop = drop;
};
var beside = ({ pile, page }) => {
  const { drop } = paint;
  paint.drop = 0;
  if (page !== undefined)
    slip(page);
  if (pile !== undefined) {
    paint.drop = pile.drop;
    if (pile.falls !== undefined)
      fallen(pile.high, pile.falls);
    stack(pile.high, pile.give);
  }
  paint.drop = drop;
};
var redLine = (x, top, w, by) => within(x, top - 1, x + Math.round(w * by), top + 3, () => {
  r(x, top - 1, w, 4, RED);
  if (!paint.isCoarse)
    [[2, 5], [8, 9], [18, 4]].forEach(([q = 0, long = 0]) => r(x + q, top, long, 2, "#f3c4bf"));
});
var [TRIES, SHRUGS2] = [[12, 18], [23, 32]];
var [OPENS2, STAYS_OPEN] = [1000, 9];
var lock = (left, top, up, isOpen) => {
  put(left + 3, top - 7 - up, 10, 2, PALE);
  put(left + 2, top - 6 - up, 3, 7 + up, PALE);
  put(left + 11, top - 6 - up, 3, isOpen ? 4 : 7, PALE);
  put(left, top, 16, 12, isOpen ? MINT : GOLD);
  put(left + 7, top + 3, 2, 6, INK);
};
var coarseLock = (left, top, isOpen) => {
  r(left + 2, top - 8, 12, 4, PALE);
  r(left + 2, top - 4, 4, 4, PALE);
  if (!isOpen)
    r(left + 10, top - 4, 4, 4, PALE);
  r(left, top, 16, 12, isOpen ? MINT : GOLD);
  r(left + 6, top + 4, 4, 4, INK);
};
var padlock = (x, y, w, h, t) => {
  const isOpen = t >= OPENS2;
  r(x, y, w, h, INK);
  if (paint.isCoarse)
    return coarseLock(Math.round((x + w / 2 - 8) / 4) * 4, Math.round((y + h / 2 - 2) / 4) * 4, isOpen);
  const rattles = isIn3(t, ...TRIES) ? [0, 1, 0, -1][Math.floor(t * 1.5) % 4] ?? 0 : 0;
  const u = Math.min(1, (t - OPENS2) / 3);
  lock(x + Math.round(w / 2) - 8 + rattles, y + Math.round(h / 2) - 2, isOpen ? Math.round(3 * (1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2)) : 0, isOpen);
};
var isTryingKey = (t) => isIn3(t, TRIES[0] - 1, TRIES[0] + 2);
var atLock = (t) => {
  const shrug = ease(t, SHRUGS2[0], SHRUGS2[0] + 2) - ease(t, SHRUGS2[1] - 2, SHRUGS2[1]);
  return { ex: t >= OPENS2 + 2 || isIn3(t, ...SHRUGS2) ? 0 : 2, ey: 0, look: t >= OPENS2 + 2 ? "happy" : "open", dip: isTryingKey(t) ? 1 : 0, arms: Math.round(4 * shrug) };
};
var [BLUEPRINT, GRID, WHITE] = ["#2a5b93", "#3a6ca5", "#e4edf6"];
var HOUSE = [[2, 16, 20, 16], [3, 16, 3, 8], [19, 16, 19, 8], [0, 9, 11, 0], [22, 9, 11, 0], [9, 16, 9, 11], [9, 11, 13, 11], [13, 11, 13, 16]];
var [EVERY, SHEET, TURNS4] = [24, 400, 5];
var stroke = (x, y, [a, b, c, d], long) => {
  const all = Math.max(Math.abs(c - a), Math.abs(d - b));
  const [n, thick] = [Math.floor(Math.min(all, long)), paint.isCoarse ? 2 : 1];
  if (n <= 0)
    return;
  if (b === d)
    return r(x + Math.min(a, a + Math.sign(c - a) * n), y + b, n, thick, WHITE);
  if (a === c)
    return r(x + a, y + Math.min(b, b + Math.sign(d - b) * n), thick, n, WHITE);
  times(n, (j) => r(x + a + (c - a) * j / all, y + b + (d - b) * (j + 0.5) / all, 1.5, 1.5, WHITE));
};
var blueprint = (x, y, w, h, t) => {
  const u = t % SHEET;
  const edge = u < SHEET - TURNS4 ? 0 : Math.round(h * (u - SHEET + TURNS4 + 1) / (TURNS4 + 1));
  r(x, y, w, h, BLUEPRINT);
  if (!paint.isCoarse) {
    times(Math.ceil(w / 6) - 1, (i) => r(x + i * 6 + 4, y, 1, h, GRID));
    times(Math.ceil(h / 6) - 1, (i) => r(x, y + i * 6 + 5, w, 1, GRID));
  }
  within(x, y + edge, x + w, y + h, () => HOUSE.forEach((line, i) => stroke(x + Math.round((w - 23) / 2), y + Math.round((h - 17) / 2), line, u - i * EVERY - 4)));
};

// vendor/busy-clawd/hooks/note.ts
var LINES = "#94701c";
var UNDER = "#fbe3a6";
var SIZE = 8;
var HELD = 10;
var [LOOKS_UP2, TAKES, READS2, BACK2, STUCK] = [3, 9, 12, 22, 25];
var NOTE_LASTS = 27.5;
var FLAP = 5;
var offBy = ({ t = 0, into, stays }) => ease(t, TAKES, READS2) * (stays ? 1 - ease(t, BACK2, STUCK) : 1) * (stays ? into : 1);
var downBy = ({ t = 0, into, stays }) => stays ? 0 : (HEIGHT - 24) * (1 - (1 - ease(t, BACK2, STUCK)) * into);
var attendsTo = (note) => {
  if (note?.t === undefined || !note.isFree || note.t < LOOKS_UP2)
    return;
  const { t, into, stays } = note;
  const isReading = isIn(t, READS2 - 1, BACK2) && into === 1;
  const along = (t - READS2) % 5 / 5;
  const slaps = stays && isIn(t, STUCK - 0.6, NOTE_LASTS - 0.8);
  return { ex: isReading ? Math.round(-1 + 3 * Math.max(0, along)) : 0, ey: isReading ? 2 : isIn(t, TAKES, READS2) ? 1 : 0, look: slaps ? "shut" : "open", squash: slaps ? 1.6 : 0, isSquinting: t < TAKES + 1, hands: offBy(note) };
};
var standsWith = ({ ex, ey, look, squash, isSquinting }) => {
  him2({ ex, ey, squash, look: isSquinting ? "none" : look });
  if (isSquinting)
    eyes(18, paint.head[1] + (paint.isCoarse ? 4 : 2), "open", 11);
};
var paper = (x, y, high, curls) => {
  if (high <= 0)
    return;
  if (paint.isCoarse)
    return r(ACROSS * Math.round(x / ACROSS), y, SIZE, high > SIZE / 2 ? SIZE : SIZE / 2, GOLD);
  put(x, y, SIZE, high, GOLD);
  if (high > 3)
    put(x + 1.5, y + 2, 5, 1, LINES);
  if (high > 5)
    put(x + 1.5, y + 4, 3, 1, LINES);
  if (curls)
    put(x, y + high, SIZE, 1, UNDER);
};
var stick = (note, at) => {
  if (offBy(note) > 0)
    return;
  const { body, face } = dressed;
  let again = () => {
    return;
  };
  const wear = (x, y) => {
    const { t, flaps, on } = note;
    const up = t === undefined || t >= TAKES + 1 ? 0 : Math.max(0, Math.sin(flaps / FLAP * Math.PI * 2));
    const high = half(SIZE * Math.min(1, on) - 4 * up);
    const left = x + at + Math.round(paint.wider / 2);
    within(x, y - HEIGHT, x + 24 + paint.wider, y + HEIGHT, () => paper(left + paint.turned, y - (paint.isCoarse ? 0 : 1), high, up > 0.3));
  };
  dressed.body = (x, y, h) => {
    body?.(x, y, h);
    wear(x, y);
    again = () => wear(x, y);
  };
  if (face === undefined)
    return;
  dressed.face = (left, y, gap) => {
    face(left, y, gap);
    again();
  };
};
var holdNote = (note, at) => {
  const off = offBy(note);
  if (off <= 0)
    return;
  const [x, top] = paint.head;
  const [a, b] = [x + at, half(top - 1 + (HELD + 1) * off + downBy(note))];
  paper(a, b, SIZE, false);
  [a - 3, a + SIZE - 1].forEach((q) => r(q, b + 3, 4, 4, HAND));
};

// vendor/busy-clawd/hooks/phone.ts
var [WIDE3, TALL2] = [12, 23];
var SCREEN2 = "#2d4a63";
var [LEFT_AT, TOP] = [-9, HEIGHT - TALL2];
var [IS_UP2, STILLS, HOPS_OUT, SINKS] = [3.5, 6.5, 7.5, 13];
var LANDS3 = 14;
var PHONE_LASTS = 18;
var mix6 = (a, b, p) => a + (b - a) * p;
var popUp2 = (p) => p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
var looksAt = (t) => ({ ex: Math.round(mix6(-3, 1, ease(t, HOPS_OUT, LANDS3))), ey: Math.max(paint.isCoarse ? -1 : -3, -Math.round(3 * ease(t, HOPS_OUT - 1, HOPS_OUT + 2))) });
var phone = (t, gone) => {
  const { drop } = paint;
  const isBuzzing = t >= IS_UP2 && t < STILLS;
  const down = Math.max(TALL2 * (1 - popUp2(t / IS_UP2)) + TALL2 * ease(t, SINKS, PHONE_LASTS), 0) + HEIGHT * gone;
  if (paint.isCoarse) {
    paint.drop += DOWN * Math.round(down / DOWN);
    r(LEFT_AT + 1, 24, 12, 24, GRAY);
    r(LEFT_AT + 3, 28, 8, 16, SCREEN2);
  } else {
    const x = LEFT_AT + (isBuzzing ? Math.floor(t * 1.5) % 2 === 0 ? -0.5 : 0.5 : 0);
    paint.drop += down;
    put(x + 1, TOP, WIDE3 - 2, TALL2, GRAY);
    put(x, TOP + 1, WIDE3, TALL2 - 2, GRAY);
    put(x + 1.5, TOP + 2, WIDE3 - 3, TALL2 - 4, SCREEN2);
    [TOP + 3, TOP + TALL2 - 4].forEach((y) => put(x + 4.5, y, 3, 1, GRAY));
    if (isBuzzing)
      [3, 15].forEach((dy) => r(LEFT_AT + WIDE3 + 2 + Math.floor(t * 1.5 % 2), TOP + dy, 1, 4, LINE));
  }
  if (t >= 5 && t < LANDS3) {
    const p = ease(t, HOPS_OUT, LANDS3);
    const grows = popUp2((t - 5) / 2);
    const [w, h] = [mix6(8 * grows, 24, p), mix6(6 * grows, 10, p)];
    const [cx, cy] = [mix6(LEFT_AT + WIDE3 / 2, 18, p), mix6(TOP + 11, 13, p) - 9 * Math.sin(p * Math.PI)];
    const [left, top, corner] = [half(cx - w / 2), half(Math.max(0.5, cy - h / 2)), Math.round(mix6(1, 2, p))];
    if (p > 0)
      paint.drop = drop + HEIGHT * gone;
    put(left, top + 1, half(w), half(h) - 2, PALE);
    put(left + corner, top, half(w) - corner * 2, half(h), PALE);
    if (p > 0.8)
      thought(0, 28, 0, 2 * (p - 0.8));
  }
  paint.drop = drop;
};

// vendor/busy-clawd/hooks/mouse.ts
var DESKTOP = "#3f70b8";
var mix7 = (a, b, p) => a + (b - a) * p;
var clamp2 = (n, from, to) => Math.max(from, Math.min(to, n));
var isIn4 = (t, from, to) => t >= from && t < to;
var along2 = (t, from, to) => clamp2((t - from) / (to - from), 0, 1);
var into = (t, from, to) => along2(t, from, to) ** 2;
var arc4 = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
var popUp3 = (p) => p <= 0 ? 0 : 1 + 2.4 * (Math.min(1, p) - 1) ** 3 + 1.4 * (Math.min(1, p) - 1) ** 2;
var picture3 = (x, y, rows) => rows.forEach((row, j) => {
  for (const run of row.matchAll(/([^.])\1*/g))
    put(Math.round(x) + run.index, Math.round(y) + j, run[0].length, 1, run[1] === "i" ? INK : PAPER);
});
var SMALL2 = ["w......", "ww.....", "wiw....", "wiiw...", "wiiiw..", "wiiiiw.", "wiiwwww", "wwiw...", "w.www.."];
var LARGE = ["ww......", "wiw.....", "wiiw....", "wiiiw...", "wiiiiw..", "wiiiiiw.", "wiiiiiiw", "wiiiiwww", "wiiwiiw.", "wiw.wiiw", "ww..wwww"];
var HUGE = [
  "ww..........",
  "wiw.........",
  "wiiw........",
  "wiiiw.......",
  "wiiiiw......",
  "wiiiiiw.....",
  "wiiiiiiw....",
  "wiiiiiiiw...",
  "wiiiiiiiiw..",
  "wiiiiiiiiiw.",
  "wiiiiiiwwwww",
  "wiiiwiiw....",
  "wiiwwiiiw...",
  "wiw..wiiw...",
  "ww...wiiiw..",
  "w.....www..."
];
var through2 = (t, stops) => {
  const next = stops.findIndex(([at]) => t < at);
  const i = next === -1 ? stops.length - 1 : Math.max(1, next);
  const [[from, a, b], [to, c, d]] = [stops[i - 1] ?? [0, 0, 0], stops[i] ?? [0, 0, 0]];
  const p = ease(t, from, to);
  return [mix7(a, c, p), mix7(b, d, p) - (to - from > 5 ? 2 * Math.sin(p * Math.PI) : 0)];
};
var TICK2 = ["......w", ".....ww", "w...ww.", "ww.ww..", ".www...", "..w...."];
var [OPENS3, FIELD, TYPES2, TYPED2, PRESSES, SHUTS, AGAIN2] = [11, 23, 27, 44, 53, 56, 62];
var ICONS = [GOLD, MINT];
var isTypingAt = (way, t) => way === 0 && isIn4(t % AGAIN2, TYPES2, TYPED2);
var coarseDesktop = (x, y, w, h, t) => {
  const [n, p, dot] = [Math.floor(t / AGAIN2) % ICONS.length, t % AGAIN2, paint.isCoarsest ? 4 : 2];
  const icon = y + 2 + n * 8;
  const [left, top, wide, tall] = [x + 12, y + 2, w - 14, h - 8];
  const isOpen = isIn4(p, OPENS3 + 2, SHUTS + 2);
  r(x, y, w, h, DESKTOP);
  ICONS.forEach((color, i) => r(x + 2, y + 2 + i * 8, 6, 4, color));
  if (isOpen) {
    r(left, top, wide, tall, PAPER);
    r(left + 2, top + 4, Math.max(2, Math.round((wide - 6) * along2(p, TYPES2, TYPED2))), dot, isIn4(p, FIELD, SHUTS + 2) ? CLAY : LINE);
    r(left + wide - 8, top + tall - 6, 6, 4, p > PRESSES - 1 ? INK : GREEN);
  }
  const rest = [x + w - 12, y + h - 10];
  const field = [left + 4, top + 4 + dot * 2];
  const press = [left + wide - 6, top + tall - 2];
  const [a, b] = through2(p, [[0, ...rest], [8, x + 8, icon + 4], [15, x + 8, icon + 4], [FIELD, ...field], [TYPED2, ...field], [PRESSES - 2, ...press], [SHUTS, ...press], [AGAIN2, ...rest]]);
  within(x, y, x + w, y + h, () => times(3, (i) => r(2 * Math.round(a / 2), dot * Math.round(b / dot) + i * dot, 2 + i * 2, dot, INK)));
};
var desktop = (x, y, w, h, t) => {
  if (paint.isCoarse)
    return coarseDesktop(x, y, w, h, t);
  const [n, p] = [Math.floor(t / AGAIN2) % ICONS.length, t % AGAIN2];
  r(x, y, w, h, DESKTOP);
  r(x, y + h - 3, w, 3, "#26343c");
  times(3, (i) => r(x + 2 + i * 4, y + h - 2, 2, 1, pick([PALE, GOLD, MINT], i)));
  const icon = (i) => [x + 2, y + 2 + i * 7];
  ICONS.forEach((color, i) => {
    const [a, b] = icon(i);
    if (i === n && isIn4(p, OPENS3 - 2, SHUTS + 3))
      r(a - 1, b - 1, 7, 7, "#85a9de");
    r(a, b, 5, 5, color);
  });
  const open = popUp3(along2(p, OPENS3, OPENS3 + 4)) * (1 - into(p, SHUTS, SHUTS + 4));
  const [ix, iy] = icon(n);
  const [wide, tall] = [w - 12, h - 8];
  if (open > 0.1) {
    const [a, b, c, d] = [mix7(ix, x + 10, open), mix7(iy, y + 2, open), mix7(5, wide, open), mix7(5, tall, open)];
    r(a, b, c, d, PAPER);
    r(a, b, c, Math.min(3, d), PALE);
    if (open >= 1) {
      r(a + c - 3, b + 1, 1, 1, CLAY);
      r(a + 2, b + 5, c - 4, 4, isIn4(p, FIELD + 1, PRESSES) ? INK : LINE);
      r(a + 3, b + 6, c - 6, 2, PAPER);
      const long = Math.round((c - 8) * along2(p, TYPES2, TYPED2));
      if (long > 0)
        r(a + 3, b + 6, long, 2, CLAY);
      if (isIn4(p, FIELD + 1, PRESSES) && (isIn4(p, TYPES2, TYPED2) || p % 6 < 3))
        r(a + 4 + long, b + 6, 1, 2, INK);
      r(a + c - 10, b + d - 6, 8, 4, p > PRESSES - 1 ? "#1d5a40" : GREEN);
    }
  }
  const rest = [x + w - 12, y + h - 13];
  const [fx, fy, bx, by] = [x + 23, y + 8, x + w - 9, y + tall - 3];
  const [px, py] = through2(p, [[0, ...rest], [8, ix + 2, iy + 2], [15, ix + 2, iy + 2], [FIELD, fx, fy], [TYPED2, fx, fy], [PRESSES - 2, bx, by], [SHUTS, bx, by], [AGAIN2, ...rest]]);
  const click = Math.round(arc4(p, 8.5, OPENS3) + arc4(p, FIELD, FIELD + 2.4) + arc4(p, PRESSES - 1.5, PRESSES + 1));
  within(x, y, x + w, y + h, () => picture3(px + click, py + click, SMALL2));
};
var CLICKS = [8, 21, 34, 47];
var [COMES_IN, NEXT_FOUR] = [51, 62];
var clickAt = (t) => CLICKS.reduce((sum, at) => sum + arc4(t % NEXT_FOUR, at - 1, at + 1.5), 0);
var tileAt = ([x, y, w, h], i) => {
  const [wide, tall] = [(w - 6) / 2, (h - 6) / 2];
  return [x + 2 + i % 2 * (wide + 2), y + 2 + Math.floor(i / 2) * (tall + 2), wide, tall];
};
var aimAt = (glass, t) => {
  const aims = CLICKS.map((at, i) => {
    const [a, b, wide, tall] = tileAt(glass, i);
    return [at, a + wide / 2, b + tall / 2 - 2];
  });
  const [, a = 0, b = 0] = aims[0] ?? [];
  return through2(t % NEXT_FOUR, [[0, a + 6, b + 9], ...aims.flatMap(([at, x, y]) => [[at - 1, x, y], [at + 3, x, y]]), [NEXT_FOUR, a + 6, b + 9]]);
};
var tiles = (x, y, w, h, t) => {
  const p = t % NEXT_FOUR;
  const goes = (w + 2) * ease(p, COMES_IN, NEXT_FOUR - 1);
  r(x, y, w, h, DESKTOP);
  within(x, y, x + w, y + h, () => {
    [0, 1].forEach((next) => times(4, (i) => {
      const [a, b, wide, tall] = tileAt([x, y, w, h], i);
      const clicked = CLICKS[i] ?? 0;
      const [isDone, dips] = [next === 0 && p >= clicked + 1, next === 0 ? arc4(p, clicked - 0.5, clicked + 2.5) : 0];
      const left = Math.round(a - goes + next * (w + 2));
      r(left + dips, b + dips, wide - 2 * dips, tall - 2 * dips, isDone ? GREEN : PAPER);
      if (isDone)
        return picture3(left + Math.floor((wide - 7) / 2), b + Math.floor((tall - 6) / 2), TICK2);
      r(left + 2, b + 3, wide - 5, 1, LINE);
      r(left + 2, b + 6, wide - 8, 1, LINE);
    }));
    const [px, py] = aimAt([x, y, w, h], t);
    const click = Math.round(clickAt(t));
    picture3(px + click, py + click, LARGE);
  });
};
var [POKES, MOVES_ON, NEXT_BOX] = [6, 9, 14];
var ROW = 8;
var boxAt = ([, y, , h]) => y + (h === 26 ? 12 : 8);
var list2 = (x, y, w, h, t) => {
  const gone = Math.floor(t / NEXT_BOX) + ease(t % NEXT_BOX, MOVES_ON, NEXT_BOX - 1);
  const isPoked = t % NEXT_BOX >= POKES;
  r(x, y, w, h, PAPER);
  within(x, y, x + w, y + h, () => times(7, (j) => {
    const i = Math.floor(gone) - 2 + j;
    const top = boxAt([x, y, w, h]) + Math.round((i - gone) * ROW);
    const now = Math.floor(t / NEXT_BOX);
    const isDone = i < now || i === now && isPoked;
    const dips = i === now && isIn4(t % NEXT_BOX, POKES, POKES + 2) ? 1 : 0;
    r(x + 2 + dips, top + dips, 7 - 2 * dips, 6 - 2 * dips, isDone ? GREEN : LINE);
    if (!isDone)
      r(x + 3, top + 1, 5, 4, PAPER);
    else if (dips === 0)
      picture3(x + 2, top + 1, [".....w", "w...ww", "ww.ww.", ".www.."]);
    if (top + 5 < y + h)
      r(x + 13, top + 2, pick([15, 11, 16, 13, 9], i + 5), 2, isDone ? PALE : GRAY);
  }));
};
var pokeAt = (t) => {
  const p = t % NEXT_BOX;
  return 4 * (into(p, POKES - 1.5, POKES) - ease(p, POKES + 1.5, POKES + 4)) - 1.5 * arc4(p, POKES - 5, POKES - 0.5);
};
var MOUSE = {
  id: "mouse",
  title: "Mouse and keyboard",
  when: "While Claude uses your computer",
  turns: [
    { id: "desktop", name: "A small desktop", still: 46, screen: desktop, round: AGAIN2, calm: [0, 16, 26, 45] },
    { id: "hand", name: "With the mouse in his hand", isInApp: true, still: 25, screen: tiles, round: NEXT_FOUR, calm: [0, 11, 24, 37] },
    { id: "pointer", name: "With the pointer in his hand", isInApp: true, still: 7.5, screen: list2, round: NEXT_BOX, calm: [0] }
  ]
};
var wayAt2 = (way = 0) => pick(MOUSE.turns, way);
var mouseScreen = (x, y, w, h, t, way) => wayAt2(way).screen(x, y, w, h, t);
var mouseRest = (t, way) => {
  const { round, calm } = wayAt2(way);
  const began = Math.floor(t / round) * round;
  return began + (calm.find((at) => began + at >= t) ?? round);
};
var seatFor = (way) => way === undefined || way % MOUSE.turns.length === 0 ? undefined : way;
var MAT = "#33443c";
var mouse = (x, down, low, at = 1) => {
  r(x, 42 + down, 9, 4 - down, PALE);
  r(x - 1, 43 + down, 11, 3 - down, PALE);
  r(x + 6, 42 + down, 1, 2, GRAY);
  hand(x + at, 38 + down + low);
};
var withMouse = ({ computer, glass, behind, desk, low, watch }, t) => {
  const [px, py] = aimAt(glass, t);
  const [mx, my] = [Math.round(((px - glass[0]) / glass[2] - 0.4) * 5), Math.max(0, Math.round(((py - glass[1]) / glass[3] - 0.4) * 2))];
  const down = Math.round(clickAt(t));
  behind();
  if (computer === 0) {
    desk.keys();
    r(-9, 46, 20, 2, MAT);
    legs(12, 44);
    stub(8, 37);
    stub(35, 35, true);
    body(12, 27, 17);
    hand(39, 35 + low[1]);
    watch(19, 31);
    mouse(clamp2(mx, -1, 1), down, low[0], 5);
  } else if (computer === 1) {
    const x = 1 + mx;
    r(x + 3, 40, 26, 2, PALE);
    r(x + 1, 42, 28, 2, PALE);
    r(x, 44, 29, 2, PALE);
    r(x + 33, 38 + down, 4, 4, GRAY);
    r(x + 30, 40 + down, 7, 2 - down, PALE);
    r(x + 30, 41 + down, 9, 3 - down, PALE);
    r(x + 30, 44, 10, 2, PALE);
    r(x, 46, 40, 2, GRAY);
    r(x + 40, 45, 53 - x - 40, 1, GRAY);
    legs(6 + mx, 36);
    stub(2 + mx, 28 - my);
    stub(29 + mx, 28 - my, true);
    body(6 + mx, 20 + down, 16 - down);
    watch(13 + mx, 24 + down);
  } else if (computer === 2) {
    stub(8, 32);
    stub(35, 34 + my, true);
    body(12, 23, 20);
    watch(19, 27);
    r(0, 42, 27, 4, PALE);
    r(0, 46, 27, 2, GRAY);
    keys(3, 43, 6, 4);
    r(30, 46, 19, 2, MAT);
    hand(8, 36 + low[0]);
    mouse(35 + mx, down, low[1]);
  } else if (computer === 3) {
    r(33, 46, 18, 2, MAT);
    stub(6, 36);
    stub(33, 35 + my, true);
    body(10, 28, 18);
    r(12, 46, 5, 2, HAND);
    r(27, 46, 5, 2, HAND);
    watch(17, 32);
    mouse(36 + mx, down, low[1]);
  } else {
    paint.lid = 32;
    body(10, 20, 14);
    delete paint.lid;
    watch(15, 24);
    desk.keys();
    r(36, 46, 20, 2, MAT);
    hand(2, 41 + low[0]);
    mouse(38 + mx, down, low[1]);
  }
};
var AT_SCREEN = [[27, 17, 0], [20, 16, 0], [23, 20, 4], [28, 18, 0], [20, 14, 3]];
var movedTo = (way, computer, glass) => seatFor(way) === 2 ? glass[0] - 27 - ([12, 6, 12, 10, 10][computer] ?? 12) : 0;
var withPointer = ({ computer, glass, behind, desk, low, watch }, t) => {
  const [y, h, along] = AT_SCREEN[computer] ?? AT_SCREEN[0];
  const [tipX, tipY] = [glass[0] + 3, boxAt(glass) + 6 - Math.round(pokeAt(t))];
  const x = tipX - 30;
  const down = 3 * low[1];
  const holds = Math.min(tipY + 11, 44);
  const keyboard = () => {
    const { origin } = paint;
    paint.origin += along;
    desk.keys();
    paint.origin = origin;
  };
  behind();
  if (computer === 0 || computer === 1)
    keyboard();
  if (computer === 0)
    legs(x, 44);
  if (computer === 1)
    legs(x, 36);
  stub(x - 4, y + 9);
  stub(x + 23, Math.min(holds, y + h - 5), true);
  if (computer === 4)
    paint.lid = 32;
  body(x, y, h);
  if (computer === 4)
    delete paint.lid;
  if (computer === 3)
    [2, 17].forEach((q) => r(x + q, 46, 5, 2, HAND));
  watch(x + 7, y + 4);
  if (computer === 2 || computer === 4)
    keyboard();
  if (computer === 2 || computer === 4)
    hand(computer === 2 ? x - 4 : 5, (computer === 2 ? 36 : 41) + low[0]);
  picture3(tipX, tipY + down, HUGE);
  hand(tipX - 3, holds + down);
};
var atMouse = (way, seated, t) => (seatFor(way) === 2 ? withPointer : withMouse)(seated, t);

// vendor/busy-clawd/hooks/scenes.ts
var rowsIn = (h) => Math.floor((h - 1) / 4);
var BLACK2 = "#0c0c0c";
var TERM_GREEN2 = "#5fd38a";
var TERM_GRAY2 = "#8b9691";
var COMMANDS = [[3, 4, 6], [4, 2, 7], [3, 3, 3, 5], [5, 8]];
var OUTPUT = [[4, 7, 3, 6], [2, 5, 9, 4], [6, 3, 5], [3, 8, 2, 7], [5, 4, 4, 8], [2, 11, 3], [7, 5, 6]];
var words = (x, y, room, lengths, first, rest) => {
  let at = 0;
  lengths.forEach((length, i) => {
    if (at < room)
      r(x + at, y, Math.min(length, room - at), 2, i === 0 ? first : rest);
    at += length + 1;
  });
  return x + Math.max(0, Math.min(at, room));
};
var prompt = (x, y) => {
  if (paint.isCoarse)
    return r(x, y, 2, 2, TERM_GREEN2);
  r(x, y - 1, 1, 1, TERM_GREEN2);
  r(x + 1, y, 1, 1, TERM_GREEN2);
  r(x, y + 1, 1, 1, TERM_GREEN2);
};
var batchLine = (n, line, x, room) => {
  if (line > 0)
    return void words(x, 0, room, pick(OUTPUT, n * 3 + line), line === 3 ? TERM_GREEN2 : (n + line) % 3 === 0 ? GOLD : TERM_GRAY2, TERM_GRAY2);
  prompt(x, 1);
  words(x + 4, 0, room - 4, pick(COMMANDS, n), PAPER, PAPER);
};
var HATS2 = [GOLD, GREEN, BLUE, RED, "#ee8fb4", MINT, "#a89af0", PALE];
var hatOf3 = (id) => pick(HATS2, id);
var knownBy = ({ helpers }, id) => ({ color: hatOf3(id), worn: worn(helpers.find((one) => one.id === id)?.wears) });
var isCut = ({ cut, leaving = -1, reads }) => cut !== undefined && leaving >= 0 && reads === undefined;
var isLit = (t) => t % 10 < 6;
var page2 = (x, y, w, rows, first, short, line) => within(x, y + 1, x + w, y + 1 + rows * 4, () => times(rows + 1, (j) => {
  const i = first - Math.ceil(short / 4) + j;
  line(i, y + 2 + (i - first) * 4 + short);
}));
var sweep = (x, y, w, by, before, after) => {
  const edge = x + Math.round(w * Math.max(0, Math.min(1, by)));
  within(x, y, edge, y + 4, after);
  within(edge, y, x + w, y + 4, before);
};
var LAST_LINE = 44;
var SCREENS = {
  command(x, y, w, h, t, _, pause, __, red) {
    r(x, y, w, h, BLACK2);
    const rows = rowsIn(h);
    const p = t % 60;
    const isTyping = p < 32;
    const last = Math.floor(t / 60) * 5 + (isTyping ? 1 : 1 + Math.min(4, Math.floor((p - 32) / 4))) + 40;
    times(rows, (j) => {
      const i = last - rows + j;
      const top = y + 2 + j * 4;
      const room = w - 4;
      if (i % 5 !== 0)
        return words(x + 2, top, room, pick(OUTPUT, i), i % 5 === 4 ? TERM_GREEN2 : i % 3 === 0 ? GOLD : TERM_GRAY2, TERM_GRAY2);
      const isNow = i === last - 1;
      const typed = isNow && isTyping ? Math.floor(p * 0.75) : room - 4;
      prompt(x + 2, top);
      const end = words(x + 6, top, Math.min(room - 7, typed), pick(COMMANDS, i / 5), PAPER, PAPER);
      if (isNow && (pause === undefined ? p < 26 || p % 6 < 3 : isLit(pause)))
        r(typed > 0 ? end + 1 : end, top - 1, 2, 3, TERM_GREEN2);
    });
    red?.rounds.forEach((round, i) => {
      const j = rows - last + round * 5 + LAST_LINE;
      if (j >= 0 && j < rows)
        redLine(x, y + 2 + j * 4, w, i === red.rounds.length - 1 ? red.by : 1);
    });
  },
  reply(x, y, w, h, t, _, pause) {
    r(x, y, w, h, PAPER);
    const rows = rowsIn(h);
    const p = t % 12;
    const last = Math.floor(t / 12) + 1 + rows * 5;
    times(rows, (j) => {
      const i = last - rows + j;
      const isNow = j === rows - 1;
      const length = pick([0.5, 1, 0.9, 1, 0.6], i) * (w - 5);
      const typed = isNow ? Math.min(length, (p + 1) * length / 9) : length;
      r(x + 2, y + 2 + j * 4, typed, 2, i % 5 === 0 ? CLAY : LINE);
      if (isNow && (pause === undefined || isLit(pause)))
        r(x + 3 + typed, y + 2 + j * 4, 1, 2, INK);
    });
  },
  code(x, y, w, h, t, _, pause) {
    r(x, y, w, h, "#26343c");
    const rows = rowsIn(h);
    const edits = Math.max(1, rows - 2);
    const round = Math.floor(t / 56);
    const p = t % 56;
    const first = round - round % edits;
    const short = round > 0 && round === first ? Math.round(edits * 4 * Math.max(0, 1 - p / 5)) : 0;
    page2(x, y, w, rows, first, short, (i, top) => {
      const indent = pick([0, 3, 3, 6, 6, 3, 0, 3], i);
      const length = (w - 5 - indent) * pick([0.6, 0.8, 0.5, 0.75, 0.9, 0.6, 0.4, 0.8], i);
      const plain = (long) => {
        r(x + 2 + indent, top, long * 0.35, 2, pick([BLUE, GOLD, MINT], i));
        r(x + 3 + indent + long * 0.35, top, long * 0.6, 2, PALE);
      };
      const marked = (long, back, ink) => {
        r(x + 1, top - 1, w - 2, 4, back);
        r(x + 2 + indent, top, long, 2, ink);
      };
      const change = (by, before, after) => sweep(x + 1, top - 1, w - 2, by, before, after);
      const rewritten = () => plain((length * 1.1 - 1) / 0.95);
      const struck = () => marked(length * Math.min(1, (23 - p) / 7), "#5a2a2e", "#e0676f");
      const typed = Math.max(0, Math.min(length * 1.1, (p - 23) * 1.2));
      if (i > round + 1 || i < 1)
        return plain(length);
      if (i <= round)
        return rewritten();
      if (p < 23)
        return change((p - 4) / 3, () => plain(length), struck);
      change(p < 50 ? (p - 22) / 3 : (55 - p) / 3, p < 50 ? struck : rewritten, () => marked(typed, "#1f4a3a", MINT));
      if (pause === undefined ? p < 46 : isLit(pause))
        r(x + 3 + indent + typed, top, 1, 2, PAPER);
    });
  },
  read(x, y, w, h, t) {
    r(x, y, w, h, PAPER);
    const rows = rowsIn(h);
    const most = Math.max(1, rows - 1);
    const now = Math.floor(t / 7);
    const first = now - now % most;
    const short = now > 0 && now === first ? Math.round(most * 4 * (1 - t % 7 / 6)) : 0;
    page2(x, y, w, rows, first, short, (i, top) => {
      if (i === now)
        r(x + 1, top - 1, w - 2, 4, GOLD);
      if (i !== now || !paint.isCoarse)
        r(x + 2, top, pick([0.9, 1, 0.7, 0.95, 0.5, 1, 0.8], i) * (w - 5), 2, i === now ? INK : LINE);
    });
  },
  web(x, y, w, h, t) {
    const p = t % 60;
    const round = Math.floor(t / 60);
    const rows = rowsIn(h - 14);
    const tall = h - 5;
    const short = round > 0 ? Math.round(tall * Math.max(0, 1 - p / 9)) : 0;
    const part = (top, n, loaded) => {
      within(x, top, x + w, top + 6 + (n > 0 ? 7 : Math.max(0, Math.min(7, (loaded - 8) * 2.4))), () => {
        r(x + 2, top + 6, w - 4, 7, BLUE);
        r(x + 4, top + 9, 6, 4, GREEN);
        r(x + w - 8, top + 7, 3, 3, GOLD);
      });
      times(rows, (j) => {
        if (loaded > 14 + j * 5)
          r(x + 2, top + 15 + j * 4, pick([1, 0.8, 0.95, 0.6], j + n) * (w - 5), 2, LINE);
      });
    };
    r(x, y, w, h, PAPER);
    within(x, y + 5, x + w, y + h, () => {
      if (short > 0)
        part(y + short - tall, round - 1, 60);
      part(y + short, round, p);
    });
    r(x, y, w, 4, PALE);
    r(x + 2, y + 1, w - 4, 2, PAPER);
    if (p < 30)
      r(x, y + 4, w * p / 30, 1, CLAY);
  },
  team(x, y, w, h, t, crew) {
    const { helpers, room, most: allowed = MOST_HELPERS, swarm } = crew;
    if (swarm !== undefined)
      return swarmScreen(x, y, w, h, swarm, () => SCREENS.team(x, y, w, h, t, { ...crew, swarm: undefined }));
    if (helpers.length === 0)
      return blank(x, y, w, h, t);
    r(x, y, w, h, INK);
    if (room > 0 || allowed < MOST_HELPERS) {
      const agents = everyAgent(crew);
      const easily = Math.floor((h - 1) / 4);
      const most = agents.length > 3 * easily && !paint.isCoarse ? Math.floor(h / 4) : easily;
      const across = Math.min(3, Math.ceil(agents.length / most));
      const down = Math.min(most, Math.ceil(agents.length / across));
      const gap = Math.max(4, Math.min(8, Math.floor((h - 1) / down)));
      const thick = gap > 5 ? 3 : 2;
      const wide = Math.floor((w - 3) / across);
      const first = y + Math.floor((h - down * gap + gap - thick) / 2);
      return agents.slice(0, across * down).forEach((helper, i) => {
        const left = x + 2 + Math.floor(i / down) * wide;
        const top = first + i % down * gap;
        const from = across === 1 ? 5 : across === 2 ? 3 : 0;
        const long = wide - from - 1;
        const soFar = Math.min(0.92, 1 - 1 / (1 + helper.age / 300));
        const filled = helper.cut === undefined ? soFar + (1 - soFar) * ease(helper.leaving ?? 0, 0, 5) : soFar;
        const ink = isCut(helper) ? GRAY : hatOf3(helper.id);
        if (from > 0)
          r(left, top, from - 2 + (across === 2 ? 1 : 0), thick, ink);
        r(left + from, top, long, thick, "#3a4742");
        r(left + from, top, Math.max(1, filled * long), thick, ink);
      });
    }
    const calls = helpers.slice(0, 2);
    const tile = Math.floor((w - 1 - calls.length) / calls.length);
    calls.forEach((helper, i) => {
      const { id, isBlinking } = helper;
      const left = x + 1 + i * (tile + 1);
      if (isCut(helper))
        return callDrops(left, y + 1, tile, h - 2, helper.cut === "failed");
      const middle = left + Math.floor(tile / 2);
      const p = t + i * 13;
      const tap = p % 26 < 19 ? Math.floor(p / 2) % 2 : -1;
      const top = y + Math.floor(h / 2) - 4 + (tap === 1 ? 1 : 0);
      const desk = y + Math.floor(h / 2) + 2;
      const { color, worn: on } = knownBy(crew, id);
      r(left, y + 1, tile, h - 2, "#33443c");
      r(middle - 6, top, 12, desk + 5 - top, CLAY);
      if (on === undefined)
        ownHat(middle - 6, top, color);
      within(left, y + 1, left + tile, desk + 5, () => on?.body(middle - 6, top, desk + 5));
      on?.face(middle - 4, top + 2);
      if (isBlinking === true) {
        r(middle - 4, top + 3, 2, 1, INK);
        r(middle + 2, top + 3, 2, 1, INK);
      } else {
        r(middle - 4, top + 2, 1, 2, INK);
        r(middle + 3, top + 2, 1, 2, INK);
      }
      r(middle - 5, desk, 10, 5, PALE);
      r(middle - 1, desk + 2, 2, 1, CLAY);
      r(middle - 7, desk + 5, 14, 1, GRAY);
      r(middle - 7, desk + (tap === 0 ? 3 : 2), 2, 2, HAND);
      r(middle + 5, desk + (tap === 1 ? 3 : 2), 2, 2, HAND);
    });
  },
  stuck: signal,
  mouse: (x, y, w, h, t, _, __, way) => mouseScreen(x, y, w, h, t, way)
};
var RESTS2 = {
  command: (t) => Math.ceil(t / 60) * 60,
  reply: (t) => Math.max(t, t - t % 12 + 8),
  code: (t) => Math.max(t, t - t % 56 + 46) + (t % 56 > 52 ? 102 - t % 56 : 0),
  read: (t) => t - t % 7 + 6,
  web: (t) => Math.max(t, t - t % 60 + 30),
  team: (t) => t,
  stuck: signalRest,
  mouse: mouseRest
};
var restOf = ({ act, t, way }) => act === "shield" || act === "zeds" || act === "plan" || act === "lock" ? t : RESTS2[act](t, way);
var roundAt = (t, isAtRest) => Math.floor(t / 60) - (isAtRest && t > 0 && t % 60 === 0 ? 1 : 0);
var printedAt = (round) => round * 60 + 48;
var blank = (x, y, w, h, t) => {
  r(x, y, w, h, BLACK2);
  prompt(x + 2, y + 2);
  if (t % 10 < 5)
    r(x + 6, y + 1, 2, 3, TERM_GREEN2);
};
var tapOf = ({ hands, beat, isPressing }) => {
  if (hands === "still")
    return isPressing === true ? 1 : -1;
  if (hands === "try")
    return beat % TRY < 3 ? 1 : -1;
  if (hands === "scroll")
    return beat % 14 < 2 ? 1 : -1;
  return beat % 30 < 24 ? Math.floor(beat / 2) % 2 : -1;
};
var HOPS = { type: [48, 60], scroll: [16, 64], try: [16, TRY] };
var isFromRight = (beat) => Math.floor(beat / 8) % 2 === 1;
var handsFor = (scene) => scene === "command" || scene === "reply" || scene === "code" ? "type" : scene === "stuck" ? "try" : "scroll";
var handsRest = (scene, computer, beat) => {
  const hands = handsFor(scene);
  if (computer !== HOPPER && hands === "try")
    return beat % TRY < 3 ? undefined : 0;
  if (computer !== HOPPER)
    return hands === "type" ? beat % 30 < 24 && beat % 2 === 1 ? undefined : 0 : beat % 14 === 1 ? undefined : 0;
  const [lasts, again] = HOPS[hands];
  const p = beat % again;
  if (p >= lasts)
    return 0;
  if (p % 8 > 0 && p % 8 < 6)
    return;
  return isFromRight(p + 2) ? 8 : 0;
};
var watch = (left, y, pose) => {
  const [across, down] = [left + paint.lean + (pose.aside ? -3 : pose.ex ?? 0), y + Math.round(paint.dip) + (pose.ey ?? 0) - (pose.isThinking === true ? 1 : 0)];
  if (paint.turned === 0)
    eyes(across, down, pose.look ?? "open");
  else
    turnedFace(paint.head[0], Math.round(across), Math.round(down), 12);
};
var monitor2 = (screen) => {
  if (paint.isCoarse)
    r(60, 33, 8, 12, GRAY);
  else
    r(61, 33, 6, 12, GRAY);
  r(46, 4, 36, 30, GRAY);
  screen(48, 6, 32, 26);
  r(53, 44, 22, 4, PALE);
};
var SPARK = [
  "..#...#..",
  "...#.#...",
  "#..#.#.#.",
  ".######..",
  "...######",
  "######...",
  "..#.#.#..",
  ".#..#..#.",
  "....#...."
];
var computer = (about, draw) => ({ ...about, draw: (pose) => draw(pose, about.desk) });
var COMPUTER_LIST = [
  computer({
    id: "laptop",
    name: "Laptop",
    head: 27,
    front: 16,
    place: { glass: [48, 14, 32, 25], middle: 24, eyes: 31, stub: [8, 35], side: [37, 25], pass: [31, 35], hands: [undefined, [39, 35]] },
    desk: {
      behind: (screen) => {
        r(46, 12, 36, 30, GRAY);
        screen(48, 14, 32, 25);
      },
      keys: () => {
        r(40, 41, 44, 4, PALE);
        r(40, 45, 44, 3, GRAY);
        keys(43, 42, 10, 4);
      }
    },
    bed: () => ON_LAPTOP
  }, (pose, desk) => {
    const down = tapOf(pose) === 1 ? 1 : 0;
    const { lift = 0, low } = pose;
    desk.behind(pose.screen);
    desk.keys();
    legs(12, 44);
    stub(8, 35 + down - lift);
    stub(35, 35 + down, true);
    body(12, 27 + down, 17 - down);
    hand(39, (down ? 38 : 35) + (low?.[1] ?? 0));
    watch(19, 31 + down, pose);
  }),
  computer({
    id: "giant",
    name: "Giant keyboard",
    head: 20,
    front: 16,
    place: { glass: [46, 8, 34, 28], middle: 18, eyes: 24, stub: [2, 28], side: [33, 21], pass: [29, 29], hands: [undefined, undefined] },
    desk: {
      behind: (screen) => {
        r(44, 6, 38, 34, GRAY);
        screen(46, 8, 34, 28);
        r(60, 40, 6, 5, GRAY);
        r(53, 45, 20, 3, PALE);
      },
      keys: () => {
        r(2, 40, 39, 4, PALE);
        r(2, 44, 39, 4, GRAY);
        keys(5, 41, 9, 4);
      }
    },
    bed: onGiant
  }, (pose, desk) => {
    const [lasts, again] = pose.hands === "still" ? [0, Infinity] : HOPS[pose.hands];
    const beat = pose.beat % again;
    const isHopping = beat < lasts;
    const u = isHopping ? beat % 8 / 8 : 0;
    const isLeft = isFromRight(beat) && (isHopping || pose.hands === "still");
    const height = u < 0.75 ? Math.round(Math.sin(u / 0.75 * Math.PI) * 5) : 0;
    const across = 8 * Math.min(1, u / 0.75);
    const x = isLeft ? 14 - across : 6 + across;
    const lift = height > 0 ? 2 : 0;
    desk.behind(pose.screen);
    desk.keys();
    if (u >= 0.75)
      r((isLeft ? 6 : 14) + 2, 40, 20, 2, GOLD);
    legs(x, 36 - height);
    stub(x - 4, 28 - height - lift - (pose.lift ?? 0));
    stub(x + 23, 28 - height - lift, true);
    body(x, 20 - height);
    watch(x + 7, 24 - height, pose);
  }),
  computer({
    id: "big",
    name: "Big keyboard",
    head: 23,
    front: 16,
    place: { glass: [48, 6, 32, 26], middle: 24, eyes: 27, stub: [8, 32], side: [37, 20], pass: [35, 22], hands: [[8, 36], [36, 36]] },
    desk: {
      behind: monitor2,
      keys: () => {
        r(4, 42, 40, 4, PALE);
        r(4, 46, 40, 2, GRAY);
        keys(7, 43, 9, 4);
      }
    },
    bed: () => ON_BIG
  }, (pose, desk) => {
    const tap = tapOf(pose);
    const down = tap === 1 ? 1 : 0;
    const { lift = 0, low } = pose;
    desk.behind(pose.screen);
    stub(8, 32 + down - lift);
    stub(35, 32 + down, true);
    body(12, 23 + down, 20);
    watch(19, 27 + down, pose);
    desk.keys();
    hand(8 - lift / 3, (tap === 0 ? 39 : 36) - lift * 2 + (low?.[0] ?? 0));
    hand(36, (tap === 1 ? 39 : 36) + (low?.[1] ?? 0));
  }),
  computer({
    id: "small",
    name: "Small keyboard",
    head: 28,
    front: 16,
    place: { glass: [48, 6, 32, 26], middle: 22, eyes: 32, stub: [6, 36], side: [36, 21], pass: [34, 22], hands: [undefined, [36, 37]] },
    desk: {
      behind: monitor2,
      keys: () => {
        r(34, 44, 16, 4, PALE);
        keys(36, 45, 5, 3);
      }
    },
    bed: () => ON_SMALL
  }, (pose, desk) => {
    const down = tapOf(pose) === 1 ? 1 : 0;
    desk.behind(pose.screen);
    stub(6, 36 + down - (pose.lift ?? 0));
    stub(33, 36 + down, true);
    body(10, 28 + down, 18 - down);
    r(12, 46, 5, 2, HAND);
    r(27, 46, 5, 2, HAND);
    watch(17, 32 + down, pose);
    desk.keys();
    hand(36, (down ? 40 : 37) + (pose.low?.[1] ?? 0));
  }),
  computer({
    id: "behind",
    name: "Behind the laptop",
    head: 20,
    front: 12,
    place: { glass: [44, 6, 36, 24], middle: 22, eyes: 24, stub: [3, 28], side: [35, 18], pass: [31, 20], hands: [[2, 41], [38, 41]] },
    desk: {
      behind: (screen) => {
        r(42, 2, 40, 30, GRAY);
        r(42, 2, 40, 4, PALE);
        r(44, 3, 2, 2, RED);
        r(47, 3, 2, 2, GOLD);
        r(50, 3, 2, 2, GREEN);
        screen(44, 6, 36, 24);
      },
      keys: () => {
        r(6, 32, 32, 14, PALE);
        if (paint.isCoarse)
          r(20, 36, 4, 4, CLAY);
        else {
          put(20, 36, 4.5, 5.5, CLAY);
          put(19.5, 36.5, 5.5, 4.5, CLAY);
          stamp(20, 36.5, SPARK, { "#": PAPER });
        }
        r(2, 45, 40, 3, GRAY);
      }
    },
    bed: () => OVER_LID
  }, (pose, desk) => {
    const tap = tapOf(pose);
    const down = tap === 1 ? 1 : 0;
    const { lift = 0, low } = pose;
    const look = pose.hands === "still" || pose.hands === "try" ? 0 : pick([0, 1, 1, 0], Math.floor(pose.t / 9));
    desk.behind(pose.screen);
    paint.lid = 32;
    body(10, 20 + down, 14);
    delete paint.lid;
    watch(15 + look, 24 + down, pose);
    desk.keys();
    hand(2 + lift * 0.8, (tap === 0 ? 38 : 41) - lift * 2.6 + (low?.[0] ?? 0));
    hand(38, (tap === 1 ? 38 : 41) + (low?.[1] ?? 0));
  })
];
var COMPUTER = { id: "computer", title: "At the computer", when: "One for each answer, until it is done", turns: COMPUTER_LIST };
var COMPUTERS = COMPUTER_LIST.length;
var computerAt = (place) => pick(COMPUTER_LIST, place);
var HOPPER = COMPUTER_LIST.findIndex(({ id }) => id === "giant");
var JUMP = 13;
var SPARKS = [3, 11];
var jumpAt = (t, high) => {
  const arc = (from, to) => t <= from || t >= to ? 0 : (t - from) / (to - from);
  const hop = (p) => 4 * p * (1 - p);
  const give = (p) => Math.sin(p * Math.PI);
  return {
    up: high * (hop(arc(1.5, 7)) + 0.5 * hop(arc(8, 11.7))),
    squash: high * (0.22 * give(arc(0, 1.5)) + 0.22 * give(arc(7, 8)) + 0.15 * give(arc(11.7, JUMP)))
  };
};
var stand = (look, glance = 0, arms = 0, squash = 0) => {
  legs(12, 44);
  stub(8, 36 - arms + squash);
  stub(35, 36 - arms + squash, true);
  body(12, 28 + squash, 16 - squash);
  eyes(16 + glance, 32 + squash, look, 14);
};
var STANDS_UP = 10;
var movedAt = ({ computer, mouse, beat }) => mouse !== undefined ? movedTo(mouse, computer, computerAt(computer).place.glass) : computer === HOPPER && isFromRight(beat) ? 8 : 0;
var shifted = (x, y, draw) => {
  const { origin, drop } = paint;
  Object.assign(paint, { origin: origin + x, drop: drop + y });
  draw();
  Object.assign(paint, { origin, drop });
};
var standsUp = ({ down, desk: left }, t, screen) => {
  const togo = 1 - ease(t, 0, STANDS_UP);
  const under = down * (1 - t / STANDS_UP) ** 2;
  if (left === undefined)
    return shifted(0, under, () => stand("open"));
  const { head, place, desk } = computerAt(left.computer);
  const sinks = (HEIGHT - down) * (t / STANDS_UP) ** 2;
  const isBehind = left.computer > HOPPER;
  shifted(0, down + sinks, () => {
    desk.behind(screen(left.shown));
    if (!isBehind)
      desk.keys();
  });
  shifted((place.middle - 24 + movedAt(left)) * togo, Math.min(0, head - 28 + sinks) + under, () => stand("open", 3 * togo));
  if (isBehind)
    shifted(0, down + sinks, desk.keys);
};
var smiles = (t, arms = 0, squash = 0) => stand(t < 23 ? "happy" : "open", 0, arms, squash);
var hopsTwice = (t) => {
  const { up, squash } = jumpAt(t, 7);
  if (t >= SPARKS[0] && t < SPARKS[1]) {
    const u = (t - SPARKS[0]) / (SPARKS[1] - SPARKS[0]);
    const spread = 1 - (1 - u) ** 2;
    const sparks = [[-20, -8, GOLD], [-11, -15, GREEN], [0, -18, PALE], [11, -15, RED], [20, -8, GOLD]];
    sparks.forEach(([dx, dy, color]) => r(23 + dx * spread, 28 + dy * spread, u > 0.7 ? 1 : 2, u > 0.7 ? 1 : 2, color));
  }
  paint.drop -= up;
  smiles(t, Math.min(4, up), Math.round(squash));
};
var CHEER = {
  id: "done",
  title: "Finished",
  when: "Once an answer is done",
  mayBeNone: true,
  without: "He only smiles.",
  turns: [{ id: "hops", name: "Hops twice", lasts: JUMP, still: 6, draw: hopsTwice }]
};
var letterZ = (x, y, isBig, first, last) => {
  const rows = isBig ? ["####", "..#.", ".#..", "####"] : ["###", ".#.", "###"];
  rows.forEach((row, j) => {
    if (j < first || j > last)
      return;
    const from = row.indexOf("#");
    r(x + from * 2, y + j * 2, (row.lastIndexOf("#") - from + 1) * 2, 2, LINE);
  });
};
var littleScreen = (x, y, kind, t, frame) => {
  const back = kind === 0 ? BLACK2 : kind === 1 ? PAPER : "#26343c";
  const last = Math.floor(t / 14);
  const lines = (many, line) => times(many, (j) => {
    const i = last + j;
    const indent = kind === 0 && i % 3 === 0 ? 2 : kind === 2 ? pick([0, 2, 2, 4, 2], i) : 0;
    const whole = Math.min(12 - indent, pick([9, 6, 11, 4, 8, 10, 5], i));
    line(i, j, indent, j === many - 1 ? Math.min(whole, t % 14 * 1.1) : whole);
  });
  if (paint.isCoarse) {
    r(x + 1, y + 1, 12, 10, back);
    return paint.isCoarsest ? undefined : lines(2, (_, j, indent, long) => r(x + 2 + indent, y + 3 + j * 4, Math.min(long, 9 - indent), 2, frame));
  }
  r(x, y, 14, 11, back);
  lines(4, (i, j, indent, long) => {
    const color = kind === 0 ? TERM_GREEN2 : kind === 1 ? i % 4 === 0 ? CLAY : LINE : pick([BLUE, PALE, GOLD, MINT, PALE], i);
    if (kind === 0 && i % 3 === 0)
      r(x + 1, y + 1 + j * 2.5, 1, 1, GOLD);
    r(x + 1 + indent, y + 1 + j * 2.5, long, 1, color);
  });
};
var helperAt = (left, helper, { color, worn: on }, tiny) => {
  const { id, age, cut, drop: down = 0, stride = 0, isBlinking, reads } = helper;
  const leaving = cut === undefined && reads === undefined ? helper.leaving : undefined;
  const { ey, isNodding } = reads === undefined ? { ey: 0, isNodding: false } : attends(reads);
  const holds = reads !== undefined && isHolding(reads);
  paint.origin = left + INSET - (paint.isCoarse ? 1 : 0);
  paint.drop = down;
  const sitting = () => paint.isCoarse ? undefined : tiny.forEach((one) => tinyAt(one, hatOf3(one.id)));
  if (isCut(helper)) {
    gaveOut(helper.leaving ?? 0, cut === "failed", color, isBlinking === true, on);
    return sitting();
  }
  const t = age + id * 13;
  const isDone = leaving !== undefined;
  const isDown = !isDone && reads === undefined && t % 26 < 19 && Math.floor(t / 2) % 2 === 1;
  const { up, squash } = jumpAt(leaving ?? 0, 4);
  const give = Math.round(squash);
  const top = 37 + ((isDown || isNodding) && !paint.isCoarse ? 1 : 0) + give;
  const frame = on === undefined ? GRAY : color;
  r(17, 32, 16, paint.isCoarse ? 16 : 13, frame);
  littleScreen(18, 33, id % 3, t, frame);
  sitting();
  if (reads?.how === "face")
    hisFace(18, 33, reads, frame);
  if (holds)
    heldPage(reads);
  if (!paint.isCoarse) {
    r(14, 45, 20, 2, PALE);
    r(14, 47, 20, 1, GRAY);
  }
  if (isDone && leaving >= SPARKS[0] && leaving < SPARKS[1] - 1) {
    const u = (leaving - SPARKS[0]) / (SPARKS[1] - 1 - SPARKS[0]);
    const spread = 1 - (1 - u) ** 2;
    const size = u > 0.6 ? 0.5 : 1;
    [[-6, -4], [0, -7], [6, -4]].forEach(([dx, dy]) => put(7 + Math.round(dx * spread * 2) / 2, 30 + Math.round(dy * spread * 2) / 2, size, size, GOLD));
  }
  paint.drop = down - up;
  miniLegs(0, stride);
  const pieces = (draw) => {
    const { length } = paint.parts;
    draw();
    return paint.parts.slice(length).map((_, i) => length + i);
  };
  const [leftAt, rightAt] = [top + (isDone ? 2 : 4), top + (isDone || holds ? 2 : 4)];
  r(0, leftAt, 2, 2, CLAY);
  on?.arm(0, leftAt, false);
  const arm = pieces(() => {
    r(12, rightAt, 2, 2, CLAY);
    on?.arm(13, rightAt, true);
  });
  on?.side(0, leftAt + 2, top + 5, false);
  on?.side(13, rightAt + 2, top + 5, true);
  r(1, top, 12, 46 - top, CLAY);
  if (on === undefined)
    ownHat(1, top, color);
  else
    on.body(1, top, 46);
  const grip = Math.round(isDown ? 43 : holds ? holdsAt(reads) : 41);
  const hold = pieces(() => {
    if (isDone)
      return;
    r(13, grip, 2, 2, HAND);
    on?.arm(13, grip, true);
  });
  Object.assign(clicked, { arm: [...arm, ...hold], sew: (by) => on?.side(13, rightAt + 2 - by, top + 5, true), face: on?.face });
  if (clicked.mini?.(id) === true)
    return;
  on?.face(4, top + 2 + (isDone || isNodding ? 0 : ey));
  miniEyes().forEach((q) => {
    if (isDone && !paint.isCoarse) {
      r(q - 1, top + 3, 1, 1, INK);
      r(q, top + 2, 1, 1, INK);
      r(q + 1, top + 3, 1, 1, INK);
    } else if (isBlinking === true || isNodding)
      r(q - 1, top + 3, 2, 1, INK);
    else
      r(q, top + 2 + ey, 1, 2, INK);
  });
};
var isSitting = (scene) => scene === "think" || scene === "pause" || scene === "lost" || scene === "shielded";
var isAtComputer = (scene) => isSitting(scene) || scene === "nap" || isScreenAct(scene);
var isScreenAct = (scene) => Object.hasOwn(SCREENS, scene);
var everyAgent = ({ helpers, tiny = [] }) => {
  const others = tiny.filter((one) => !helpers.some(({ id }) => id === one.id));
  return [...helpers.flatMap((helper) => [helper, ...others.filter(({ of }) => of === helper.id)]), ...others.filter(({ of }) => !helpers.some(({ id }) => id === of))];
};
var ALONE = { helpers: [], room: 0 };
var WAKES_AT = 9;
var frame = (scene, t, computer, shown, crew = ALONE, down = 0, idle, isBlinking = false, between = {}) => {
  paint.isBlinking = isBlinking;
  paint.parts = [];
  const { helpers, room } = crew;
  const { cover, aloft = 1, isResting = false, leaving = 0, off = 0, cap = 1, cocoa = 1, show, planes = [], rung, guests = [{}, {}] } = between;
  const his = room * HELPER_WIDTH;
  const isBeside = ({ place, isHidden }) => place <= room - 1 && isHidden !== true;
  helpers.filter(isBeside).forEach((helper) => helperAt(his - (helper.place + 1) * HELPER_WIDTH, helper, knownBy(crew, helper.id), (crew.tiny ?? []).filter(({ of }) => of === helper.id)));
  paint.origin = his + LEFT;
  if (between.trying !== undefined)
    beside(between.trying);
  paint.drop = down;
  dress(between.outfit, between.cap);
  const { note } = between;
  const [notes, noteAt] = [attendsTo(note), isAtComputer(scene) ? 10 : 8];
  if (note !== undefined)
    stick(note, noteAt);
  const resting = (x, y, w, h, what) => what === undefined ? blank(x, y, w, h, t) : what.act === "shield" ? shield(x, y, w, h, scene === "shielded" ? t : SHIELD_IS_UP, leaving, () => resting(x, y, w, h, what.before)) : what.act === "zeds" ? zeds(x, y, w, h, what.t) : what.act === "plan" ? blueprint(x, y, w, h, what.t) : what.act === "lock" ? padlock(x, y, w, h, what.t) : SCREENS[what.act](x, y, w, h, restOf(what), crew, t, what.way, what.red);
  const covering = (now) => (x, y, w, h) => {
    if (cover === undefined)
      now(x, y, w, h);
    else {
      const edge = y + Math.round(h * cover.by);
      within(x, edge, x + w, y + h, () => resting(x, y, w, h, cover.from));
      within(x, y, x + w, edge, () => now(x, y, w, h));
    }
    if (show !== undefined && staged?.screen !== undefined) {
      const edge = y + Math.round(h * (show.isOver === true ? 1 - show.over : show.over));
      within(x, show.isOver === true ? edge : y, x + w, show.isOver === true ? y + h : edge, staged.screen);
    }
    if (off > 0)
      goesOff(x, y, w, h, off);
  };
  const hisBeat = show?.keys ?? between.beat;
  const staged = show && stage(show, computerAt(computer).place, computer === HOPPER && isFromRight(hisBeat ?? 0), (id) => knownBy(crew, id));
  const attending = ({ ex, ey, isAside: aside, look, lift, low }) => ({ ex, ey, aside, look, lift, low, hands: show?.keys === undefined ? "still" : "type" });
  const isCalled = helpers.some((helper) => isCut(helper) && isBeside(helper) && isIn(helper.leaving ?? 0, ...NOTICED));
  const { place, desk } = computerAt(computer);
  const sits = (pose) => {
    if (between.mouse === undefined)
      return computerAt(computer).draw(pose);
    const { screen, low = [0, 0] } = pose;
    atMouse(between.mouse, { computer, glass: place.glass, behind: () => desk.behind(screen), desk, low, watch: (left, y) => watch(left, y, pose) }, shown === undefined ? 0 : isScreenAct(scene) ? shown.t : restOf(shown));
  };
  const moved = (beat) => movedAt({ computer, mouse: between.mouse, beat });
  const thoughtAt = (beat, at, size) => thought(moved(beat), computerAt(computer).head, at, size);
  const silly = between.silly && SILLIES[between.silly.which];
  const { t: into = 0, into: still = 1 } = between.silly ?? {};
  const daft = (ex, ey) => {
    const { dip = 0, lean = 0, turned = 0, arms = [0, 0], feet = [0, 0], offKeys = 0, ex: x = ex, ey: y = ey, look = "open" } = silly?.pose(into) ?? {};
    const back = (from, to) => from + (to - from) * still;
    return { dip: dip * still, lean: lean * still, turned: turned * still, arms: [arms[0] * still, arms[1] * still], feet, offKeys: offKeys * still, ex: back(ex, x), ey: back(ey, y), look: still < 0.5 ? "open" : look };
  };
  paint.lean = 0;
  const isNews = between.leftOn?.news !== undefined;
  const locked = shown?.act === "lock" ? shown.t : undefined;
  const minds = notes !== undefined ? undefined : locked !== undefined && (scene === "lost" || scene === "think") ? atLock(locked) : between.trying?.minds;
  const minding = minds && { aside: false, ex: minds.ex, ey: minds.ey, look: minds.look };
  const heeds = (draw) => {
    if (minds === undefined)
      return draw();
    const { dip, raised } = paint;
    Object.assign(paint, { dip: dip + minds.dip, raised: [raised[0] + minds.arms, raised[1] + minds.arms] });
    draw();
    Object.assign(paint, { dip, raised });
  };
  if (notes !== undefined && !isAtComputer(scene))
    standsWith(notes);
  else if (isSitting(scene)) {
    const beat = hisBeat ?? 0;
    const stares = scene === "shielded" ? facing(t, leaving) : undefined;
    const { dip, lean, turned, arms, offKeys, ex, ey, look } = daft(0, 0);
    if (silly !== undefined)
      Object.assign(paint, { dip, lean, turned: Math.round(turned), raised: arms });
    if (stares !== undefined)
      Object.assign(paint, { lean: stares.lean, shrug: stares.shrug });
    const isPressing = locked !== undefined && scene === "lost" && isTryingKey(locked);
    heeds(() => sits({
      t,
      beat,
      hands: "still",
      ...silly !== undefined && { ex: Math.min(2, ex), ey, look, low: [14 * offKeys, 14 * offKeys] },
      aside: isCalled,
      isPressing: isPressing || off > 0 && off < 0.4,
      isThinking: scene === "think",
      screen: covering((x, y, w, h) => resting(x, y, w, h, shown)),
      ...stares && { ex: stares.ex, ey: stares.ey, look: stares.look, low: [stares.low, stares.low] },
      ...notes && { ex: notes.isSquinting ? 1 : notes.ex, ey: notes.isSquinting ? paint.isCoarse ? 0 : -2 : notes.ey, look: notes.look, low: [14 * notes.hands, 14 * notes.hands] },
      ...minding,
      ...staged && attending(staged)
    }));
    Object.assign(paint, { dip: 0, turned: 0, raised: [0, 0], shrug: 0 });
    if (silly !== undefined)
      silly.draw(into, { x: moved(beat), y: computerAt(computer).head, size: aloft, front: computerAt(computer).front, into: still, plain: t });
    else if (scene === "think")
      thoughtAt(beat, t, aloft);
  } else if (isScreenAct(scene)) {
    const tries = scene === "stuck" ? trying(t, shown?.t ?? t, leaving) : undefined;
    paint.lean += tries?.lean ?? 0;
    paint.shrug = tries?.shrug ?? 0;
    const isTyping = scene === "mouse" && computer !== HOPPER && isTypingAt(shown?.way ?? 0, shown?.t ?? 0);
    heeds(() => sits({
      t,
      beat: isTyping ? shown?.t ?? 0 : hisBeat ?? t,
      hands: isResting ? "still" : isTyping ? "type" : handsFor(scene),
      isPressing: off > 0 && off < 0.4,
      ex: tries?.ex,
      look: tries?.look,
      aside: isCalled || scene === "team" && helpers.some(isBeside) && t % 70 > 44,
      screen: covering((x, y, w, h) => shown?.act === "plan" ? blueprint(x, y, w, h, shown.t) : SCREENS[scene](x, y, w, h, shown?.t ?? t, crew, undefined, shown?.way, shown?.red)),
      ...minding,
      ...staged && attending(staged)
    }));
    paint.shrug = 0;
  } else if (scene === "ponder") {
    const looks = t % 60 < 34 ? 2 : -1;
    if (silly === undefined) {
      him2(between.phone !== undefined ? looksAt(between.phone.t) : minds === undefined ? { ex: looks, ey: -1 } : { ex: minds.ex, ey: minds.ey, look: minds.look, squash: minds.dip, left: minds.arms, right: minds.arms });
      thought(0, 28, t, aloft);
    } else {
      const { dip, lean, turned, arms, feet, ex, ey, look } = daft(looks, -1);
      const pose = { squash: dip, lean, left: arms[0], right: arms[1], ex, ey, look, feet: [feet[0], feet[1], feet[0], feet[1]] };
      if (Math.round(turned) === 0)
        him2(pose);
      else
        turning(turned, pose);
      silly.draw(into, { x: 0, y: 28, size: aloft, front: 16, into: still, plain: t });
    }
  } else if (scene === "done") {
    (CHEER.turns[between.cheer ?? 0]?.draw ?? smiles)(t);
  } else if (scene === "sleep") {
    const breath = t % 30 < 15 ? 0 : 1;
    legs(12, 44);
    stub(8, 36);
    stub(35, 36, true);
    body(12, 28 + breath, 16 - breath);
    eyes(isNews ? 19 : 16, 32 + breath, isNews || (rung ?? 0) > WAKES_AT ? "open" : "shut", 14);
    nightcap(28 + breath, between.cap ?? 0);
    [0, 20, 40].forEach((offset) => {
      const u = (t + offset) % 60;
      const rows = u < 18 ? 3 : 4;
      if (u < 46 && u <= t)
        letterZ(42 + u * 0.46, 20 - u * 0.42, u >= 18, rows - Math.min(46 - u, Math.ceil(rows * aloft)), u);
    });
  } else if (scene === "spent")
    goodnight(t, cap, cocoa, leaving, (rung ?? 0) > WAKES_AT);
  else if (scene === "nap") {
    const page = shown?.act === "zeds" ? shown.t : STILL_PAGE;
    const { bed, desk, place } = computerAt(computer);
    napping(bed(isFromRight(hisBeat ?? 0)), desk, place.glass[0], covering((x, y, w, h) => zeds(x, y, w, h, page)), { t, rung, leaving }, between.clock);
  } else if (scene === "flop")
    flopped({ t, rung, leaving });
  else if (scene === "bar")
    atTheBar({ t, rung, leaving }, guests, between.clock);
  else if (between.arriving?.up !== undefined) {
    standsUp(between.arriving.up, between.arriving.t, (left) => (x, y, w, h) => left === undefined || left.act === "zeds" || left.act === "plan" || left.act === "lock" || left.act === "shield" ? resting(x, y, w, h, left) : SCREENS[left.act](x, y, w, h, left.t, crew, undefined, left.way, left.red));
  } else if (between.arriving !== undefined)
    arrive(between.arriving.which, between.arriving.t);
  else if (scene === "compact")
    compacting(between.press ?? { n: Math.floor(t / ROUND2), p: t % ROUND2, up: 1, sat: 1 }, batchLine, isCalled);
  else {
    const passing = idle === undefined ? undefined : IDLES[idle.which];
    const { over, how } = between.leftOn ?? {};
    const isGlad = over !== undefined && over > 5 && how === "completed";
    if (passing === undefined || idle === undefined)
      stand(isGlad ? "happy" : "open", isCalled ? -3 : isGlad ? 1 : over !== undefined || isNews ? 3 : 0);
    else {
      paint.into = idle.into ?? 1;
      passing.draw(idle.t, Math.min(idle.free ?? 0, his));
      paint.into = 1;
    }
  }
  paint.lean = 0;
  if (staged?.thought !== undefined)
    thoughtAt(hisBeat ?? 0, staged.thought.t, staged.thought.size);
  sew();
  if (note !== undefined)
    holdNote(note, noteAt);
  if (between.leftOn !== undefined)
    leftOn(between.leftOn);
  if (between.phone !== undefined)
    phone(between.phone.t, between.phone.gone);
  if (between.clock !== undefined && (scene === "flop" || scene === "spent" || scene === "sleep"))
    clock(between.clock);
  staged?.front?.();
  if (planes.length > 0) {
    paint.origin = paint.drop = 0;
    within(0, 0, his + WIDTH, HEIGHT, () => planes.forEach((plane) => flying(plane, plane.place ?? helpers.find(({ id }) => id === plane.to)?.place ?? 0, room)));
  }
  return paint.parts;
};
// vendor/busy-clawd/hooks/crews.ts
var CREWS = {
  gentlemen: {
    name: "Gentleclawds",
    also: "gentlemen",
    him: { hat: "top", clothes: "suit", accessory: "monocleGlass" },
    minis: [
      { hat: "bowler", clothes: "suit", accessory: "moustache" },
      { hat: "top", clothes: "waistcoat" },
      { hat: "bowler", clothes: "tuxedo", accessory: "monoclePlain" },
      { hat: "straw", clothes: "waistcoat", accessory: "moustache" },
      { hat: "top", clothes: "tuxedo" }
    ]
  },
  builders: {
    name: "Clawd the Builder",
    also: "building site construction workers",
    him: { hat: "helmet", clothes: "builder", accessory: "hammer" },
    minis: [
      { hat: "helmet", clothes: "toolBelt", accessory: "hammer" },
      { hat: "helmet", clothes: "dungarees", accessory: "wrench" },
      { hat: "foreman", clothes: "foreman", accessory: "clipboard" },
      { hat: "helmet", clothes: "painter", accessory: "roller" },
      { hat: "welder", clothes: "welder", accessory: "torch" }
    ]
  },
  business: {
    name: "Serious Business",
    also: "suits office",
    him: { clothes: "business" },
    minis: [{ clothes: "navySuit" }, { clothes: "greySuit" }, { clothes: "brownSuit" }, { clothes: "greenSuit" }, { clothes: "burgundySuit" }]
  },
  hospital: {
    name: "Dr Clawd",
    also: "doctor nurses hospital",
    him: { hat: "mirror", clothes: "lab", accessory: "stethoscope" },
    minis: [
      { hat: "nurse", clothes: "scrubs" },
      { clothes: "scrubs", accessory: "surgical" },
      { hat: "nurse", clothes: "scrubs", accessory: "glasses" },
      { clothes: "lab", accessory: "badge" },
      { hat: "nurse", clothes: "scrubs", accessory: "surgical" }
    ]
  },
  kitchen: {
    name: "Let Him Cook",
    also: "kitchen chefs",
    him: { hat: "chef", clothes: "chef", accessory: "moustache" },
    minis: [
      { hat: "chef", clothes: "apron" },
      { hat: "egg", clothes: "chef" },
      { hat: "chef", clothes: "chef", accessory: "bandana" },
      { clothes: "tuxedo", accessory: "moustache" },
      { hat: "mushroom", clothes: "apron" }
    ]
  },
  pirates: {
    name: "Shiver Me Tokens",
    also: "pirates",
    him: { hat: "pirate", clothes: "breton", accessory: "patch" },
    minis: [
      { hat: "sailor", clothes: "breton" },
      { hat: "headscarf", clothes: "breton", accessory: "patch" },
      { hat: "sailor", clothes: "breton", accessory: "bandana" },
      { hat: "headscarf", clothes: "dungarees", accessory: "bird" },
      { hat: "sailor", clothes: "breton", accessory: "moustache" }
    ]
  },
  court: {
    name: "God Save the Clawd",
    also: "royal court king queen",
    him: { hat: "crown", clothes: "robe", accessory: "monocleChain" },
    minis: [
      { hat: "jester", accessory: "bell" },
      { hat: "bow", clothes: "robe" },
      { clothes: "tuxedo", accessory: "monoclePlain" },
      { hat: "crown", accessory: "medal" },
      { hat: "beret", clothes: "waistcoat" }
    ]
  },
  site: {
    name: "Builders (old)",
    him: { hat: "hard", clothes: "hivis", accessory: "pencil" },
    minis: [
      { hat: "hard", clothes: "dungarees" },
      { hat: "cone", clothes: "hivis" },
      { hat: "hard", clothes: "hivis", accessory: "shades" },
      { hat: "cap", clothes: "dungarees" },
      { hat: "hard", clothes: "dungarees", accessory: "moustache" }
    ]
  },
  wizards: {
    name: "Wizard school",
    him: { hat: "wizard", clothes: "wizard", accessory: "beard" },
    minis: [
      { hat: "wizard", clothes: "wizard" },
      { hat: "frog" },
      { hat: "wizard", clothes: "hoodie", accessory: "bird" },
      { hat: "cat", accessory: "whiskers" },
      { hat: "books", clothes: "wizard" }
    ]
  },
  workshop: {
    name: "Santa’s workshop",
    him: { hat: "santa", clothes: "santa", accessory: "beard" },
    minis: [
      { hat: "elf", clothes: "christmas" },
      { hat: "antlers", accessory: "redNose" },
      { hat: "elf", clothes: "dungarees" },
      { hat: "bow", clothes: "gift" },
      { hat: "elf", clothes: "christmas", accessory: "glasses" }
    ]
  },
  space: {
    name: "Space mission",
    him: { hat: "space", clothes: "space", accessory: "medal" },
    minis: [
      { hat: "space", clothes: "space" },
      { hat: "antennae", clothes: "scrubs" },
      { hat: "headphones", clothes: "space" },
      { hat: "space", clothes: "space", accessory: "badge" },
      { hat: "headphones", clothes: "waistcoat", accessory: "glasses" }
    ]
  },
  sheriff: {
    name: "Wild West",
    him: { hat: "cowboy", clothes: "sheriff", accessory: "bandana" },
    minis: [
      { hat: "cowboy", clothes: "dungarees" },
      { hat: "cow", clothes: "cow" },
      { hat: "cowboy", clothes: "waistcoat", accessory: "moustache" },
      { hat: "cowboy", accessory: "bandana" },
      { hat: "straw", clothes: "dungarees", accessory: "moustache" }
    ]
  },
  bees: {
    name: "Beehive",
    him: { hat: "crown", clothes: "bee", accessory: "wings" },
    minis: [
      { hat: "antennae", clothes: "bee", accessory: "wings" },
      { hat: "hard", clothes: "bee", accessory: "wings" },
      { hat: "flower" },
      { hat: "antennae", clothes: "bee", accessory: "glasses" },
      { hat: "bow", clothes: "bee", accessory: "wings" }
    ]
  },
  farm: {
    name: "Farm",
    him: { hat: "straw", clothes: "dungarees", accessory: "bandana" },
    minis: [
      { hat: "cow", clothes: "cow" },
      { hat: "pig", accessory: "snout" },
      { hat: "sheep", clothes: "fleece" },
      { hat: "hen", clothes: "fleece", accessory: "beak" },
      { hat: "cat", accessory: "whiskers" }
    ]
  },
  ducks: {
    name: "Mother duck",
    him: { hat: "headscarf", clothes: "duckling", accessory: "beak" },
    minis: [
      { clothes: "duckling", accessory: "beak" },
      { hat: "shell", clothes: "duckling", accessory: "beak" },
      { hat: "bow", clothes: "duckling", accessory: "beak" },
      { hat: "propeller", clothes: "duckling", accessory: "beak" },
      { hat: "flower", clothes: "duckling", accessory: "beak" }
    ]
  },
  halloween: {
    name: "Halloween",
    him: { hat: "pumpkin", clothes: "skeleton", accessory: "bat" },
    minis: [
      { clothes: "ghost" },
      { hat: "wizard", clothes: "gown" },
      { hat: "cat", clothes: "skeleton", accessory: "whiskers" },
      { hat: "pumpkin", accessory: "bat" },
      { hat: "bow", clothes: "ghost" }
    ]
  },
  newYear: {
    name: "New Year",
    him: { hat: "year", clothes: "glitter", accessory: "sparkler" },
    minis: [
      { hat: "party", accessory: "horn" },
      { hat: "clock", clothes: "tuxedo" },
      { hat: "top", clothes: "glitter", accessory: "sparkler" },
      { hat: "year", clothes: "waistcoat", accessory: "bowTie" },
      { hat: "bow", clothes: "glitter", accessory: "hearts" }
    ]
  },
  snow: {
    name: "Snowman and penguins",
    him: { hat: "top", clothes: "snowman", accessory: "scarf" },
    minis: [
      { clothes: "penguin", accessory: "beak" },
      { hat: "beanie", clothes: "penguin", accessory: "beak" },
      { hat: "headphones", clothes: "penguin", accessory: "beak" },
      { clothes: "penguin", accessory: "scarf" },
      { hat: "bow", clothes: "penguin", accessory: "beak" }
    ]
  },
  lab: {
    name: "Laboratory",
    him: { hat: "bulb", clothes: "lab", accessory: "glasses" },
    minis: [
      { clothes: "lab", accessory: "glasses" },
      { hat: "graduate", clothes: "lab" },
      { clothes: "lab", accessory: "snorkel" },
      { hat: "sprout", clothes: "lab" },
      { clothes: "lab", accessory: "moustache" }
    ]
  },
  football: {
    name: "Football team",
    him: { hat: "cap", clothes: "varsity", accessory: "moustache" },
    minis: [
      { hat: "headband", clothes: "football" },
      { hat: "ball", clothes: "football" },
      { clothes: "football" },
      { hat: "cap", clothes: "raincoat" },
      { hat: "beanie", clothes: "football" }
    ]
  },
  garden: {
    name: "Garden",
    him: { hat: "straw", clothes: "apron", accessory: "bird" },
    minis: [
      { hat: "flower", accessory: "cheeks" },
      { hat: "sprout", clothes: "strawberry" },
      { hat: "mushroom" },
      { hat: "antennae", clothes: "bee", accessory: "wings" },
      { hat: "sprout", clothes: "box" }
    ]
  },
  film: {
    name: "Film crew",
    him: { hat: "beret", clothes: "breton", accessory: "shades" },
    minis: [
      { hat: "clapper", clothes: "hoodie" },
      { hat: "headphones", clothes: "hoodie", accessory: "badge" },
      { clothes: "tuxedo", accessory: "shades" },
      { hat: "bow", accessory: "hearts" },
      { hat: "cap", accessory: "cinema" }
    ]
  },
  sleepover: {
    name: "Sleepover",
    him: { hat: "nightcap", clothes: "pyjamas", accessory: "cheeks" },
    minis: [
      { hat: "curlers", clothes: "bathrobe" },
      { clothes: "bear" },
      { hat: "sleepMask", clothes: "pyjamas" },
      { clothes: "dino", accessory: "teddy" },
      { hat: "nightcap", clothes: "night" }
    ]
  }
};
// vendor/busy-clawd/hooks/packs.ts
var [BASIC, EXTRA] = [{ id: "basic", name: "Basic" }, { id: "extra", name: "Extra" }];
var HIS = [BASIC, EXTRA];
var BASIC_TEAMS = ["gentlemen", "builders", "business", "hospital", "kitchen", "pirates", "court"];
var ownPack = (folder) => `own:${folder}`;
var SLOTS3 = ["hat", "clothes", "accessory"];
var basics;
var basicThings = () => basics ??= new Set(BASIC_TEAMS.flatMap((id) => CREWS[id] === undefined ? [] : [CREWS[id].him, ...CREWS[id].minis]).flatMap((look) => SLOTS3.map((slot) => `${slot}/${look[slot]}`)));
var hisOr = (id, isBasic) => isOwn(id) ? ownPack(packOf(id) ?? "") : isBasic ? BASIC.id : EXTRA.id;
var packOfTeam = (id) => hisOr(id, BASIC_TEAMS.includes(id));
var packOfThing = (slot, id) => hisOr(id, basicThings().has(`${slot}/${id}`));
export {
  ACCESSORIES,
  ARRIVALS,
  BLUE,
  CHEER,
  CLAY,
  CLOTHES,
  COMPUTER,
  COMPUTERS,
  CREWS,
  GOLD,
  GRAY,
  GREEN,
  HATS,
  HEIGHT,
  HELPER_WIDTH,
  HIS,
  HOPPER,
  IDLES,
  INK,
  INSET,
  JUMP,
  LEFT,
  LINE,
  MINT,
  MOST_HELPERS,
  NECK,
  NOBODY,
  NOTHING,
  PALE,
  PAPER,
  PER_COLUMN,
  PER_ROW,
  READS,
  RED,
  ROUND2 as ROUND,
  SILLIES,
  SPARKS,
  STANDS_UP,
  STILL_PAGE,
  SWARM,
  THERE_IS,
  WARDROBE,
  WIDTH,
  arrive,
  computerAt,
  edge,
  everyoneFrom,
  fliesFor,
  frame,
  handsRest,
  isAtComputer,
  isBack,
  isFromRight,
  isScreenAct,
  isSitting,
  landsAt,
  onFront,
  opensAt,
  packOfTeam,
  packOfThing,
  paint,
  pictureIn,
  printedAt,
  put,
  r,
  restOf,
  roundAt,
  swarmOf,
  thrownFrom,
  within
};

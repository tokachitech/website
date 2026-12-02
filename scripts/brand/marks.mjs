// ロゴマーク・マスコットの SVG を生成する
// 共通ルール：3×3 の正方形を -12° 傾け、右上の1区画だけライムにする

export const LIME = '#c8f03c';
export const INK = '#0f110d';
export const PAPER = '#f3f1ea';

const T = (k) => `translate(50 50) rotate(-12) scale(${k}) translate(-50 -50)`;

function grid(colors, { s = 24, g = 5, rx = 2.5, stroke } = {}) {
  const off = (100 - (3 * s + 2 * g)) / 2;
  let out = '';
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 3; i++) {
      const c = colors[j * 3 + i];
      const st = stroke && c === 'none' ? ` stroke="${stroke}" stroke-width="1.6"` : '';
      out += `<rect x="${off + i * (s + g)}" y="${off + j * (s + g)}" width="${s}" height="${s}" rx="${rx}" fill="${c}"${st}/>`;
    }
  return out;
}

const checker = (a, b) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => (n === 2 ? LIME : (Math.floor(n / 3) + (n % 3)) % 2 ? b : a));
const svg = (body, vb = '0 0 100 100') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>\n`;

export const marks = {
  // 標準（明るい背景用）
  'kachitech-mark': svg(`<g transform="${T(0.95)}">${grid(checker(INK, '#2e3a29'))}</g>`),
  // 暗い背景用（農業テーマでも使用）
  'kachitech-mark-dark': svg(`<g transform="${T(0.95)}">${grid(checker('#edeee6', '#9aa48f'))}</g>`),
  // 宇宙：衛星センサーの画素。中抜きの区画と軌道の輪
  'kachitech-mark-space': svg(
    `<ellipse cx="50" cy="50" rx="48" ry="17" fill="none" stroke="#9fb0ff" stroke-width="1.6" opacity=".7" transform="rotate(-28 50 50)"/>` +
      `<g transform="${T(0.74)}">${grid(['#c9d3ff', '#6f7fd6', LIME, '#6f7fd6', 'none', '#c9d3ff', '#c9d3ff', '#6f7fd6', 'none'], { stroke: '#c9d3ff' })}</g>` +
      `<circle cx="91" cy="34" r="3.2" fill="${LIME}"/>`,
  ),
  // 食：十勝の作物の色。角を丸く
  'kachitech-mark-food': svg(
    `<g transform="${T(0.95)}">${grid(['#d9a35b', '#a63d2a', LIME, '#e0b23a', '#ead9b0', '#7a8f3e', '#8c2f4b', '#c86b35', '#5e3a24'], { rx: 7 }).replace(
      'fill="#ead9b0"',
      'fill="#ead9b0" stroke="#5e3a24" stroke-width="1.4"',
    )}</g>`,
  ),
  // ファビコン・アイコン：暗い角丸の上に配置
  'kachitech-icon': svg(`<rect width="100" height="100" rx="22" fill="${INK}"/><g transform="${T(0.78)}">${grid(checker('#edeee6', '#7d8873'), { s: 25, g: 5 })}</g>`),
};

// ナウマンゾウ（胴体を 3×3 の区画にしたマスコット）
const SIL = `<path d="M80 52 Q122 22 168 42 Q190 54 186 92 L184 116 L60 116 Z"/>
    <path d="M32 64 Q30 30 52 22 Q58 8 70 12 Q78 4 88 12 Q102 22 104 52 L104 116 L52 116 Q34 100 32 64Z"/>
    <path d="M36 84 Q22 112 28 136 Q32 148 46 146 Q38 132 42 116 Q47 102 56 96 Z"/>
    <rect x="76" y="100" width="22" height="46" rx="6"/>
    <rect x="102" y="100" width="18" height="42" rx="6"/>
    <rect x="146" y="100" width="18" height="42" rx="6"/>
    <rect x="166" y="96" width="19" height="50" rx="6"/>`;

function naumann({ body, alt, ear, tusk, gap, eye }) {
  let cells = '';
  const xs = [101, 130, 159], ys = [38, 64, 90];
  ys.forEach((y, j) => xs.forEach((x, i) => {
    const c = i === 2 && j === 0 ? LIME : (i + j) % 2 ? alt : body;
    cells += `<rect x="${x}" y="${y}" width="26" height="23.5" rx="3" fill="${c}"/>`;
  }));
  return `<g fill="${body}">${SIL}</g>
  <path d="M184 62 Q196 70 192 90" fill="none" stroke="${body}" stroke-width="5" stroke-linecap="round"/>
  <clipPath id="kachitech-zou-body"><path d="M98 34 Q130 24 168 42 Q190 54 186 92 L184 116 L98 116 Z"/></clipPath>
  <g clip-path="url(#kachitech-zou-body)"><rect x="96" y="20" width="100" height="100" fill="${gap}"/>${cells}</g>
  <path d="M76 30 Q92 30 92 52 Q92 70 80 72 Q74 58 76 30Z" fill="${ear}"/>
  <path d="M60 100 Q64 130 40 136 Q26 138 20 126" fill="none" stroke="${tusk}" stroke-width="7.5" stroke-linecap="round"/>
  <circle cx="62" cy="48" r="4" fill="${eye}"/>`;
}
const zLight = { body: INK, alt: '#2e3a29', ear: '#2e3a29', tusk: '#e9e1c9', gap: PAPER, eye: PAPER };
const zDark = { body: '#edeee6', alt: '#9aa48f', ear: '#9aa48f', tusk: '#c8a96b', gap: INK, eye: INK };
const zWhite = { ...zLight, gap: '#ffffff', eye: '#ffffff' };

Object.assign(marks, {
  'kachitech-naumann': svg(naumann(zLight), '0 0 200 160'),
  'kachitech-naumann-dark': svg(naumann(zDark), '0 0 200 160'),
  'kachitech-naumann-icon': svg(
    `<rect x="-10" y="-30" width="220" height="220" rx="48" fill="${INK}"/><g transform="translate(96 80) scale(.95) translate(-100 -80)">${naumann(zDark)}</g>`,
    '-10 -30 220 220',
  ),
  // 白背景・正方形
  'kachitech-mark-white': svg(`<rect x="-14" y="-14" width="128" height="128" fill="#ffffff"/><g transform="${T(0.95)}">${grid(checker(INK, '#2e3a29'))}</g>`, '-14 -14 128 128'),
  'kachitech-naumann-white': svg(`<rect x="-20" y="-40" width="240" height="240" fill="#ffffff"/>${naumann(zWhite)}`, '-20 -40 240 240'),
});

// PNG 書き出しサイズ（幅×高さ）
export const markPng = {
  'kachitech-mark': [1000, 1000],
  'kachitech-mark-dark': [1000, 1000],
  'kachitech-mark-space': [1000, 1000],
  'kachitech-mark-food': [1000, 1000],
  'kachitech-icon': [800, 800],
  'kachitech-naumann': [1000, 800],
  'kachitech-naumann-dark': [1000, 800],
  'kachitech-naumann-icon': [800, 800],
  'kachitech-mark-white': [1000, 1000],
  'kachitech-naumann-white': [1000, 1000],
};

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

// ナウマンゾウのロゴ（鼻先に双葉を乗せたキャラクター）。デザイン：ぐりこさん（https://x.com/glico800）
// 元の図形はそのまま使う。色：体・鼻 #E6C9AE／前髪 #C29B7A／牙 #FFFFFF／芽 #B5D69B／線 #5A3E2E
const ZOU = `<path d="M362 254 C380 246 394 228 396 204" fill="none" stroke="#5A3E2E" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M396 204 C366 204 344 182 348 152 C378 150 400 174 396 204 Z" fill="#B5D69B" stroke="#5A3E2E" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M396 204 C408 174 434 158 464 162 C462 194 430 214 396 204 Z" fill="#B5D69B" stroke="#5A3E2E" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M268 500 C245 465 224 392 234 330 C245 266 294 234 342 236 C362 237 374 247 372 259 C371 267 364 271 357 269 C337 265 316 282 306 310 C296 345 305 410 345 432 C370 444 420 418 458 378 L640 350 L848 470 C858 505 865 545 870 590 C878 640 884 700 877 750 C870 800 802 830 642 830 L610 830 C450 830 382 800 375 750 C368 700 385 640 415 578 L372 541 C330 540 290 530 268 500 Z" fill="#E6C9AE"/><path d="M372 541 C330 540 290 530 268 500 C245 465 224 392 234 330 C245 266 294 234 342 236 C362 237 374 247 372 259 C371 267 364 271 357 269 C337 265 316 282 306 310 C296 345 305 410 345 432 C370 444 420 418 458 378 M272 334 L296 334 M276 360 L294 360" fill="none" stroke="#5A3E2E" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M415 578 C385 640 368 700 375 750 C382 800 450 830 610 830 L642 830 C802 830 870 800 877 750 C884 700 878 640 870 590 C865 545 858 505 848 470" fill="none" stroke="#5A3E2E" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M436 492 C460 478 484 500 474 530 C462 566 395 612 290 628 C190 643 100 615 50 540 C110 572 190 572 265 560 C340 548 395 525 436 492 Z" fill="#FFFFFF" stroke="#5A3E2E" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M458 378 C520 320 560 295 630 293 C730 292 820 360 860 445 C865 458 858 468 845 474 C780 503 700 528 578 532 C572 490 572 455 580 418 L556 388 L542 420 L515 392 L503 425 L478 398 L462 432 Z" fill="#C29B7A" stroke="#5A3E2E" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>`;
const CREAM = '#FBF4EA';

Object.assign(marks, {
  // 透過・クリーム背景（1024×1024 の正方形）
  'kachitech-zou': svg(ZOU, '0 0 1024 1024'),
  'kachitech-zou-cream': svg(`<rect width="1024" height="1024" fill="${CREAM}"/>${ZOU}`, '0 0 1024 1024'),
  'kachitech-zou-white': svg(`<rect width="1024" height="1024" fill="#FFFFFF"/>${ZOU}`, '0 0 1024 1024'),
  // アイコン：クリームの角丸
  'kachitech-zou-icon': svg(`<rect width="1024" height="1024" rx="230" fill="${CREAM}"/><g transform="translate(512 512) scale(.86) translate(-512 -512)">${ZOU}</g>`, '0 0 1024 1024'),
  // 文字と組み合わせる用（余白を詰めたもの）
  'kachitech-zou-mark': svg(ZOU, '40 140 850 700'),
  // 白背景・正方形（格子マーク）
  'kachitech-mark-white': svg(`<rect x="-14" y="-14" width="128" height="128" fill="#ffffff"/><g transform="${T(0.95)}">${grid(checker(INK, '#2e3a29'))}</g>`, '-14 -14 128 128'),
});

// PNG 書き出しサイズ（幅×高さ）
export const markPng = {
  'kachitech-mark': [1000, 1000],
  'kachitech-mark-dark': [1000, 1000],
  'kachitech-mark-space': [1000, 1000],
  'kachitech-mark-food': [1000, 1000],
  'kachitech-icon': [800, 800],
  'kachitech-zou': [1024, 1024],
  'kachitech-zou-cream': [1024, 1024],
  'kachitech-zou-white': [1024, 1024],
  'kachitech-zou-icon': [800, 800],
  'kachitech-zou-mark': [850, 700],
  'kachitech-mark-white': [1000, 1000],
};

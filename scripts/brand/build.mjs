#!/usr/bin/env node
/**
 * ロゴ・マスコット・カバー画像などのブランド素材をまとめて生成する。
 *
 *   npm run brand
 *
 * 出力先：public/brand/（ロゴ・マーク）、public/brand/covers/（カバー画像）、
 *         public/favicon.svg、public/apple-touch-icon.png、public/og.png
 * 必要なもの：Playwright の Chromium（npm の playwright）、pdftocairo（poppler-utils、SVG のアウトライン化に使用）
 *
 * 文言を変えるときは templates/cover.html と、このファイルの LOCKUP を編集する。
 * テーマを増やすときは templates/cover.html に背景の描画関数を足し、THEMES に追加する。
 */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { marks, markPng } from './marks.mjs';

// playwright は CommonJS の解決（NODE_PATH を含む）で読み込む
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const BRAND = path.join(ROOT, 'public/brand');
const COVERS = path.join(BRAND, 'covers');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'kachitech-brand-'));
const rootUrl = pathToFileURL(ROOT).href;
const only = process.argv[2]; // marks | lockups | covers（省略時はすべて）

fs.mkdirSync(COVERS, { recursive: true });

const SIZES = [
  { name: 'cover-16x9', w: 1920, h: 1080, u: 40 },
  { name: 'ogp', w: 1200, h: 630, u: 25 },
  { name: 'square', w: 1080, h: 1080, u: 37, br: true },
  { name: 'banner-3x1', w: 1920, h: 640, u: 31 },
];
const THEMES = {
  field: { mark: 'kachitech-mark-dark.svg', draw: 'fields' },
  space: { mark: 'kachitech-mark-space.svg', draw: 'space' },
  food: { mark: 'kachitech-mark-food.svg', draw: 'food' },
};
const SEED = 20261201;

// ロゴとテキストの組み合わせ
const LOCKUP = (markFile, color, markHeight) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="${rootUrl}/node_modules/@fontsource/zen-kaku-gothic-new/900.css">
<link rel="stylesheet" href="${rootUrl}/node_modules/@fontsource/ibm-plex-mono/500.css">
<style>@page{margin:0}*{margin:0}html,body{background:transparent}
.l{display:inline-flex;align-items:center;gap:${markFile.includes('naumann') ? 26 : 28}px;padding:24px;font-family:'Zen Kaku Gothic New';font-feature-settings:'palt';color:${color}}
.l img{height:${markHeight}px}
.w{font-weight:900;font-size:${markFile.includes('naumann') ? 104 : 108}px;letter-spacing:-.03em;line-height:1}
.w small{display:block;font-family:'IBM Plex Mono';font-weight:500;font-size:${markFile.includes('naumann') ? 25 : 26}px;letter-spacing:.14em;margin-top:14px;opacity:.6}</style></head>
<body><div class="l" id="l"><img src="${pathToFileURL(path.join(BRAND, markFile)).href}"><div class="w">カチテク<small>TOKACHI TECH</small></div></div></body></html>`;
const LOCKUPS = [
  ['kachitech-logo', 'kachitech-mark.svg', '#0f110d', 150],
  ['kachitech-logo-dark', 'kachitech-mark-dark.svg', '#edeee6', 150],
  ['kachitech-naumann-logo', 'kachitech-naumann.svg', '#0f110d', 170],
  ['kachitech-naumann-logo-dark', 'kachitech-naumann-dark.svg', '#edeee6', 170],
];

const write = (file, text) => fs.writeFileSync(file, text);
const tmpPage = (name, html) => { const f = path.join(TMP, name); write(f, html); return pathToFileURL(f).href; };
const pdfToSvg = (pdf, svg) => { execFileSync('pdftocairo', ['-svg', pdf, svg]); fs.unlinkSync(pdf); };
const svgInner = (s) => s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');

async function renderSvgToPng(page, svgText, w, h, out) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<style>html,body{margin:0;background:transparent}</style><img style="display:block;width:${w}px;height:${h}px" src="data:image/svg+xml;base64,${Buffer.from(svgText).toString('base64')}">`);
  await page.waitForTimeout(150);
  await page.screenshot({ path: out, omitBackground: true });
}

async function buildMarks(browser) {
  const page = await browser.newPage();
  for (const [name, svg] of Object.entries(marks)) {
    write(path.join(BRAND, `${name}.svg`), svg);
    const [w, h] = markPng[name];
    await renderSvgToPng(page, svg, w, h, path.join(BRAND, `${name}.png`));
  }
  write(path.join(ROOT, 'public/favicon.svg'), marks['kachitech-icon']);
  await renderSvgToPng(page, marks['kachitech-icon'], 180, 180, path.join(ROOT, 'public/apple-touch-icon.png'));
  await page.close();
  console.log(`marks: ${Object.keys(marks).length} 点`);
}

async function buildLockups(browser) {
  for (const [name, mark, color, mh] of LOCKUPS) {
    for (const white of [false, true]) {
      if (white && name.endsWith('-dark')) continue;
      const out = `${name}${white ? '-white' : ''}`;
      const page = await browser.newPage({ deviceScaleFactor: 2 });
      await page.goto(tmpPage(`${out}.html`, LOCKUP(mark, color, mh)));
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      const el = await page.$('#l');
      const box = await el.boundingBox();
      if (white) {
        // 白地版：マスコットの区画のすき間と目もクリーム色から白にそろえる
        const zou = mark.includes('naumann') ? marks['kachitech-naumann'].replaceAll('#f3f1ea', '#ffffff') : null;
        await page.evaluate((zou) => {
          document.getElementById('l').style.background = '#ffffff';
          if (zou) document.querySelector('#l img').src = 'data:image/svg+xml;base64,' + btoa(zou);
        }, zou);
        await page.waitForTimeout(150);
      }
      await el.screenshot({ path: path.join(BRAND, `${out}.png`), omitBackground: !white });
      // SVG：PDF を経由して文字をアウトライン化
      const w = Math.ceil(box.width), h = Math.ceil(box.height);
      await page.evaluate(({ w, h }) => { const st = document.createElement('style'); st.textContent = `@page{size:${w}px ${h}px;margin:0}body{margin:0}`; document.head.appendChild(st); }, { w, h });
      const pdf = path.join(TMP, `${out}.pdf`);
      await page.pdf({ path: pdf, width: `${w}px`, height: `${h}px`, printBackground: white, pageRanges: '1' });
      pdfToSvg(pdf, path.join(BRAND, `${out}.svg`));
      const s = fs.readFileSync(path.join(BRAND, `${out}.svg`), 'utf8')
        .replace(/width="([\d.]+)" height="([\d.]+)" viewBox/, (m, a, b) => `width="${Math.round(a * 4 / 3)}" height="${Math.round(b * 4 / 3)}" viewBox`)
        .replace(/rgb\(95\.\d+%, 94\.\d+%, 91\.\d+%\)/g, white ? 'rgb(100%, 100%, 100%)' : '$&');
      write(path.join(BRAND, `${out}.svg`), s);
      await page.close();
    }
  }
  console.log('lockups: 6 点');
}

async function buildCovers(browser) {
  const tpl = fs.readFileSync(path.join(ROOT, 'scripts/brand/templates/cover.html'), 'utf8').replaceAll('{{ROOT}}', rootUrl);
  const url = tmpPage('cover.html', tpl);
  let n = 0;
  for (const [t, th] of Object.entries(THEMES)) for (const v of SIZES) for (const mode of ['', 'nologo', 'plain']) {
    if (v.name === 'square' && mode) continue;
    const out = path.join(COVERS, `kachitech-${t}-${v.name}${mode ? '-' + mode : ''}`);
    const page = await browser.newPage({ viewport: { width: v.w, height: v.h } });
    await page.goto(url);
    await page.evaluate(({ v, t, th, mode, mark, seed }) => {
      document.body.dataset.theme = t;
      document.documentElement.setAttribute('style', `--w:${v.w}px;--h:${v.h}px;--u:${v.u}px;--vw:${v.w * 0.42}px;--vh:${v.h * 0.55}px;--br:${v.br ? 'block' : 'none'}`);
      document.getElementById('mark').src = mark;
      window[th.draw](v.w, v.h, (v.w / 1920) * 1.1, seed);
      if (mode === 'plain') { document.querySelector('.c').remove(); document.querySelector('.vignette').remove(); }
      if (mode === 'nologo') document.querySelector('.brand').remove();
    }, { v, t, th, mode, mark: pathToFileURL(path.join(BRAND, th.mark)).href, seed: SEED });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.screenshot({ path: out + '.png' });

    // SVG：背景は描画した SVG をそのまま使い、文字とパネルだけを PDF 経由でアウトライン化して重ねる
    const info = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement), cs = getComputedStyle(document.body);
      const vig = document.querySelector('.vignette');
      return {
        bg: document.getElementById('bg').innerHTML,
        vs: vig && getComputedStyle(vig).display !== 'none' ? ['--v0', '--v1', '--v2'].map((k) => cs.getPropertyValue(k).trim()) : null,
        vw: parseFloat(root.getPropertyValue('--vw')), vh: parseFloat(root.getPropertyValue('--vh')),
        hasText: !!document.querySelector('.c'),
      };
    });
    let text = '';
    if (info.hasText) {
      await page.evaluate(({ w, h }) => {
        document.getElementById('bg').remove(); document.querySelector('.vignette')?.remove();
        const st = document.createElement('style');
        st.textContent = `@page{size:${w}px ${h}px;margin:0}html,body{background:transparent!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}.panel{box-shadow:none!important}`;
        document.head.appendChild(st);
      }, { w: v.w, h: v.h });
      const pdf = out + '.pdf', tsvg = out + '.text.svg';
      await page.pdf({ path: pdf, width: `${v.w}px`, height: `${v.h}px`, printBackground: true, pageRanges: '1' });
      pdfToSvg(pdf, tsvg);
      text = `<g transform="scale(${4 / 3})">${svgInner(fs.readFileSync(tsvg, 'utf8'))}</g>`;
      fs.unlinkSync(tsvg);
    }
    const c = { x: v.w / 2, y: v.h / 2 };
    const vig = info.vs
      ? `<defs><radialGradient id="kt-vig" gradientUnits="userSpaceOnUse" cx="${c.x}" cy="${c.y}" r="${info.vw}" gradientTransform="translate(${c.x} ${c.y}) scale(1 ${info.vh / info.vw}) translate(${-c.x} ${-c.y})"><stop offset="0" stop-color="${info.vs[0]}"/><stop offset=".45" stop-color="${info.vs[1]}"/><stop offset="1" stop-color="${info.vs[2]}"/></radialGradient></defs><rect width="${v.w}" height="${v.h}" fill="url(#kt-vig)"/>`
      : '';
    write(out + '.svg', `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${v.w}" height="${v.h}" viewBox="0 0 ${v.w} ${v.h}">${info.bg}${vig}${text}</svg>\n`);
    await page.close();
    n++;
  }
  // 可逆圧縮（Python と Pillow があれば）
  try {
    const pngs = fs.readdirSync(COVERS).filter((f) => f.endsWith('.png')).map((f) => path.join(COVERS, f));
    console.log(execFileSync('python3', [path.join(ROOT, 'scripts/brand/optimize_png.py'), ...pngs]).toString().trim());
  } catch { console.log('optimize: python3 がないため圧縮を省略'); }
  fs.copyFileSync(path.join(COVERS, 'kachitech-field-ogp.png'), path.join(ROOT, 'public/og.png'));
  console.log(`covers: ${n} 点（PNG・SVG）`);
}

const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
try {
  if (!only || only === 'marks') await buildMarks(browser);
  if (!only || only === 'lockups') await buildLockups(browser);
  if (!only || only === 'covers') await buildCovers(browser);
} finally {
  await browser.close();
  fs.rmSync(TMP, { recursive: true, force: true });
}

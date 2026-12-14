#!/usr/bin/env node
/**
 * イベント画像（バナー）を取り込む。
 *
 *   npm run event-image -- <connpassのイベントID> <画像ファイル | PeatixのイベントURL>
 *
 * 例：npm run event-image -- 415298 https://peatix.com/event/5308843
 *     npm run event-image -- 415298 ~/Downloads/banner.png
 *
 * 出力（public/events/）
 *   <ID>.png  … 元画像（劣化なし）。SNS や connpass などで使い回す用。詳細ページからダウンロードできる
 *   <ID>.webp … サイト表示用（WebP 品質90、最大幅1920px）。文字入りのバナーでもにじみにくく軽い
 *
 * 必要なもの：Python 3 と Pillow（WebP 対応）。Peatix の URL を渡す場合は Playwright（Chromium）。
 */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [id, source] = process.argv.slice(2);
if (!/^\d+$/.test(id ?? '') || !source) {
  console.error('使い方: npm run event-image -- <connpassのイベントID> <画像ファイル | PeatixのイベントURL>');
  process.exit(1);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'event-image-'));
let input = source;
try {
  if (/^https?:\/\/peatix\.com\/event\/\d+/.test(source)) {
    // Peatix のページは自動取得を拒むため、ブラウザで開いてカバー画像の URL を読む
    const { chromium } = createRequire(import.meta.url)('playwright');
    const browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto(source, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const url = await page.evaluate(() => document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '');
    await browser.close();
    if (!/^https:\/\/cdn\.peatix\.com\//.test(url)) throw new Error('Peatix のカバー画像が見つかりませんでした');
    const res = await fetch(url);
    if (!res.ok) throw new Error(`画像を取得できませんでした: HTTP ${res.status}`);
    input = path.join(tmp, 'cover' + path.extname(new URL(url).pathname));
    fs.writeFileSync(input, Buffer.from(await res.arrayBuffer()));
    console.log(`Peatix のカバー画像を取得: ${url}`);
  } else {
    input = path.resolve(source.replace(/^~(?=\/)/, os.homedir()));
    if (!fs.existsSync(input)) throw new Error(`ファイルがありません: ${input}`);
  }

  const outDir = path.join(ROOT, 'public', 'events');
  fs.mkdirSync(outDir, { recursive: true });
  for (const ext of ['jpg', 'jpeg']) fs.rmSync(path.join(outDir, `${id}.${ext}`), { force: true });
  const py = `
import sys
from PIL import Image
src, png, webp = sys.argv[1:4]
im = Image.open(src); im.load()
im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') and 'transparency' in im.info or im.mode == 'RGBA' else im.convert('RGB')
im.save(png, optimize=True)
w = im.copy()
if w.width > 1920:
    w = w.resize((1920, round(w.height * 1920 / w.width)), Image.LANCZOS)
w.save(webp, 'WEBP', quality=90, method=6)
print(f'{im.width}x{im.height}')
`;
  const size = execFileSync('python3', ['-I', '-c', py, input, path.join(outDir, `${id}.png`), path.join(outDir, `${id}.webp`)]).toString().trim();
  const kb = (f) => Math.round(fs.statSync(path.join(outDir, f)).size / 1024);
  console.log(`public/events/${id}.png  … 元画像 ${size}（${kb(`${id}.png`)}KB）`);
  console.log(`public/events/${id}.webp … 表示用（${kb(`${id}.webp`)}KB）`);
} catch (e) {
  console.error(`失敗: ${e.message}`);
  process.exitCode = 1;
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

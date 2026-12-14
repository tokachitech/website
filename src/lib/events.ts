/**
 * イベントは connpass のグループで管理し、ビルド時にフィード（Atom）から取り込む。
 * - 日時・会場の住所：フィードの「開催日時」「開催場所」
 * - 会場名・参加費・駐車場・受付開始・タイムテーブルなど：イベント説明の「開催概要」「タイムテーブル」から読み取る
 * - 申し込み先・画像：src/data/event-settings.ts と public/events/<ID>.(webp|jpg|jpeg|png)
 * 会場の住所は国土地理院の住所検索 API で座標に変換してマップに載せる。
 * フィードが取れない場合はイベント 0 件として扱い、サイトはそのまま表示される。
 */
import fs from 'node:fs';
import path from 'node:path';
import { CONNPASS } from './site';
import { eventSettings } from '../data/event-settings';

export interface Ev {
  id: string;
  title: string;
  /** connpass のイベントページ */
  url: string;
  start: Date;
  end?: Date;
  /** 開催場所（フィードの住所。地図の位置に使う） */
  place: string;
  /** 表示用の住所（説明の「住所」があればそれ、無ければ place） */
  address: string;
  online: boolean;
  location?: [number, number];
  /** 「開催概要」から読み取った値（無ければ undefined） */
  venue?: string;
  fee?: string;
  parking?: string;
  reception?: string;
  /** 説明の冒頭の段落（テキスト） */
  intro: string[];
  timetable: { time: string; label: string }[];
  timetableNote?: string;
  /** その他の見出しごとの説明（安全なタグだけに整えた HTML） */
  sections: { title: string; html: string }[];
  /** 参加申し込み先（未設定なら connpass） */
  applyUrl: string;
  applyLabel: string;
  /** 申し込み先が connpass 以外か */
  applyExternal: boolean;
  /** 表示用画像の public/ からのパス（無ければ undefined） */
  image?: string;
  /** 元画像（PNG）の public/ からのパス。使い回し用にダウンロードできる */
  imageOriginal?: string;
}

// CONNPASS_FEED を指定すると別のフィードを読む（取得失敗時の確認などに使う）
const FEED = process.env.CONNPASS_FEED ?? new URL('ja.atom', CONNPASS).href;
const decode = (s: string) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const pick = (s: string, re: RegExp) => s.match(re)?.[1]?.trim() ?? '';
const text = (html: string) => decode(html.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

/** connpass の説明 HTML を、表示してよいタグだけに整える */
function sanitize(html: string): string {
  return html
    .replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, '')
    .replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (tag, name: string, attrs: string) => {
      const n = name.toLowerCase();
      const close = tag.startsWith('</');
      if (['p', 'ul', 'ol', 'li', 'strong', 'em'].includes(n)) return close ? `</${n}>` : `<${n}>`;
      if (n === 'br') return '<br />';
      if (n === 'a') {
        if (close) return '</a>';
        const href = attrs.match(/href="(https?:\/\/[^"]+)"/i)?.[1];
        return href ? `<a href="${href}" target="_blank" rel="noopener">` : '<a>';
      }
      return '';
    })
    .trim();
}

/** イベント説明を「冒頭」「開催概要」「タイムテーブル」「その他の見出し」に分ける */
function parseDescription(html: string) {
  const parts = html.split(/<h2[^>]*>([\s\S]*?)<\/h2>/i);
  const intro = (parts[0].match(/<p[^>]*>[\s\S]*?<\/p>/gi) ?? []).map(text).filter(Boolean);
  const facts: Record<string, string> = {};
  const timetable: { time: string; label: string }[] = [];
  let timetableNote: string | undefined;
  const sections: { title: string; html: string }[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    const title = text(parts[i]).replace(/^[■□◆●・\s]+/, '');
    const body = parts[i + 1] ?? '';
    if (/開催概要|概要/.test(title)) {
      for (const li of body.match(/<li[^>]*>[\s\S]*?<\/li>/gi) ?? []) {
        const m = text(li).match(/^(.+?)\s*[：:]\s*(.+)$/);
        if (m) facts[m[1].trim()] = m[2].trim();
      }
    } else if (/タイムテーブル|スケジュール|当日の流れ/.test(title)) {
      for (const li of body.match(/<li[^>]*>[\s\S]*?<\/li>/gi) ?? []) {
        const m = text(li).match(/^(\d{1,2}:\d{2})\s*[〜～\-]?\s*(.*)$/);
        if (m) timetable.push({ time: m[1], label: m[2].trim() });
      }
      timetableNote = (body.match(/<p[^>]*>[\s\S]*?<\/p>/gi) ?? []).map(text).filter(Boolean).join(' ') || undefined;
    } else if (/申し込み|申込/.test(title)) {
      // 申し込み方法はサイト側のボタンで案内するので表示しない
    } else {
      const clean = sanitize(body);
      if (clean) sections.push({ title, html: clean });
    }
  }
  return { intro, facts, timetable, timetableNote, sections };
}

const hasFile = (f: string) => fs.existsSync(path.join(process.cwd(), 'public', f));
/** 表示用は軽い順（webp → jpg → png）、元画像は png */
const findImage = (id: string) => ['webp', 'jpg', 'jpeg', 'png'].map((ext) => `events/${id}.${ext}`).find(hasFile);
const findOriginal = (id: string) => [`events/${id}.png`].find(hasFile);

const serviceName = (url: string) =>
  /peatix\.com/.test(url) ? 'Peatix' : /connpass\.com/.test(url) ? 'connpass' : /docs\.google\.com\/forms|forms\.gle/.test(url) ? 'フォーム' : '申し込みページ';

/** "2026/11/28 10:00 ～ 18:00" / "2026/11/28 10:00 ～ 2026/11/29 18:00"（日本時間） */
function parseRange(text: string): { start?: Date; end?: Date } {
  const m = text.match(/(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2})\s*[～〜~-]\s*(?:(\d{4})\/(\d{2})\/(\d{2}) )?(\d{2}):(\d{2})/);
  if (!m) return {};
  const iso = (y: string, mo: string, d: string, h: string, mi: string) => new Date(`${y}-${mo}-${d}T${h}:${mi}:00+09:00`);
  const start = iso(m[1], m[2], m[3], m[4], m[5]);
  const end = m[6] ? iso(m[6], m[7], m[8], m[9], m[10]) : iso(m[1], m[2], m[3], m[9], m[10]);
  return { start, end };
}

async function geocode(address: string): Promise<[number, number] | undefined> {
  try {
    const res = await fetch(`https://msearch.gsi.go.jp/address-search/AddressSearch?q=${encodeURIComponent(address)}`);
    const json = (await res.json()) as { geometry: { coordinates: [number, number] } }[];
    return json[0]?.geometry.coordinates;
  } catch {
    return undefined;
  }
}

let cache: Promise<Ev[]> | undefined;

async function load(): Promise<Ev[]> {
  let xml = '';
  try {
    const res = await fetch(FEED, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; kachitech-site-build)' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    xml = await res.text();
  } catch (e) {
    console.warn(`[events] connpass のフィードを取得できませんでした: ${e}`);
    return [];
  }
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];
  const events: Ev[] = [];
  for (const entry of entries) {
    const url = decode(pick(entry, /<link href="([^"]+)"/)).replace(/\?.*$/, '');
    const summary = decode(pick(entry, /<summary[^>]*>([\s\S]*?)<\/summary>/));
    const { start, end } = parseRange(pick(summary, /開催日時:\s*([^<]+)/));
    if (!url || !start) continue;
    const place = pick(summary, /開催場所:\s*([^<]+)/);
    const online = !place || /オンライン/.test(place);
    const id = pick(url, /event\/(\d+)/);
    const desc = parseDescription(summary.replace(/^[\s\S]*?<br \/><br \/>/, ''));
    const setting = eventSettings[id] ?? {};
    const applyUrl = setting.applyUrl ?? url;
    events.push({
      id,
      title: decode(pick(entry, /<title>([\s\S]*?)<\/title>/)),
      url,
      start,
      end,
      place: place || 'オンライン',
      address: desc.facts['住所'] ?? (place || 'オンライン'),
      online,
      location: online ? undefined : await geocode(place),
      venue: desc.facts['会場'],
      fee: desc.facts['参加費'],
      parking: desc.facts['駐車場'],
      reception: desc.facts['受付開始'] ?? desc.facts['受付'],
      intro: desc.intro,
      timetable: desc.timetable,
      timetableNote: desc.timetableNote,
      sections: desc.sections,
      applyUrl,
      applyLabel: setting.applyLabel ?? `${serviceName(applyUrl)}で申し込む`,
      applyExternal: applyUrl !== url,
      image: setting.image ?? findImage(id),
      imageOriginal: findOriginal(id),
    });
  }
  return events;
}

export async function getEvents() {
  cache ??= load();
  const all = await cache;
  const now = Date.now();
  const fin = (e: Ev) => (e.end ?? e.start).getTime();
  return {
    all,
    upcoming: all.filter((e) => fin(e) >= now).sort((a, b) => a.start.getTime() - b.start.getTime()),
    past: all.filter((e) => fin(e) < now).sort((a, b) => b.start.getTime() - a.start.getTime()),
  };
}

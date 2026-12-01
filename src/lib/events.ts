/**
 * イベントは connpass のグループで管理し、ビルド時にフィード（Atom）から取り込む。
 * 会場の住所は国土地理院の住所検索 API で座標に変換してマップに載せる。
 * サイト側でイベント情報を持たないため、connpass に登録するだけで反映される。
 */
import { CONNPASS } from './site';

export interface Ev {
  id: string;
  title: string;
  url: string;
  start: Date;
  end?: Date;
  place: string;
  online: boolean;
  location?: [number, number];
}

const FEED = new URL('ja.atom', CONNPASS).href;
const decode = (s: string) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const pick = (s: string, re: RegExp) => s.match(re)?.[1]?.trim() ?? '';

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
    events.push({
      id: pick(url, /event\/(\d+)/),
      title: decode(pick(entry, /<title>([\s\S]*?)<\/title>/)),
      url,
      start,
      end,
      place: place || 'オンライン',
      online,
      location: online ? undefined : await geocode(place),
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

/**
 * イベントごとの設定（connpass のフィードに無い情報だけを書く）
 *
 * キーは connpass のイベント ID（例：https://connpass.com/event/415298/ → '415298'）。
 * 日時・会場・参加費・タイムテーブルなどは connpass のイベント説明から自動で読み取るので、ここには書かない。
 *
 * - applyUrl   : 参加申し込み先。未設定なら connpass のイベントページを申し込み先にする
 * - applyLabel : 申し込みボタンの文言（省略時はサービス名から自動で決める）
 * - image      : イベント画像のパス（public/ からの相対パス）。
 *                省略時は public/events/<イベントID>.(webp|jpg|jpeg|png) があれば自動で使う
 */
export interface EventSetting {
  applyUrl?: string;
  applyLabel?: string;
  image?: string;
}

export const eventSettings: Record<string, EventSetting> = {
  // カチテク Meetup #01 ～十勝でITの輪を広げよう～（2026-12-12）
  '415298': {
    applyUrl: 'https://peatix.com/event/5308843',
  },
  // カチテクI/O ～【オープンデータ】国交省LINKSを体験する～（2026-12-17）
  '416327': {
    applyUrl: 'https://peatix.com/event/5321739',
  },
  // カチテク味見会 ～【生成AI】ゆるLT～（2027-01-02）
  '416418': {
    applyUrl: 'https://peatix.com/event/5323622',
  },
  // カチテク Meetup #02 ～これからの活動を一緒に考えよう～（2027-01-21）
  '416419': {
    applyUrl: 'https://peatix.com/event/5323662',
  },
};

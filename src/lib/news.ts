/**
 * お知らせ（新しいものを上に）。トップのお知らせ欄と、ヒーロー下端の帯の両方に表示される。
 * 日程が決まったイベントは connpass に登録すれば、トップの「News & Events」の先頭に1行で自動で載る。ここには予告だけを書く。
 */
export interface News {
  title: string;
  body: string;
  /** [見出し, 値, リンク先（任意）] */
  facts: ([string, string] | [string, string, string])[];
  /** 帯に添える短い補足 */
  when: string;
  /** お知らせ欄に出すリンク（任意） */
  link?: { href: string; label: string };
  /** 本文にリンクを含める場合の HTML（指定時は body の代わりにお知らせ欄で使う） */
  bodyHtml?: string;
}

export const news: News[] = [
  {
    title: 'カチテクの新しいロゴができました。',
    body: 'グリコさんがナウマンゾウのロゴを作ってくれました。お披露目は公開チャットで行いました。',
    bodyHtml: '<a href="https://x.com/glico800" target="_blank" rel="noopener">グリコさん</a>がナウマンゾウのロゴを作ってくれました。お披露目は<a href="https://discord.gg/FsSGVN2NK" target="_blank" rel="noopener">公開チャット</a>で行いました。',
    facts: [['デザイン', 'グリコさん', 'https://x.com/glico800'], ['形式', 'SVG・PNG（背景透過・白背景・クリーム背景）']],
    when: '新しいロゴ',
    link: { href: '/brand/', label: 'ロゴ・素材を見る' },
  },
  {
    title: '位置情報ミートアップを予定しています。',
    body: '農業や林業、防災、ドローンなど、位置情報を使う場面は十勝にたくさんあります。仕事や趣味で位置情報を扱っている人、興味がある人が集まって情報交換するミートアップを予定しています。専門知識がなくても大丈夫です。',
    facts: [['時期', '2027年5月以降（日程調整中）'], ['場所', '十勝管内'], ['対象', '位置情報に関心のある方']],
    when: '2027年5月以降',
  },
];

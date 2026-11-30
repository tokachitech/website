const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** base パスを付けたサイト内リンクを返す */
export const u = (path = '/') => `${base}/${path.replace(/^\//, '')}`;

const fmt = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  weekday: 'short',
});
const fmtTime = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  hour: '2-digit',
  minute: '2-digit',
});

export const formatDate = (d: Date) => fmt.format(d);
export const formatDateTime = (d: Date, end?: Date) =>
  `${fmt.format(d)} ${fmtTime.format(d)}${end ? `〜${fmtTime.format(end)}` : ''}`;

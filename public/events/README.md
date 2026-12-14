# イベント画像

connpass のイベント ID ごとに、バナー画像を置きます。

```bash
npm run event-image -- <connpassのイベントID> <PeatixのイベントURL | 画像ファイル>
# 例：npm run event-image -- 415298 https://peatix.com/event/5308843
```

| ファイル | 用途 |
| --- | --- |
| `<ID>.png` | 元画像（劣化なし）。SNS・connpass などで使い回す用。イベント詳細ページからダウンロードできる |
| `<ID>.webp` | サイト表示用（WebP 品質90、最大幅1920px） |

- 表示は元の縦横比のまま（文字入りのバナーが切れない）
- 画像が無いイベントは、ロゴと日付の代わりの絵が表示される
- 手で置く場合も、同じファイル名にすれば使われる（表示は webp → jpg → png の順に探す）

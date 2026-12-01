# カチテク Webサイト

十勝のテクノロジーコミュニティ「カチテク（Tokachi Tech）」の Web サイトです。
生成AI、農業・食、宇宙、地図など、分野をこえて「テック」を共通の話題に集まる勉強会です。

公開先: https://tokachitech.github.io/website/

## 構成

- [Astro](https://astro.build/) による静的サイト
- 地図: [MapLibre GL JS](https://maplibre.org/) + [地理院タイル](https://maps.gsi.go.jp/development/ichiran.html)
- `main` への push で GitHub Actions が GitHub Pages へデプロイ

## 開発

```bash
npm ci
npm run dev      # http://localhost:4321/website/
npm run build    # dist/ に出力
```

## コンテンツの追加

| 追加するもの | 場所 |
| --- | --- |
| イベント | `src/content/events/` に Markdown を1ファイル追加（`_template.md` を参照）。`location` を入れるとマップに表示 |
| マップの場所 | `public/data/places.geojson` に Point Feature を追記（座標は [経度, 緯度]） |

## ライセンス

- ソースコード: MIT License
- `public/data/` の地図データ: CC BY 4.0

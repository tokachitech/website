# カチテク Webサイト

十勝のテクノロジーコミュニティ「カチテク（Tokachi Tech）」の Web サイトです。
生成AI、農業・食、宇宙、地図など、分野をこえて「テック」を共通の話題に集まるコミュニティです。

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

## イベント情報

イベントはこのリポジトリでは管理しません。[connpass のグループ](https://tokachitech.connpass.com/) にイベントを登録すると、ビルド時にグループのフィード（Atom）から取り込まれ、トップ・イベント一覧・マップに表示されます。

- 会場の住所は国土地理院の住所検索 API で座標に変換してマップに表示
- GitHub Actions で6時間ごとに再ビルドするため、connpass への登録から最大6時間で反映（すぐ反映したいときは Actions の「Deploy to GitHub Pages」を手動実行）
- Peatix は公式の取得手段がないため取り込み対象外。Peatix で受け付ける場合も、connpass にイベントページを作成し、申込先として Peatix を案内する

## ロゴ・カバー画像などの素材

`public/brand/` の素材（ロゴ、マーク、マスコット、カバー画像）と `public/og.png`・`public/favicon.svg` は、次のコマンドでまとめて作り直せます。

```bash
npm run brand            # すべて
npm run brand -- covers  # カバー画像だけ（marks / lockups / covers を指定可）
```

- マーク・マスコットの形と色：`scripts/brand/marks.mjs`
- カバー画像の文言・背景イラスト：`scripts/brand/templates/cover.html`
- サイズ・テーマの一覧、ロゴの組み合わせ：`scripts/brand/build.mjs`
- 必要なもの：Playwright（Chromium）、`pdftocairo`（poppler-utils。SVG の文字をアウトライン化するため）、Pillow（任意。PNG の圧縮）
  - Playwright が入っていない環境では `npm i -D playwright && npx playwright install chromium`

## ライセンス

- ソースコード: MIT License

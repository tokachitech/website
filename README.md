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

イベントはこのリポジトリでは管理しません。[connpass のグループ](https://tokachitech.connpass.com/) に登録したイベントを、ビルド時にグループのフィード（Atom）から取り込みます。

| 情報 | 取得元 |
| --- | --- |
| タイトル・日時・会場の住所 | connpass のフィード（開催日時・開催場所） |
| 会場名・受付開始・参加費・駐車場・住所 | イベント説明の「■ 開催概要」の箇条書き（`項目：値` の形） |
| タイムテーブル | イベント説明の「■ タイムテーブル」の箇条書き（`19:00　内容` の形） |
| 冒頭の説明・その他の見出し | イベント説明の本文（「お申し込み」の見出しは表示しない） |
| 申し込み先 | `src/data/event-settings.ts`（未設定なら connpass のイベントページ） |
| イベント画像 | `public/events/<イベントID>.webp`（表示用）と `.png`（元画像）。`npm run event-image` で作成。無ければ代わりの絵 |
| 地図の位置 | 開催場所の住所を国土地理院の住所検索 API で座標に変換 |

- 開催予定・開催済みは終了日時で自動に分かれ、トップの「Next Event」、「イベント・参加」ページの一覧、マップに表示されます。一覧やバナーを押すと、開催予定は申し込み先（Peatix）、開催済みは connpass に直接移動します（サイト内の詳細ページはありません）
- GitHub Actions で6時間ごとに再ビルドするため、connpass への登録から最大6時間で反映されます（急ぐときは Actions の「Deploy to GitHub Pages」を手動実行）
- フィードを取得できない場合はイベント 0 件として扱い、サイトは「次回は準備中です」の表示でそのまま公開されます

### 新しいイベントを載せる手順

1. （Peatix で申し込みを受ける場合）Peatix にイベントを作り、URL を控える
2. connpass にイベントを作る。説明に「■ 開催概要」（会場・受付開始・参加費・駐車場・住所）と「■ タイムテーブル」を箇条書きで書く
3. 申し込みを connpass 以外で受ける場合は、`src/data/event-settings.ts` にイベント ID と `applyUrl` を追加する
4. イベント画像があれば `npm run event-image -- <イベントID> <PeatixのイベントURL か画像ファイル>` で取り込む
5. connpass でイベントを公開し、3・4 をした場合は main に push する
6. 予告として `src/lib/news.ts` に書いていたお知らせがあれば消す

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

// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages (https://tokachitech.github.io/website/) を既定とする。
// 独自ドメインに移す場合は SITE / BASE を環境変数で上書きする。
export default defineConfig({
  site: process.env.SITE ?? 'https://tokachitech.github.io',
  base: process.env.BASE ?? '/website',
  trailingSlash: 'always',
});

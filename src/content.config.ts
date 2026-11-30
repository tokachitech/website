import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// イベントは src/content/events/*.md に1ファイル1件で追加する。
// 先頭が "_" のファイル（テンプレート等）は読み込まない。
const events = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    endDate: z.coerce.date().optional(),
    venue: z.string(),
    // [経度, 緯度]。オンライン開催なら省略
    location: z.tuple([z.number(), z.number()]).optional(),
    online: z.boolean().default(false),
    url: z.string().url().optional(),
    tags: z.array(z.string()).default([]),
    summary: z.string(),
  }),
});

export const collections = { events };

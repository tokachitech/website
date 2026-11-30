import { getCollection } from 'astro:content';

export async function getEvents() {
  const all = await getCollection('events');
  const now = Date.now();
  const end = (e: (typeof all)[number]) => (e.data.endDate ?? e.data.date).getTime();
  const upcoming = all.filter((e) => end(e) >= now).sort((a, b) => a.data.date.getTime() - b.data.date.getTime());
  const past = all.filter((e) => end(e) < now).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
  return { upcoming, past };
}

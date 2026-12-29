// Ordering for folder tiles and note cards. Subfolders are always first; each group is sorted on its own.
import { descendants, type Item } from '@/lib/catalog';
import type { PageSort } from '@/lib/cardPrefs';
import type { DownloadRecord } from '@/lib/downloads';

// Bytes of note content on this phone. A note that is not downloaded counts as 0.
// A folder is the total of every note inside it.
export function sizeOf(item: Item, downloads: Record<string, DownloadRecord>, freeSize: (id: string) => number): number {
  const note = (id: string) => downloads[id]?.sizeBytes ?? freeSize(id);
  if (item.kind === 'note') return note(item.id);
  return descendants(item.id).reduce((sum, f) => sum + (f.item.kind === 'note' ? note(f.item.id) : 0), 0);
}

// A repeatable shuffle: the same seed gives the same order after the app is restarted.
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

const byName = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

export function sortItems<T>(list: T[], itemOf: (x: T) => Item, sort: PageSort, size: (item: Item) => number): T[] {
  const order = (group: T[]): T[] => {
    if (sort.mode === 'default') return group;
    const rows = group.map((x) => {
      const item = itemOf(x);
      const key = sort.mode === 'random' ? hash(`${sort.seed}:${item.id}`)
        : sort.mode === 'largest' || sort.mode === 'smallest' ? size(item) : 0;
      return { x, key, title: item.title };
    });
    rows.sort((a, b) => {
      switch (sort.mode) {
        case 'az': return byName(a.title, b.title);
        case 'za': return byName(b.title, a.title);
        case 'largest': return b.key - a.key;      // equal sizes keep their usual order
        case 'smallest': return a.key - b.key;
        default: return a.key - b.key;             // random
      }
    });
    return rows.map((r) => r.x);
  };
  return [
    ...order(list.filter((x) => itemOf(x).kind === 'section')),
    ...order(list.filter((x) => itemOf(x).kind === 'note')),
  ];
}

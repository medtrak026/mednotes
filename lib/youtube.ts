// Pure helpers for YouTube links (no native modules, so they are easy to test).
const ID = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|shorts\/|live\/|v\/))([\w-]{11})/i;

/** Video id from any normal YouTube address (watch, youtu.be, shorts, live, embed, mobile, music), or a bare 11-character id. */
export function parseYouTubeId(input: string): string | null {
  const s = (input ?? '').trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = ID.exec(s);
  return m ? m[1] : null;
}
export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const youtubeWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** Best-effort title (public oEmbed). Returns null when offline or blocked. */
export async function fetchYouTubeTitle(id: string): Promise<string | null> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 6000);
  try {
    const r = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(youtubeWatchUrl(id))}&format=json`, { signal: ctl.signal });
    if (!r.ok) return null;
    const j = await r.json();
    return typeof j?.title === 'string' ? j.title.slice(0, 200) : null;
  } catch { return null; } finally { clearTimeout(t); }
}

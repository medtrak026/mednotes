// Validates and normalizes outbound URLs tapped inside documents.
export function normalizeUrl(raw: string): string | null {
  const s = (raw ?? '').trim();
  if (!s) return null;
  if (/^(javascript|data|vbscript|file):/i.test(s)) return null;
  if (/^(https?|mailto|tel):/i.test(s)) return s;
  if (/^\/\//.test(s)) return `https:${s}`;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(s)) return `https://${s}`;
  return null;
}

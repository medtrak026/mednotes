// The card colours, the same set as Notify's "New Work Folder" dialog: 21 solid + 21 solid glow.
// A stored colour is 'theme', '#RRGGBB', 'glow:theme' or 'glow:#RRGGBB'.

export const SOLID_COLORS: { label: string; value: string }[] = [
  { label: 'Theme', value: 'theme' },
  { label: 'Indigo', value: '#3730A3' },
  { label: 'Blue', value: '#1D4ED8' },
  { label: 'Ocean', value: '#0369A1' },
  { label: 'Cyan', value: '#0E7490' },
  { label: 'Teal', value: '#0F766E' },
  { label: 'Emerald', value: '#047857' },
  { label: 'Green', value: '#15803D' },
  { label: 'Lime', value: '#4D7C0F' },
  { label: 'Gold', value: '#A16207' },
  { label: 'Amber', value: '#B45309' },
  { label: 'Orange', value: '#C2410C' },
  { label: 'Coral', value: '#EA580C' },
  { label: 'Crimson', value: '#B91C1C' },
  { label: 'Rose', value: '#BE123C' },
  { label: 'Pink', value: '#BE185D' },
  { label: 'Fuchsia', value: '#A21CAF' },
  { label: 'Purple', value: '#7E22CE' },
  { label: 'Violet', value: '#6D28D9' },
  { label: 'Slate', value: '#334155' },
  { label: 'Espresso', value: '#5C3A21' },
];

export const GLOW_COLORS = SOLID_COLORS.map((c) => ({ label: `${c.label} Glow`, value: `glow:${c.value}` }));

export function parseColor(value: string, themeAccent: string): { hex: string; glow: boolean; isTheme: boolean } {
  const glow = value.startsWith('glow:');
  const raw = glow ? value.slice(5) : value;
  const isTheme = raw === 'theme';
  return { hex: isTheme ? themeAccent : raw, glow, isTheme };
}

export function isLightHex(hex: string): boolean {
  const n = parseInt(hex.slice(1, 7), 16);
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150;
}

// Mixes a colour towards black (amount 0..1).
export function darken(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1, 7), 16);
  const part = (shift: number) => Math.round(((n >> shift) & 255) * (1 - amount)).toString(16).padStart(2, '0');
  return `#${part(16)}${part(8)}${part(0)}`;
}

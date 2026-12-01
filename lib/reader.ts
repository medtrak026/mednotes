// Reader look: background theme, text size, font. Separate from the app theme/font.
// Notes store colour NAMES only; each reader theme decides the actual shade.
import {
  Lora_400Regular, Lora_700Bold, Lora_400Regular_Italic, Lora_700Bold_Italic,
} from '@expo-google-fonts/lora';
import {
  AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold,
  AtkinsonHyperlegible_400Regular_Italic, AtkinsonHyperlegible_700Bold_Italic,
} from '@expo-google-fonts/atkinson-hyperlegible';

export type ToneName = 'blue' | 'red' | 'orange' | 'purple' | 'mint' | 'yellow';
export type ReaderTheme = {
  bg: string; text: string; muted: string; line: string; panel: string; head: string;
  tones: Record<ToneName, string>;
};
export type ReaderThemeId = 'dark' | 'light' | 'sepia';

export const READER_THEMES: Record<ReaderThemeId, ReaderTheme> = {
  dark: { bg: '#121212', text: '#ececec', muted: '#8e8e93', line: '#2c2c2e', panel: '#1c1c1e', head: '#ff5a6e',
    tones: { blue: '#5aa9ff', red: '#ff6b7d', orange: '#ff9f43', purple: '#d36bff', mint: '#2fd6b8', yellow: '#ffd43b' } },
  light: { bg: '#ffffff', text: '#1b1b1d', muted: '#6b6b70', line: '#dcdce0', panel: '#f3f3f5', head: '#c2183b',
    tones: { blue: '#1769c9', red: '#c2183b', orange: '#c25e00', purple: '#8a2fc4', mint: '#0b8a77', yellow: '#a67c00' } },
  sepia: { bg: '#f1e7d3', text: '#3b2f22', muted: '#7a6a55', line: '#d3c3a4', panel: '#e8dcc3', head: '#a8283a',
    tones: { blue: '#1f5f9e', red: '#a8283a', orange: '#a65508', purple: '#7a2f9e', mint: '#0e7766', yellow: '#8a6d00' } },
};
export const READER_THEME_LABELS: Record<ReaderThemeId, string> = { dark: 'Dark', light: 'Light', sepia: 'Sepia' };

// Three levels: one below the original size, the original (default), one above.
export type ReaderSizeId = 'small' | 'medium' | 'large';
export const READER_SIZES: { id: ReaderSizeId; label: string; px: number }[] = [
  { id: 'small', label: 'Small', px: 16 },
  { id: 'medium', label: 'Medium', px: 18 },
  { id: 'large', label: 'Large', px: 20 },
];

// Custom fonts need an explicit file per weight/style on Android, so each font lists its faces.
export type ReaderFontId = 'system' | 'lora' | 'atkinson';
export type FontFaces = { regular: string; bold: string; italic: string; boldItalic: string };
export type ReaderFont = { id: ReaderFontId; label: string; description: string; files: Record<string, any>; faces?: FontFaces };

export const READER_FONTS: ReaderFont[] = [
  { id: 'system', label: 'Default', description: 'Your phone’s own font', files: {} },
  {
    id: 'lora', label: 'Lora', description: 'Classic serif, easy on long reads',
    files: { Lora_400Regular, Lora_700Bold, Lora_400Regular_Italic, Lora_700Bold_Italic },
    faces: { regular: 'Lora_400Regular', bold: 'Lora_700Bold', italic: 'Lora_400Regular_Italic', boldItalic: 'Lora_700Bold_Italic' },
  },
  {
    id: 'atkinson', label: 'Atkinson Hyperlegible', description: 'Very clear letter shapes',
    files: { AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold, AtkinsonHyperlegible_400Regular_Italic, AtkinsonHyperlegible_700Bold_Italic },
    faces: { regular: 'AtkinsonHyperlegible_400Regular', bold: 'AtkinsonHyperlegible_700Bold', italic: 'AtkinsonHyperlegible_400Regular_Italic', boldItalic: 'AtkinsonHyperlegible_700Bold_Italic' },
  },
];

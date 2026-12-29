// Reader look: background theme, text size, font. Separate from the app theme/font.
// Notes store colour NAMES only; each reader theme decides the actual shade.
import type { ImageSourcePropType } from 'react-native';
import {
  Lora_400Regular, Lora_700Bold, Lora_400Regular_Italic, Lora_700Bold_Italic,
} from '@expo-google-fonts/lora';
import { Caveat_400Regular, Caveat_700Bold } from '@expo-google-fonts/caveat';
import {
  AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold,
  AtkinsonHyperlegible_400Regular_Italic, AtkinsonHyperlegible_700Bold_Italic,
} from '@expo-google-fonts/atkinson-hyperlegible';
import { JetBrainsMono_400Regular, JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';
import { DynaPuff_400Regular, DynaPuff_700Bold } from '@expo-google-fonts/dynapuff';
import { PatrickHand_400Regular } from '@expo-google-fonts/patrick-hand';

export type ToneName = 'blue' | 'red' | 'orange' | 'purple' | 'mint' | 'yellow' | 'ash' | 'pink' | 'green';
export type ReaderTheme = {
  bg: string; text: string; muted: string; line: string; panel: string; head: string;
  tones: Record<ToneName, string>;
};
export type ReaderThemeId = 'dark' | 'light' | 'sepia';

export const READER_THEMES: Record<ReaderThemeId, ReaderTheme> = {
  dark: { bg: '#121212', text: '#ececec', muted: '#8e8e93', line: '#2c2c2e', panel: '#1c1c1e', head: '#ff5a6e',
    tones: { blue: '#5aa9ff', red: '#ff6b7d', orange: '#ff9f43', purple: '#d36bff', mint: '#2fd6b8', yellow: '#ffd43b', ash: '#a0a4ab', pink: '#ff7eb6', green: '#7ddc5a' } },
  light: { bg: '#ffffff', text: '#1b1b1d', muted: '#6b6b70', line: '#dcdce0', panel: '#f3f3f5', head: '#c2183b',
    tones: { blue: '#1769c9', red: '#c2183b', orange: '#c25e00', purple: '#8a2fc4', mint: '#0b8a77', yellow: '#a67c00', ash: '#6e7681', pink: '#c4217a', green: '#2e7d32' } },
  sepia: { bg: '#f1e7d3', text: '#3b2f22', muted: '#7a6a55', line: '#d3c3a4', panel: '#e8dcc3', head: '#a8283a',
    tones: { blue: '#1f5f9e', red: '#a8283a', orange: '#a65508', purple: '#7a2f9e', mint: '#0e7766', yellow: '#8a6d00', ash: '#7d7466', pink: '#a8325e', green: '#4a6f1f' } },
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
export type ReaderFontId = 'system' | 'lora' | 'atkinson' | 'caveat' | 'code-mono' | 'dynapuff' | 'patrick-hand';
export type FontFaces = { regular: string; bold: string; italic: string; boldItalic: string };
export type ReaderFont = {
  id: ReaderFontId; label: string; description: string; files: Record<string, any>; faces?: FontFaces;
  scale?: number; // some fonts run small at the same point size
};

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
  {
    id: 'caveat', label: 'Jawaad', description: 'Handwritten style, like notes in a notebook', scale: 1.3,
    files: { Caveat_400Regular, Caveat_700Bold },
    // Caveat has no italic, so italic text uses the upright face.
    faces: { regular: 'Caveat_400Regular', bold: 'Caveat_700Bold', italic: 'Caveat_400Regular', boldItalic: 'Caveat_700Bold' },
  },
  {
    id: 'code-mono', label: 'Code Mono', description: 'Clean monospace, crisp for dosages and tables', scale: 0.92,
    files: { JetBrainsMono_400Regular, JetBrainsMono_700Bold },
    faces: { regular: 'JetBrainsMono_400Regular', bold: 'JetBrainsMono_700Bold', italic: 'JetBrainsMono_400Regular', boldItalic: 'JetBrainsMono_700Bold' },
  },
  {
    id: 'dynapuff', label: 'Eren', description: 'Rounded and playful display style',
    files: { DynaPuff_400Regular, DynaPuff_700Bold },
    faces: { regular: 'DynaPuff_400Regular', bold: 'DynaPuff_700Bold', italic: 'DynaPuff_400Regular', boldItalic: 'DynaPuff_700Bold' },
  },
  {
    id: 'patrick-hand', label: 'Patrick Hand', description: 'Neat, friendly pen handwriting', scale: 1.12,
    files: { PatrickHand_400Regular },
    faces: { regular: 'PatrickHand_400Regular', bold: 'PatrickHand_400Regular', italic: 'PatrickHand_400Regular', boldItalic: 'PatrickHand_400Regular' },
  },
];

// Page style: plain, lined like a notebook page, or one of the textured paper backgrounds.
export type PaperPageId =
  | 'selma' | 'rejoice' | 'madeline' | 'fati' | 'dominic' | 'wisdom'
  | 'kelivilina' | 'akusika' | 'safiya' | 'fabea' | 'attiso' | 'carew' | 'eren' | 'giveon';
export type ReaderPageId = 'plain' | 'lined' | PaperPageId;
export const READER_PAGES: { id: ReaderPageId; label: string; description: string }[] = [
  { id: 'plain', label: 'Plain', description: 'A clean page' },
  { id: 'lined', label: 'Lined paper', description: 'Notebook lines and a margin' },
  { id: 'selma', label: 'Selma', description: 'Soft warm cream paper' },
  { id: 'rejoice', label: 'Rejoice', description: 'Blue-lined cream notebook' },
  { id: 'madeline', label: 'Madeline', description: 'Aged vintage parchment' },
  { id: 'fati', label: 'Fati', description: 'Crumpled white paper' },
  { id: 'dominic', label: 'Dominic', description: 'Textured cotton paper' },
  { id: 'wisdom', label: 'Wisdom', description: 'Vintage ruled legal pad' },
  { id: 'kelivilina', label: 'Kelivilina', description: 'Dark charcoal slate' },
  { id: 'akusika', label: 'Akusika', description: 'Crumpled black paper' },
  { id: 'safiya', label: 'Safiya', description: 'Soft starry night' },
  { id: 'fabea', label: 'Fabea', description: 'Monochrome galaxy sky' },
  { id: 'attiso', label: 'Attiso', description: 'Deep teal nebula' },
  { id: 'carew', label: 'Carew', description: 'Moonlit dark ocean' },
  { id: 'eren', label: 'Eren', description: 'Dim spotlight and mist' },
  { id: 'giveon', label: 'Giveon', description: 'Smooth dark silk' },
];

export type PaperMeta = {
  source: ImageSourcePropType;
  bg: string;
  aspect: number;     // height / width of the optimized texture image
  overlay?: string;   // light wash for readable ink over busy grain/creases/stars
  baseTheme: 'dark' | 'light' | 'sepia';
  panelBg: string;
  lineColor: string;
  padLeft?: number;   // extra left padding when the paper has a printed margin line
};

export const PAPER_TEXTURES: Record<PaperPageId, PaperMeta> = {
  selma: {
    source: require('@/assets/papers/selma.jpg'),
    bg: '#f2ece1', aspect: 1308 / 736, overlay: 'rgba(252,248,240,0.14)',
    baseTheme: 'sepia', panelBg: 'rgba(255,252,245,0.62)', lineColor: 'rgba(110,94,72,0.22)',
  },
  rejoice: {
    source: require('@/assets/papers/rejoice.jpg'),
    bg: '#faf5e8', aspect: 1200 / 675, overlay: 'rgba(255,252,242,0.12)',
    baseTheme: 'sepia', panelBg: 'rgba(255,252,244,0.66)', lineColor: 'rgba(92,118,178,0.26)',
  },
  madeline: {
    source: require('@/assets/papers/madeline.jpg'),
    bg: '#dec79f', aspect: 1024 / 576, overlay: 'rgba(252,242,220,0.28)',
    baseTheme: 'sepia', panelBg: 'rgba(250,240,218,0.58)', lineColor: 'rgba(94,68,40,0.26)',
  },
  fati: {
    source: require('@/assets/papers/fati.jpg'),
    bg: '#f3f3f3', aspect: 1200 / 675, overlay: 'rgba(255,255,255,0.22)',
    baseTheme: 'light', panelBg: 'rgba(255,255,255,0.68)', lineColor: 'rgba(60,60,68,0.18)',
  },
  dominic: {
    source: require('@/assets/papers/dominic.jpg'),
    bg: '#eeeee8', aspect: 1140 / 642, overlay: 'rgba(255,255,252,0.18)',
    baseTheme: 'light', panelBg: 'rgba(255,255,252,0.64)', lineColor: 'rgba(68,68,72,0.20)',
  },
  wisdom: {
    source: require('@/assets/papers/wisdom.jpg'),
    bg: '#e5d9b5', aspect: 1120 / 700, overlay: 'rgba(248,240,212,0.18)',
    baseTheme: 'sepia', panelBg: 'rgba(248,241,218,0.62)', lineColor: 'rgba(98,82,56,0.25)',
    padLeft: 44,
  },
  kelivilina: {
    source: require('@/assets/papers/kelivilina.jpg'),
    bg: '#232426', aspect: 1308 / 736, overlay: 'rgba(12,12,14,0.24)',
    baseTheme: 'dark', panelBg: 'rgba(20,21,24,0.62)', lineColor: 'rgba(255,255,255,0.16)',
  },
  akusika: {
    source: require('@/assets/papers/akusika.jpg'),
    bg: '#1c1d1f', aspect: 612 / 408, overlay: 'rgba(10,10,12,0.28)',
    baseTheme: 'dark', panelBg: 'rgba(18,18,22,0.64)', lineColor: 'rgba(255,255,255,0.16)',
  },
  safiya: {
    source: require('@/assets/papers/safiya.jpg'),
    bg: '#0c0d0f', aspect: 1308 / 736, overlay: 'rgba(8,9,12,0.22)',
    baseTheme: 'dark', panelBg: 'rgba(16,18,22,0.64)', lineColor: 'rgba(255,255,255,0.16)',
  },
  fabea: {
    source: require('@/assets/papers/fabea.jpg'),
    bg: '#0b0c0e', aspect: 1200 / 600, overlay: 'rgba(8,9,12,0.34)',
    baseTheme: 'dark', panelBg: 'rgba(16,18,22,0.66)', lineColor: 'rgba(255,255,255,0.18)',
  },
  attiso: {
    source: require('@/assets/papers/attiso.jpg'),
    bg: '#0c1314', aspect: 1200 / 601, overlay: 'rgba(8,14,16,0.26)',
    baseTheme: 'dark', panelBg: 'rgba(14,22,24,0.64)', lineColor: 'rgba(255,255,255,0.16)',
  },
  carew: {
    source: require('@/assets/papers/carew.jpg'),
    bg: '#0d0e10', aspect: 1307 / 736, overlay: 'rgba(8,9,12,0.20)',
    baseTheme: 'dark', panelBg: 'rgba(16,18,22,0.62)', lineColor: 'rgba(255,255,255,0.16)',
  },
  eren: {
    source: require('@/assets/papers/eren.jpg'),
    bg: '#0a0b0d', aspect: 1308 / 736, overlay: 'rgba(6,6,8,0.14)',
    baseTheme: 'dark', panelBg: 'rgba(16,16,20,0.62)', lineColor: 'rgba(255,255,255,0.16)',
  },
  giveon: {
    source: require('@/assets/papers/giveon.jpg'),
    bg: '#121315', aspect: 1472 / 736, overlay: 'rgba(10,10,12,0.16)',
    baseTheme: 'dark', panelBg: 'rgba(18,18,22,0.62)', lineColor: 'rgba(255,255,255,0.16)',
  },
};

export const isPaperPage = (id?: string): id is PaperPageId =>
  !!id && Object.prototype.hasOwnProperty.call(PAPER_TEXTURES, id);

// On textured light papers, switch to matching dark ink so text stays readable even if the user had Dark theme selected.
export function resolveReaderTheme(themeId: ReaderThemeId, pageId: ReaderPageId): ReaderTheme {
  if (!isPaperPage(pageId)) return READER_THEMES[themeId] ?? READER_THEMES.dark;
  const p = PAPER_TEXTURES[pageId];
  const base = READER_THEMES[p.baseTheme];
  return { ...base, bg: p.bg, panel: p.panelBg, line: p.lineColor };
}

// Lines are white on the dark page and black on light and sepia, kept soft so text stays easy to read.
export const RULED_LINE: Record<ReaderThemeId, string> = {
  dark: 'rgba(255,255,255,0.16)', light: 'rgba(0,0,0,0.13)', sepia: 'rgba(0,0,0,0.15)',
};

// Background highlights (the translucent fill works on every page colour).
export type HighlightName = 'yellow' | 'green' | 'pink' | 'blue' | 'orange';
export const HIGHLIGHT_BG: Record<HighlightName, string> = {
  yellow: 'rgba(255,212,59,0.42)', green: 'rgba(94,214,92,0.38)', pink: 'rgba(255,126,182,0.38)',
  blue: 'rgba(90,169,255,0.36)', orange: 'rgba(255,159,67,0.4)',
};

// Callout boxes: label, which text colour tints the box, and the icon.
export type CalloutKind = 'pearl' | 'warning' | 'note' | 'exam' | 'important' | 'trick';
export const CALLOUTS: Record<CalloutKind, { label: string; tone: ToneName; icon: string }> = {
  pearl: { label: 'Clinical pearl', tone: 'yellow', icon: 'bulb-outline' },
  warning: { label: 'Warning', tone: 'red', icon: 'warning-outline' },
  note: { label: 'Note', tone: 'blue', icon: 'information-circle-outline' },
  exam: { label: 'Exam tip', tone: 'purple', icon: 'school-outline' },
  important: { label: 'Important', tone: 'orange', icon: 'alert-circle-outline' },
  trick: { label: 'Memory trick', tone: 'mint', icon: 'sparkles-outline' },
};

// File attachments (PDF, Word, audio, video ...). The card shows what kind of file it is.
export const ATTACHMENT_KINDS: Record<string, { label: string; icon: string }> = {
  audio: { label: 'Audio', icon: 'musical-notes' }, video: { label: 'Video', icon: 'videocam' }, pdf: { label: 'PDF', icon: 'document-text' },
  word: { label: 'Document', icon: 'document' }, slides: { label: 'Slides', icon: 'easel' }, sheet: { label: 'Spreadsheet', icon: 'grid' },
  text: { label: 'Text', icon: 'reader' }, file: { label: 'File', icon: 'attach' },
};

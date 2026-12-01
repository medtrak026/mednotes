// theme/themes.ts
//
// All 14 PulseTrak themes.
// Pure data. No React, no platform calls.
//
// Free tier: Midnight and Charcoal. Every other theme is premium.
// The `premium` flag on each entry is the single source of truth for that;
// the themes screen and usePremiumEnforcer both read it, so adding a free
// theme later means flipping one boolean here and nothing else.

export interface Theme {
  label: string;
  preview: readonly [string, string];
  bg: string;
  card: string;
  cardLight: string;
  accent: string;
  accentLight: string;
  accentDim: string;
  text: string;
  muted: string;
  border: string;
  statusBg: string;
  navBg: string;
  premium: boolean;

  // ── Structural tokens (all optional) ──────────────────────────────────────
  // These let a theme change more than colour: whether cards are outlined,
  // whether the hero card glows, whether icons sit in tinted boxes, and what a
  // neutral pill looks like. Every existing theme omits them and keeps its
  // current appearance, because the defaults below reproduce today's look.

  /** Draw a 1px outline around cards. Default false: cards separate by fill. */
  cardBorder?: boolean;
  /** Give the hero card an accent coloured glow. Default false. */
  glow?: boolean;
  /** 'plain' draws the bare icon with no chrome, the way a system settings
   *  screen does. 'boxed' puts it back in a tinted rounded square. Default
   *  'plain': bare icons read cleaner on every palette, so a theme has to opt
   *  in to boxes rather than opt out. */
  iconChrome?: 'boxed' | 'plain';
  /** Background for neutral pills and badges. Defaults to `accent`. In a
   *  minimal theme this is SUNKEN (darker than the card) rather than bright. */
  pill?: string;
  /** Text colour on a pill. Defaults to white. */
  pillText?: string;
  /** Text and icon colour that sits ON an accent coloured fill. Defaults to
   *  white, which works while accent is a saturated hue. A minimal theme has a
   *  near white accent, so anything drawn on it must flip to dark instead. */
  onAccent?: string;
}

export const THEMES = {
  midnight: {
    label: 'Midnight',
    preview: ['#0B1F3A', '#0D9488'],
    bg: '#0B1F3A', card: '#162B4B', cardLight: '#1E3A5F',
    accent: '#0D9488', accentLight: '#14B8A6', accentDim: '#0D948820',
    text: '#F8FAFC', muted: '#94A3B8', border: '#1E3A5F',
    statusBg: '#0B1F3A', navBg: '#162B4B',
    premium: false,
    // Bare white icons in the settings rows, no tinted boxes. Cards separate by
    // fill alone, and the hero card no longer glows. The teal accent survives
    // only where it means something, such as the ring on the next dose.
  },
  charcoal: {
    // Minimal, warm near black. Colour is reserved for meaning only: green for
    // a taken dose, red for overdue, amber for the adherence ring. Nothing is
    // tinted for decoration, so the things that matter are the only things that
    // carry colour. `accent` is an off white, which is why borders and active
    // states read as clean light strokes rather than a brand hue.
    label: 'Charcoal',
    preview: ['#1F1E1D', '#EDEDEB'],
    bg: '#1F1E1D', card: '#2B2A28', cardLight: '#35342F',
    accent: '#EDEDEB', accentLight: '#FFFFFF', accentDim: '#EDEDEB1A',
    text: '#F5F4F0', muted: '#8C8B87', border: '#35342F',
    statusBg: '#1F1E1D', navBg: '#1F1E1D',
    premium: false,
    // Faded wash of the accent, matching the "3d left" chip, not a black block.
    pill: '#EDEDEB24',
    pillText: '#EDEDEB',
    onAccent: '#1F1E1D',
  },
  grey: {
    // Built from an Android keyboard: a dark slate body with the keys sitting
    // one clear step above it. Like Charcoal it carries no brand hue at all;
    // the accent is its own cool off white, so colour is left to the things
    // that mean something.
    label: 'Grey',
    preview: ['#26282B', '#E3E5E8'],
    bg: '#26282B', card: '#3C4045', cardLight: '#4C5157',
    accent: '#E3E5E8', accentLight: '#FFFFFF', accentDim: '#E3E5E81A',
    text: '#E8EAED', muted: '#9AA0A6', border: '#4C5157',
    statusBg: '#26282B', navBg: '#26282B',
    premium: true,
    // Faded wash of the accent, the way the "3d left" chip fades its own
    // colour, rather than a hard black block.
    pill: '#E3E5E824',
    pillText: '#E3E5E8',
    onAccent: '#26282B',
  },
  espresso: {
    // The brown from the old Beige accent, turned inside out: instead of one
    // clay chip on pale paper, the whole surface carries that hue, layered the
    // way Charcoal layers its greys. The accent is a warm cream, its own
    // version of white, so no second colour competes with the browns.
    label: 'Espresso',
    preview: ['#241C15', '#E8D5B7'],
    bg: '#241C15', card: '#33271D', cardLight: '#3E3122',
    accent: '#E8D5B7', accentLight: '#F5E9D6', accentDim: '#E8D5B71A',
    text: '#F2EAE0', muted: '#9A8974', border: '#3E3122',
    statusBg: '#241C15', navBg: '#241C15',
    premium: true,
    pill: '#E8D5B724',
    pillText: '#E8D5B7',
    onAccent: '#241C15',
  },
  obsidian: {
    label: 'Obsidian',
    preview: ['#0D0D0D', '#6366F1'],
    bg: '#0D0D0D', card: '#1A1A1A', cardLight: '#252525',
    accent: '#6366F1', accentLight: '#818CF8', accentDim: '#6366F120',
    text: '#F1F5F9', muted: '#71717A', border: '#2A2A2A',
    statusBg: '#0D0D0D', navBg: '#1A1A1A',
    premium: true,
  },
  aurora: {
    label: 'Aurora',
    preview: ['#0F172A', '#10B981'],
    bg: '#0F172A', card: '#1E293B', cardLight: '#273549',
    accent: '#10B981', accentLight: '#34D399', accentDim: '#10B98120',
    text: '#F8FAFC', muted: '#94A3B8', border: '#273549',
    statusBg: '#0F172A', navBg: '#1E293B',
    premium: true,
    // Accent is light, so anything drawn on an accent fill must go dark.
    onAccent: '#0F172A',
  },
  rose: {
    label: 'Rose Gold',
    preview: ['#1C0A12', '#F43F5E'],
    bg: '#1C0A12', card: '#2D1020', cardLight: '#3D1830',
    accent: '#F43F5E', accentLight: '#FB7185', accentDim: '#F43F5E20',
    text: '#FFF1F2', muted: '#9F8A8F', border: '#3D1830',
    statusBg: '#1C0A12', navBg: '#2D1020',
    premium: true,
  },
  violet: {
    label: 'Violet',
    preview: ['#120A2A', '#8B5CF6'],
    bg: '#120A2A', card: '#1E1040', cardLight: '#2A1858',
    accent: '#8B5CF6', accentLight: '#A78BFA', accentDim: '#8B5CF620',
    text: '#F5F3FF', muted: '#9588A8', border: '#2A1858',
    statusBg: '#120A2A', navBg: '#1E1040',
    premium: true,
  },
  slate: {
    label: 'Slate',
    preview: ['#1E2430', '#38BDF8'],
    bg: '#1E2430', card: '#28303E', cardLight: '#323D4E',
    accent: '#38BDF8', accentLight: '#7DD3FC', accentDim: '#38BDF820',
    text: '#F1F5F9', muted: '#7A8899', border: '#323D4E',
    statusBg: '#1E2430', navBg: '#28303E',
    premium: true,
    // Accent is light, so anything drawn on an accent fill must go dark.
    onAccent: '#0F172A',
  },
  coral: {
    label: 'Coral',
    preview: ['#1A0A08', '#F97316'],
    bg: '#1A0A08', card: '#2A1210', cardLight: '#3A1E1A',
    accent: '#F97316', accentLight: '#FB923C', accentDim: '#F9731620',
    text: '#FFF7ED', muted: '#A0786A', border: '#3A1E1A',
    statusBg: '#1A0A08', navBg: '#2A1210',
    premium: true,
  },
  sakura: {
    label: 'Sakura',
    preview: ['#1A0A1A', '#EC4899'],
    bg: '#1A0A1A', card: '#2A1025', cardLight: '#3A1835',
    accent: '#EC4899', accentLight: '#F472B6', accentDim: '#EC489920',
    text: '#FDF2F8', muted: '#C084A0', border: '#3A1835',
    statusBg: '#1A0A1A', navBg: '#2A1025',
    premium: true,
  },
  graphite: {
    label: 'Graphite',
    preview: ['#18181B', '#A3E635'],
    bg: '#18181B', card: '#27272A', cardLight: '#3F3F46',
    accent: '#A3E635', accentLight: '#BEF264', accentDim: '#A3E63520',
    text: '#FAFAFA', muted: '#71717A', border: '#3F3F46',
    statusBg: '#18181B', navBg: '#27272A',
    premium: true,
    // Accent is light, so anything drawn on an accent fill must go dark.
    onAccent: '#18181B',
  },
  dusk: {
    label: 'Dusk',
    preview: ['#1A1035', '#F472B6'],
    bg: '#1A1035', card: '#251545', cardLight: '#32205A',
    accent: '#F472B6', accentLight: '#F9A8D4', accentDim: '#F472B620',
    text: '#FDF2FF', muted: '#B07FCC', border: '#32205A',
    statusBg: '#1A1035', navBg: '#251545',
    premium: true,
    // Accent is light, so anything drawn on an accent fill must go dark.
    onAccent: '#1E1B2E',
  },
  ocean: {
    label: 'Ocean',
    preview: ['#03111F', '#06B6D4'],
    bg: '#03111F', card: '#062233', cardLight: '#0A3348',
    accent: '#06B6D4', accentLight: '#22D3EE', accentDim: '#06B6D420',
    text: '#ECFEFF', muted: '#6BA8B8', border: '#0A3348',
    statusBg: '#03111F', navBg: '#062233',
    premium: true,
    // Accent is light, so anything drawn on an accent fill must go dark.
    onAccent: '#0C1929',
  },
} as const satisfies Record<string, Theme>;

export type ThemeId = keyof typeof THEMES;
export const THEME_IDS = Object.keys(THEMES) as ThemeId[];
export const DEFAULT_THEME: ThemeId = 'midnight';

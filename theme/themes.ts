// theme/themes.ts
//
// The app themes. Pure data. No React, no platform calls.
// The `premium` flag on each entry is the single source of truth for what is free;
// the themes screen and usePremiumEnforcer both read it.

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
  /** Set by Dark Mode OLED: fill for cards and for buttons. A theme with cardFill ignores the card mode. */
  cardFill?: string;
  buttonFill?: string;
}

export const THEMES = {
  qt_midnight: {
    label: 'Joy',
    preview: ['#0B1120', '#14B8A6'],
    bg: '#0B1120', card: '#162032', cardLight: '#1E2B44',
    accent: '#14B8A6', accentLight: '#2DD4BF', accentDim: '#14B8A622',
    text: '#FFFFFF', muted: '#94A3B8', border: '#24324B',
    statusBg: '#0B1120', navBg: '#0F172A',
    premium: false,
    pill: '#134E4A', pillText: '#5EEAD4', onAccent: '#FFFFFF',
    cardBorder: false, glow: false, iconChrome: 'boxed',
  },
  qt_obsidian: {
    label: 'Obsidian Gold 1',
    preview: ['#11100D', '#F59E0B'],
    bg: '#11100D', card: '#1C1914', cardLight: '#29251D',
    accent: '#F59E0B', accentLight: '#FBBF24', accentDim: '#F59E0B22',
    text: '#FFFFFF', muted: '#A8A29E', border: '#332C1E',
    statusBg: '#11100D', navBg: '#16130F',
    premium: false,
    pill: '#3D2A0B', pillText: '#FCD34D', onAccent: '#FFFFFF',
    cardBorder: false, glow: false, iconChrome: 'boxed',
  },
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
  dark_oled: {
    label: 'Dark Mode OLED',
    preview: ['#000000', '#141414'],
    bg: '#000000', card: '#141414', cardLight: '#1E1E1E',
    accent: '#FFFFFF', accentLight: '#FFFFFF', accentDim: '#FFFFFF1A',
    text: '#FFFFFF', muted: '#9CA3AF', border: '#262626',
    statusBg: '#000000', navBg: '#0A0A0A',
    premium: false,
    pill: '#262626', pillText: '#FFFFFF', onAccent: '#FFFFFF',
    cardBorder: true,
    cardFill: '#141414', buttonFill: '#2E2E2E',
  },
  oled_pink: {
    label: 'OLED Pink',
    preview: ['#000000', '#DB2777'],
    bg: '#000000', card: '#0A0407', cardLight: '#160A10',
    accent: '#DB2777', accentLight: '#F472B6', accentDim: '#DB277724',
    text: '#FFFFFF', muted: '#D1A3B8', border: '#2A2A2A',
    statusBg: '#000000', navBg: '#050204',
    premium: false,
    pill: '#DB277730', pillText: '#F9A8D4', onAccent: '#FFFFFF',
    cardBorder: false,
  },
  oled_rose: {
    label: 'OLED Rose',
    preview: ['#000000', '#E11D48'],
    bg: '#000000', card: '#0A0405', cardLight: '#17090C',
    accent: '#E11D48', accentLight: '#FB7185', accentDim: '#E11D4824',
    text: '#FFFFFF', muted: '#D4A5AD', border: '#2A2A2A',
    statusBg: '#000000', navBg: '#050203',
    premium: false,
    pill: '#E11D4830', pillText: '#FDA4AF', onAccent: '#FFFFFF',
    cardBorder: false,
  },
  obsidian_gold: {
    label: 'Obsidian Gold 2',
    preview: ['#11100D', '#B48A1E'],
    bg: '#11100D', card: '#1C1914', cardLight: '#29251D',
    accent: '#D4AF37', accentLight: '#F59E0B', accentDim: '#D4AF3724',
    text: '#FFFFFF', muted: '#E5DCC5', border: '#2A2A2A',
    statusBg: '#11100D', navBg: '#16130F',
    premium: false,
    pill: '#FFFFFF24', pillText: '#FFFFFF', onAccent: '#FFFFFF',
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
    label: 'Rejoice',
    preview: ['#120A2A', '#8B5CF6'],
    bg: '#120A2A', card: '#1E1040', cardLight: '#2A1858',
    accent: '#8B5CF6', accentLight: '#A78BFA', accentDim: '#8B5CF620',
    text: '#F5F3FF', muted: '#9588A8', border: '#2A1858',
    statusBg: '#120A2A', navBg: '#1E1040',
    premium: true,
  },
  slate: {
    label: 'Safiya',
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
    label: 'Maddy',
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
    label: 'Giveon',
    preview: ['#03111F', '#06B6D4'],
    bg: '#03111F', card: '#062233', cardLight: '#0A3348',
    accent: '#06B6D4', accentLight: '#22D3EE', accentDim: '#06B6D420',
    text: '#ECFEFF', muted: '#6BA8B8', border: '#0A3348',
    statusBg: '#03111F', navBg: '#062233',
    premium: true,
    // Accent is light, so anything drawn on an accent fill must go dark.
    onAccent: '#0C1929',
  },
  indigo_night: {
    label: 'Indigo',
    preview: ['#0E0D24', '#3730A3'],
    bg: '#0E0D24', card: '#1B1940', cardLight: '#262357',
    accent: '#3730A3', accentLight: '#6366F1', accentDim: '#3730A330',
    text: '#FFFFFF', muted: '#A5A3C9', border: '#2A2760',
    statusBg: '#0E0D24', navBg: '#1B1940',
    premium: false,
    onAccent: '#FFFFFF', cardBorder: false, glow: false,
  },
  sapphire: {
    label: 'Sapphire',
    preview: ['#0A1226', '#1D4ED8'],
    bg: '#0A1226', card: '#132042', cardLight: '#1C2E5C',
    accent: '#1D4ED8', accentLight: '#60A5FA', accentDim: '#1D4ED830',
    text: '#FFFFFF', muted: '#9DB0D4', border: '#213562',
    statusBg: '#0A1226', navBg: '#132042',
    premium: false,
    onAccent: '#FFFFFF', cardBorder: false, glow: false,
  },
  deep_teal: {
    label: 'Deep Teal',
    preview: ['#061A19', '#0F766E'],
    bg: '#061A19', card: '#0D2C2A', cardLight: '#133D3A',
    accent: '#0F766E', accentLight: '#2DD4BF', accentDim: '#0F766E30',
    text: '#FFFFFF', muted: '#93B8B4', border: '#184743',
    statusBg: '#061A19', navBg: '#0D2C2A',
    premium: false,
    onAccent: '#FFFFFF', cardBorder: false, glow: false,
  },
  forest: {
    label: 'Forest',
    preview: ['#061A12', '#047857'],
    bg: '#061A12', card: '#0C2C1F', cardLight: '#123D2C',
    accent: '#047857', accentLight: '#34D399', accentDim: '#04785730',
    text: '#FFFFFF', muted: '#93B8A6', border: '#174834',
    statusBg: '#061A12', navBg: '#0C2C1F',
    premium: false,
    onAccent: '#FFFFFF', cardBorder: false, glow: false,
  },
  crimson: {
    label: 'Crimson',
    preview: ['#1C0808', '#B91C1C'],
    bg: '#1C0808', card: '#2E1010', cardLight: '#401818',
    accent: '#B91C1C', accentLight: '#F87171', accentDim: '#B91C1C30',
    text: '#FFFFFF', muted: '#C9A0A0', border: '#4A1C1C',
    statusBg: '#1C0808', navBg: '#2E1010',
    premium: false,
    onAccent: '#FFFFFF', cardBorder: false, glow: false,
  },
  plum: {
    label: 'Plum',
    preview: ['#15081F', '#7E22CE'],
    bg: '#15081F', card: '#251036', cardLight: '#33184A',
    accent: '#7E22CE', accentLight: '#C084FC', accentDim: '#7E22CE30',
    text: '#FFFFFF', muted: '#B7A0C9', border: '#3D1C58',
    statusBg: '#15081F', navBg: '#251036',
    premium: false,
    onAccent: '#FFFFFF', cardBorder: false, glow: false,
  },
  espresso: {
    label: 'Espresso',
    preview: ['#140D08', '#7A4E2D'],
    bg: '#140D08', card: '#241810', cardLight: '#322217',
    accent: '#7A4E2D', accentLight: '#D6A477', accentDim: '#7A4E2D30',
    text: '#FFFFFF', muted: '#BCA999', border: '#3B291C',
    statusBg: '#140D08', navBg: '#241810',
    premium: false,
    onAccent: '#FFFFFF', cardBorder: false, glow: false,
  },
} as const satisfies Record<string, Theme>;

export type ThemeId = keyof typeof THEMES;
export const THEME_IDS = Object.keys(THEMES) as ThemeId[];
export const DEFAULT_THEME: ThemeId = 'midnight';

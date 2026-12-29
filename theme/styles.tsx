// theme/styles.tsx
// ThemeProvider + useTheme hook + makeStyles factory.
// Mirrors S, T, F from the JSX prototype.

import React, { createContext, useContext, useMemo, useEffect } from 'react';
import { ViewStyle, TextStyle, Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import { THEMES, DEFAULT_THEME, type Theme, type ThemeId } from './themes';
import { fontFamilyById, DEFAULT_FONT_ID, FONTS } from './fonts';

/**
 * Rough brightness test for a hex colour, used only to pick light or dark
 * system nav buttons so they stay visible against the nav background.
 *
 * Uses the standard luminance weighting (green contributes most to perceived
 * brightness). The 0.6 cutoff is a visual judgement, not a standard: nav
 * backgrounds are near the extremes in every theme, so the exact threshold does
 * not matter much. Any parse failure falls back to treating the colour as dark,
 * which gives light buttons, the safer default for this app's dark themes.
 */
function isLightColor(hex: string): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const int = parseInt(m[1], 16);
  const r = (int >> 16) & 0xff;
  const g = (int >> 8) & 0xff;
  const b = int & 0xff;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6;
}
import { usePersistentSetting } from '@/hooks/usePersistentSetting';

export interface StyleSet {
  T: Theme;
  fontFamily: string;
  app: ViewStyle;
  section: ViewStyle;
  card: ViewStyle;
  cardLight: ViewStyle;
  cardGlow: ViewStyle;
  label: TextStyle;
  // input is used both on <TextInput> (where TextStyle matters) and on
  // <Pressable> styled to look like an input (where ViewStyle matters).
  // Typing it as the intersection lets both consumers compile cleanly.
  input: TextStyle & ViewStyle;
  btn: (color?: string) => ViewStyle;
  badge: (color: string) => ViewStyle;
}

export function makeStyles(theme: Theme, fontFamily: string): StyleSet {
  return {
    T: theme,
    fontFamily,
    app: { flex: 1, backgroundColor: theme.bg },
    section: { padding: 16, paddingBottom: 100 },
    card: {
      backgroundColor: theme.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      // Cards separate by fill alone across every theme. A theme has to opt in
      // to an outline rather than opt out of one.
      borderWidth: theme.cardBorder === true ? 1 : 0,
      borderColor: theme.border,
    },
    cardLight: {
      backgroundColor: theme.cardLight,
      borderRadius: 12,
      padding: 12,
    },
    cardGlow: {
      backgroundColor: theme.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      // Same as a plain card unless a theme explicitly asks for the accent ring
      // and shadow. No glow is the default.
      ...(theme.glow === true
        ? {
            borderWidth: 1,
            borderColor: theme.accent + '40',
            shadowColor: theme.accent,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.25,
            shadowRadius: 12,
            elevation: 6,
          }
        : { borderWidth: 0 }),
    },
    label: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.muted,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      marginBottom: 6,
      fontFamily,
    },
    input: {
      backgroundColor: theme.cardLight,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
      color: theme.text,
      fontSize: 15,
      borderWidth: 1,
      borderColor: theme.border,
      fontFamily,
    },
    btn: (color?: string) => ({
      backgroundColor: color || (theme.buttonFill ?? theme.accent),
      borderRadius: 12,
      paddingVertical: 14,
      paddingHorizontal: 20,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    }),
    badge: (color: string) => ({
      backgroundColor: color + '20',
      borderRadius: 6,
      paddingHorizontal: 6,
      paddingVertical: 2,
    }),
  };
}

interface ThemeContextValue {
  themeId: ThemeId;
  fontId: string;
  setThemeId: (id: ThemeId) => void;
  setFontId: (id: string) => void;
  S: StyleSet;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  children,
  initialThemeId = DEFAULT_THEME,
  initialFontId = DEFAULT_FONT_ID,
}: {
  children: React.ReactNode;
  // When the root layout has already read these from storage (and gates the
  // splash on them), it passes them in so our very first render uses the real
  // persisted values, no one-frame flash of the default theme/font.
  initialThemeId?: ThemeId;
  initialFontId?: string;
}) {
  const [themeId, setThemeId] = usePersistentSetting<ThemeId>('themeId', initialThemeId);
  const [fontId, setFontId]   = usePersistentSetting<string>('fontId', initialFontId);

  // If the saved theme id no longer exists (e.g. a theme was removed in an
  // update), treat it as the default everywhere and persist the correction.
  // Keeping the exposed themeId always valid means nothing ever indexes THEMES
  // with a dead id (which would crash screens like Settings that read
  // THEMES[themeId].label). Makes future add/remove of themes safe.
  const effectiveThemeId = THEMES[themeId] ? themeId : DEFAULT_THEME;
  useEffect(() => {
    if (!THEMES[themeId]) setThemeId(DEFAULT_THEME);
  }, [themeId, setThemeId]);

  // Same fail-safe for fonts: if the saved font id no longer exists (a font was
  // removed in an update, or a premium font the user picked is gone), fall back
  // to the default font everywhere and persist the correction, so the Settings
  // font row and every text style resolve to a real, loaded font rather than a
  // dead id. fontFamilyById already returns a safe family, but self-healing the
  // stored id keeps the picker's selection state correct too.
  const fontExists = FONTS.some((f) => f.id === fontId);
  const effectiveFontId = fontExists ? fontId : DEFAULT_FONT_ID;
  useEffect(() => {
    if (!fontExists) setFontId(DEFAULT_FONT_ID);
  }, [fontExists, setFontId]);

  // Android system navigation bar colour.
  //
  // This is the fix for the "meshing" artefact on three button nav phones.
  // MedTrak relied on androidNavigationBar.enforceContrast, a translucent scrim
  // that, over a dark nav, blended with the app surface and read as the two not
  // sitting cleanly apart. PulseTrak drops that setting (see app.json) and sets
  // the nav bar colour explicitly here to match the theme's nav background, so
  // there is no scrim and the boundary is crisp on both nav styles.
  //
  // Runs on every theme change so switching from a dark to a light theme moves
  // the nav bar with it. iOS has no equivalent and the calls are no ops there,
  // so the Platform guard keeps it Android only.
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const theme = THEMES[effectiveThemeId];
    const navBg = theme.navBg;
    // Choose icon/button colour by the nav background's brightness so the
    // system back and home buttons stay visible on both dark and light navs.
    const style = isLightColor(navBg) ? 'dark' : 'light';
    NavigationBar.setBackgroundColorAsync(navBg).catch(() => {});
    NavigationBar.setButtonStyleAsync(style).catch(() => {});
  }, [effectiveThemeId]);

  const value = useMemo<ThemeContextValue>(() => {
    const theme = THEMES[effectiveThemeId];
    const family = fontFamilyById(effectiveFontId);
    return {
      themeId: effectiveThemeId,
      fontId: effectiveFontId,
      setThemeId,
      setFontId,
      S: makeStyles(theme, family),
    };
  }, [effectiveThemeId, effectiveFontId, setThemeId, setFontId]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

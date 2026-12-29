// hooks/usePremiumEnforcer.ts
//
// When a user's premium status flips from premium to non-premium (e.g. their
// subscription expired or was cancelled), automatically revert any premium-
// only personalisation back to the free defaults. This prevents a user from
// keeping access to paid themes/fonts after their subscription ends.
//
// Notes are gated by the server, so this enforcer only handles what is stored on the
// phone: the app themeId and fontId.
//
// IMPORTANT: This hook is the client-side enforcement. The backend's
// authoritative premium status is what flips isPremium here, so a user
// can't fool this by manually editing AsyncStorage; the moment the backend
// says they're not premium, this hook reverts them.

import { useEffect } from 'react';
import { usePremium } from './usePremium';
import { useTheme } from '@/theme/styles';
import { DEFAULT_THEME, THEMES } from '@/theme/themes';
import { DEFAULT_FONT_ID, FONTS } from '@/theme/fonts';

// DERIVED, NOT HARDCODED.
//
// These sets used to be written out by hand, and they drifted: the list said
// only 'midnight' was free while themes.ts had marked BOTH Midnight and
// Charcoal as premium: false. The result was that a free user picking Charcoal
// (a free theme) was dragged back to Midnight instantly, and again on every
// cold start, which looked exactly like a broken persistence bug.
//
// The `premium` flag on each theme/font entry is the single source of truth, so
// read it here rather than restating it. Adding or freeing a theme now needs no
// change in this file.
const FREE_THEME_IDS: ReadonlySet<string> = new Set(
  Object.entries(THEMES)
    .filter(([, t]) => !(t as { premium?: boolean }).premium)
    .map(([id]) => id),
);
const FREE_FONT_IDS: ReadonlySet<string> = new Set(
  FONTS.filter((f) => !f.premium).map((f) => f.id),
);

export function usePremiumEnforcer() {
  const { isPremium, loading } = usePremium();
  const { themeId, fontId, setThemeId, setFontId } = useTheme();

  useEffect(() => {
    // Wait until premium status is loaded; otherwise we'd revert preferences
    // briefly on every cold start while the cache is still loading.
    if (loading) return;
    // Premium users keep whatever they chose.
    if (isPremium) return;

    // Free user: ensure they're on free-tier defaults. The setters are no-ops
    // when called with the current value, so this is cheap and safe to run on
    // every cold start. No extra ref-tracking needed.
    if (!FREE_THEME_IDS.has(themeId)) setThemeId(DEFAULT_THEME);
    if (!FREE_FONT_IDS.has(fontId))   setFontId(DEFAULT_FONT_ID);
  }, [isPremium, loading, themeId, fontId, setThemeId, setFontId]);
}

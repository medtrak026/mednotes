// Root layout: loads fonts + saved theme/font, then shows the app. Same boot pattern as PulseTrak
// (splash stays up until ready, theme-aware backgrounds, Android nav bar tinted per theme).
import 'react-native-gesture-handler';
import { Platform } from 'react-native';
import { useCallback, useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';

import { ThemeProvider, useTheme } from '@/theme/styles';
import { THEMES, DEFAULT_THEME, type ThemeId } from '@/theme/themes';
import { DEFAULT_FONT_ID, FONTS } from '@/theme/fonts';
import { usePersistentSetting } from '@/hooks/usePersistentSetting';
import { usePremiumEnforcer } from '@/hooks/usePremiumEnforcer';
import { warmUpApi } from '@/services/api';
import { refreshManifest } from '@/lib/manifest';
import { READER_FONTS } from '@/lib/reader';
import { useCardPrefs } from '@/lib/cardPrefs';
import { useThemeMode } from '@/hooks/useThemeMode';
import { CompanionLayer } from '@/components/companion/CompanionLayer';
import { setupChannels, attachNotificationActionHandler } from '@/services/notifications';
import { removeOldReminder, requestFirstRunPermissions } from '@/lib/firstRunPermissions';

SplashScreen.preventAutoHideAsync().catch(() => {});
const NEUTRAL_BG = '#000000';

function isLightColour(hex: string): boolean {
  const h = hex.replace('#', '');
  if (h.length < 6) return false;
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

function AppShell() {
  const { S } = useTheme();
  const router = useRouter();
  usePremiumEnforcer();
  useEffect(() => {
    void setupChannels();
    const sub = attachNotificationActionHandler(({ title, message }) => {
      router.push({ pathname: '/sub/alarm', params: { title: title ?? 'MedNotes Alarm', message: message ?? '' } });
    });
    void removeOldReminder().then(requestFirstRunPermissions);
    return () => { sub.remove(); };
  }, [router]);
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    let cancelled = false;
    (async () => {
      try {
        const NavigationBar = await import('expo-navigation-bar');
        if (cancelled) return;
        await NavigationBar.setBackgroundColorAsync(S.T.navBg);
        await NavigationBar.setButtonStyleAsync(isLightColour(S.T.navBg) ? 'dark' : 'light');
      } catch { /* cosmetic only */ }
    })();
    return () => { cancelled = true; };
  }, [S.T.navBg]);

  return (
    <>
      <StatusBar style={isLightColour(S.T.bg) ? 'dark' : 'light'} />
      <CompanionLayer>
        <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: S.T.bg } }} />
      </CompanionLayer>
    </>
  );
}

export default function RootLayout() {
  // Wake the server in the background so the first sign-in tap is not slow.
  useEffect(() => { warmUpApi(); void refreshManifest(); }, []);
  const fontAssets = FONTS.reduce<Record<string, number>>((acc, f) => { Object.assign(acc, f.fontFiles); return acc; }, {});
  READER_FONTS.forEach((f) => Object.assign(fontAssets, f.files));
  const [fontsLoaded, fontsError] = useFonts(fontAssets);
  const [themeId, , themeLoaded] = usePersistentSetting<ThemeId>('themeId', DEFAULT_THEME);
  const [fontId, , fontLoaded] = usePersistentSetting<string>('fontId', DEFAULT_FONT_ID);

  // Saved card colours, style and sort are read before the splash goes, so nothing flashes on screen.
  const { loaded: cardsLoaded } = useCardPrefs();

  const { loaded: modeLoaded } = useThemeMode();

  const ready = (fontsLoaded || fontsError) && themeLoaded && fontLoaded && cardsLoaded && modeLoaded;
  const onLayoutRootView = useCallback(() => { if (ready) SplashScreen.hideAsync().catch(() => {}); }, [ready]);
  if (!ready) return null;

  const rootBg = THEMES[themeId]?.bg ?? NEUTRAL_BG;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: rootBg }} onLayout={onLayoutRootView}>
      <SafeAreaProvider style={{ backgroundColor: rootBg }}>
        <ThemeProvider initialThemeId={themeId} initialFontId={fontId}>
          <AppShell />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

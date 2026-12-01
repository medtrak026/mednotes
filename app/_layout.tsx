// Root layout: loads fonts + saved theme/font, then shows the app. Same boot pattern as PulseTrak
// (splash stays up until ready, theme-aware backgrounds, Android nav bar tinted per theme).
import 'react-native-gesture-handler';
import { Platform } from 'react-native';
import { useCallback, useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';

import { ThemeProvider, useTheme } from '@/theme/styles';
import { THEMES, DEFAULT_THEME, type ThemeId } from '@/theme/themes';
import { DEFAULT_FONT_ID, FONTS } from '@/theme/fonts';
import { usePersistentSetting } from '@/hooks/usePersistentSetting';
import { READER_FONTS } from '@/lib/reader';
import { useReaderPrefs } from '@/hooks/useReaderPrefs';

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
      <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: S.T.bg } }} />
    </>
  );
}

export default function RootLayout() {
  const fontAssets = FONTS.reduce<Record<string, number>>((acc, f) => { Object.assign(acc, f.fontFiles); return acc; }, {});
  READER_FONTS.forEach((f) => Object.assign(fontAssets, f.files));
  const [fontsLoaded, fontsError] = useFonts(fontAssets);
  const [themeId, , themeLoaded] = usePersistentSetting<ThemeId>('themeId', DEFAULT_THEME);
  const [fontId, , fontLoaded] = usePersistentSetting<string>('fontId', DEFAULT_FONT_ID);

  // Reader prefs are read here, while the splash is still showing, so the reader opens with them ready.
  const { loaded: readerPrefsLoaded } = useReaderPrefs();

  const ready = (fontsLoaded || fontsError) && themeLoaded && fontLoaded && readerPrefsLoaded;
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

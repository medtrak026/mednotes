// Bottom tabs: Home | My Plan | Analytics | Settings. Same bar styling and edge-to-edge inset
// handling as PulseTrak.
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/styles';
import { HomeIcon, ChartIcon, SettingsIcon } from '@/components/AppIcons';

const TAB_CONTENT_HEIGHT = 56;
const MIN_BOTTOM_PADDING = 12;
const INSET_IS_REAL_THRESHOLD = 8;
const TAB_PADDING_TOP = 6;
const TAB_BOTTOM_BREATHING_ROOM = 10;
const MAX_BOTTOM_INSET = 28; // some phones report a very tall inset; cap it so the bar stays compact

export default function TabsLayout() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const insets = useSafeAreaInsets();
  // Phones with a real bottom inset (gesture bar) use it, capped. Others get a fixed comfortable padding.
  const hasRealInset = insets.bottom > INSET_IS_REAL_THRESHOLD;
  const bottomPadding = hasRealInset ? Math.min(insets.bottom, MAX_BOTTOM_INSET) : MIN_BOTTOM_PADDING + TAB_BOTTOM_BREATHING_ROOM;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: T.navBg,
          borderTopColor: T.border,
          borderTopWidth: 1,
          height: TAB_CONTENT_HEIGHT + bottomPadding,
          paddingTop: TAB_PADDING_TOP,
          paddingBottom: bottomPadding,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4, fontFamily, marginTop: 4 },
        tabBarItemStyle: { paddingTop: 2 },
        tabBarActiveTintColor: T.accent,
        tabBarInactiveTintColor: T.muted,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home',
        tabBarIcon: ({ color, focused }) => <HomeIcon size={24} color={color} active={focused} /> }} />
      <Tabs.Screen name="plan" options={{ title: 'My Plan',
        tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={24} color={color} /> }} />
      <Tabs.Screen name="analytics" options={{ title: 'Analytics',
        tabBarIcon: ({ color, focused }) => <ChartIcon size={24} color={color} active={focused} /> }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings',
        tabBarIcon: ({ color, focused }) => <SettingsIcon size={24} color={color} active={focused} /> }} />
    </Tabs>
  );
}

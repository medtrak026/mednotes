// Bottom tabs: Home | My Plan | Analytics | Tools | Settings. Notify's Ionicons (filled when active) and bar styling.
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/styles';

const TAB_CONTENT_HEIGHT = 58;
const MIN_BOTTOM_PADDING = 10;
const INSET_IS_REAL_THRESHOLD = 8;
const TAB_PADDING_TOP = 6;
const TAB_BOTTOM_BREATHING_ROOM = 8;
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
        animation: 'fade',
        sceneStyle: { backgroundColor: T.bg },
        tabBarHideOnKeyboard: true,   // keeps the bar from riding up over search results
        tabBarStyle: {
          backgroundColor: T.navBg,
          borderTopWidth: 0,
          elevation: 8,
          height: TAB_CONTENT_HEIGHT + bottomPadding,
          paddingTop: TAB_PADDING_TOP,
          paddingBottom: bottomPadding,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', fontFamily, marginTop: 2 },
        tabBarActiveTintColor: T.accent,
        tabBarInactiveTintColor: T.muted,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home',
        tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'home' : 'home-outline'} size={23} color={color} /> }} />
      <Tabs.Screen name="plan" options={{ title: 'My Plan',
        tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={23} color={color} /> }} />
      <Tabs.Screen name="analytics" options={{ title: 'Analytics',
        tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'stats-chart' : 'stats-chart-outline'} size={23} color={color} /> }} />
      <Tabs.Screen name="tools" options={{ title: 'Tools',
        tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'grid' : 'grid-outline'} size={23} color={color} /> }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings',
        tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'settings' : 'settings-outline'} size={23} color={color} /> }} />
    </Tabs>
  );
}

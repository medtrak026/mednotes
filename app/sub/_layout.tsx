// Stack layout for the sub screens.
//
// The scene background is theme-aware (T.bg), not a hardcoded colour. During the
// slide transition the incoming scene shows this for the frames before the
// screen's own content paints; setting it to the current theme's bg means that
// moment is always the destination's real colour, so there is no navy (or any)
// flash on non-default themes or on any navigation tap.

import { Stack } from 'expo-router';

import { useTheme } from '@/theme/styles';

export default function StackLayout() {
  const { S } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: S.T.bg },
        animation: 'slide_from_right',
      }}
    />
  );
}

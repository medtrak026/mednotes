import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/styles';

// A selectable row (radio style) used by the reader-settings pages.
export function OptionRow({ active, onPress, children }: { active: boolean; onPress: () => void; children: React.ReactNode }) {
  const { S } = useTheme();
  const { T } = S;
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected: active }}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, marginBottom: 12 })}>
      <View style={{ backgroundColor: T.card, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center',
        borderWidth: active ? 2 : 1, borderColor: active ? T.accent : T.border }}>
        <View style={{ flex: 1 }}>{children}</View>
        {active ? <Ionicons name="checkmark-circle" size={22} color={T.accent} /> : null}
      </View>
    </Pressable>
  );
}

import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/styles';
import { getNoteState, STATE_ICON } from '@/lib/noteAccess';

// One topic in a list (the PulseTrak "Log ..." row look): diamond icon, bold title, state icon.
export function TopicRow({ noteId, title, onPress }: { noteId: string; title: string; onPress: () => void }) {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const state = getNoteState(noteId);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, marginBottom: 12 })}>
      <View style={{ backgroundColor: T.card, borderRadius: 20, paddingVertical: 22, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center' }}>
        <Ionicons name="diamond-outline" size={26} color={T.text} />
        <Text style={{ flex: 1, marginLeft: 16, fontSize: 17, fontWeight: '800', color: T.text, fontFamily }} numberOfLines={2}>{title}</Text>
        <Ionicons name={STATE_ICON[state] as any} size={state === 'downloaded' ? 20 : 22} color={T.muted} />
      </View>
    </Pressable>
  );
}

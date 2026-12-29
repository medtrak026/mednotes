import { ActivityIndicator, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Ink, Surface, useLook } from '@/components/Surface';
import { STATE_ICON, type NoteState } from '@/lib/noteAccess';

// One note card, following the app theme and card mode: JSON icon, bold title, state icon at the right.
export function TopicRow({ title, subtitle, state, busy, onPress }: {
  title: string; subtitle?: string; state: NoteState; busy?: boolean; onPress: () => void;
}) {
  const { fg } = useLook('card');
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={subtitle ? `${title}, in ${subtitle}` : title} accessibilityHint={state}
      style={({ pressed }) => ({ opacity: pressed ? 0.88 : 1, marginBottom: 10 })}>
      <Surface style={{ minHeight: 84, paddingVertical: 14, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center' }}>
        <Ionicons name="code-slash-outline" size={26} color={fg} style={{ marginRight: 14 }} />
        <View style={{ flex: 1 }}>
          <Ink style={{ fontSize: 17, fontWeight: '800' }} numberOfLines={2}>{title}</Ink>
          {subtitle ? <Ink muted numberOfLines={1} style={{ fontSize: 11, marginTop: 5 }}>{subtitle}</Ink> : null}
        </View>
        <View style={{ marginLeft: 12 }}>
          {busy
            ? <ActivityIndicator size="small" color={fg} />
            : <Ionicons name={STATE_ICON[state] as any} accessibilityLabel={`${state} icon`} size={state === 'locked' || state === 'download' || state === 'update' ? 22 : 20} color={fg} style={{ opacity: state === 'soon' ? 0.4 : 0.9 }} />}
        </View>
      </Surface>
    </Pressable>
  );
}

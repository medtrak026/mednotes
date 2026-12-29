// The note's outline (Heading 1 with its Heading 2s), sliding in from the right, in the reader's theme.
import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ReaderTheme } from '@/lib/reader';
import type { OutlineItem } from '@/lib/outline';

type Props = {
  visible: boolean; onClose: () => void; theme: ReaderTheme;
  items: OutlineItem[]; onSelect: (item: OutlineItem) => void;
  bookmarked: boolean; onToggleBookmark: () => void;
};

export function OutlineDrawer({ visible, onClose, theme: t, items, onSelect, bookmarked, onToggleBookmark }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const panelW = Math.min(340, Math.round(width * 0.84));
  const x = useRef(new Animated.Value(panelW)).current;
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      x.setValue(panelW);
      Animated.timing(x, { toValue: 0, duration: 220, useNativeDriver: true }).start();
    } else if (mounted) {
      Animated.timing(x, { toValue: panelW, duration: 180, useNativeDriver: true }).start(({ finished }) => { if (finished) setMounted(false); });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={{ flex: 1 }}>
        <Pressable onPress={onClose} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#00000080' }} accessibilityLabel="Close outline" />
        <Animated.View style={{
          position: 'absolute', top: 0, bottom: 0, right: 0, width: panelW, backgroundColor: t.bg,
          borderLeftWidth: 1, borderLeftColor: t.line, transform: [{ translateX: x }],
          paddingTop: insets.top + 8, paddingBottom: Math.min(insets.bottom, 28) + 8,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line }}>
            <Text style={{ flex: 1, color: t.text, fontSize: 20, fontWeight: '800' }}>Outline</Text>
            <Pressable onPress={onToggleBookmark} hitSlop={10} accessibilityRole="button"
              accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark this note'} accessibilityState={{ selected: bookmarked }}>
              <Ionicons name={bookmarked ? 'bookmark' : 'bookmark-outline'} size={26} color={bookmarked ? t.tones.yellow : t.text} />
            </Pressable>
          </View>

          {items.length ? (
            <ScrollView contentContainerStyle={{ paddingVertical: 8 }} showsVerticalScrollIndicator={false}>
              {items.map((it, i) => (
                <Pressable key={i} onPress={() => onSelect(it)} accessibilityRole="button"
                  style={({ pressed }) => ({ paddingVertical: 12, paddingRight: 18, paddingLeft: it.level === 1 ? 18 : 36, opacity: pressed ? 0.6 : 1 })}>
                  <Text style={{ color: it.level === 1 ? t.head : t.text, fontSize: it.level === 1 ? 16 : 15, fontWeight: it.level === 1 ? '700' : '400', lineHeight: 22 }}>
                    {it.text}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : (
            <Text style={{ color: t.muted, fontSize: 14, padding: 18 }}>This note has no headings.</Text>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

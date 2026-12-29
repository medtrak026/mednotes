// The Sort, Card style and Card colour dialogs, plus the small header button that opens them.
import { useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/styles';
import { ThemeButton } from '@/components/Surface';
import { CARD_DESIGNS } from '@/components/CardDesignBg';
import { CATEGORIES } from '@/lib/catalog';
import { GLOW_COLORS, SOLID_COLORS, parseColor } from '@/lib/palette';
import {
  DEFAULT_SORT, colorFor, setCardStyle, setColorMode, setCustomColor, setSameColor, setSort, shuffleColors, useCardPrefs,
  type CardStyle, type ColorMode, type SortMode,
} from '@/lib/cardPrefs';

export function HeaderButton({ label, hint, onPress }: { label: string; hint: string; onPress: () => void }) {
  return (
    <ThemeButton label={label} hint={hint} onPress={onPress} radius={10}
      style={{ paddingHorizontal: 11, paddingVertical: 7 }} textStyle={{ fontSize: 12 }} />
  );
}

export function Dialog({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'center', padding: 22 }}>
        {/* The backdrop sits behind the box, so scrolling inside the box is never intercepted. */}
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.6)' }]} onPress={onClose} accessibilityLabel="Close" />
        <View style={{ backgroundColor: T.card, borderRadius: 20, padding: 18, maxHeight: '85%' }}>
          <Text style={{ fontSize: 18, fontWeight: '800', color: T.text, marginBottom: 12, fontFamily }}>{title}</Text>
          {children}
        </View>
      </View>
    </Modal>
  );
}

export function Choice({ label, icon, active, onPress }: { label: string; icon?: keyof typeof Ionicons.glyphMap; active: boolean; onPress: () => void }) {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: active }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 12, borderRadius: 12, backgroundColor: active ? T.accentDim : 'transparent' }}>
      {icon ? <Ionicons name={icon} size={18} color={active ? T.accent : T.muted} /> : null}
      <Text style={{ flex: 1, fontSize: 15, fontWeight: active ? '800' : '600', color: active ? T.accent : T.text, fontFamily }}>{label}</Text>
      {active ? <Ionicons name="checkmark" size={18} color={T.accent} /> : null}
    </Pressable>
  );
}

const SORT_OPTIONS: { id: SortMode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'default', label: 'Default order', icon: 'list-outline' },
  { id: 'az', label: 'A to Z', icon: 'text-outline' },
  { id: 'za', label: 'Z to A', icon: 'text-outline' },
  { id: 'largest', label: 'Largest to smallest', icon: 'arrow-down-outline' },
  { id: 'smallest', label: 'Smallest to largest', icon: 'arrow-up-outline' },
  { id: 'random', label: 'Random', icon: 'shuffle-outline' },
];

export function SortDialog({ pageId, visible, onClose }: { pageId: string; visible: boolean; onClose: () => void }) {
  const mode = (useCardPrefs().sorts[pageId] ?? DEFAULT_SORT).mode;
  return (
    <Dialog visible={visible} title="Sort" onClose={onClose}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {SORT_OPTIONS.map((o) => (
          <Choice key={o.id} label={o.label} icon={o.icon} active={mode === o.id} onPress={() => { setSort(pageId, o.id); onClose(); }} />
        ))}
      </ScrollView>
    </Dialog>
  );
}

const STYLES: { id: CardStyle; label: string }[] = [
  { id: 'solid', label: 'Solid colour' },
  { id: 'glow-left', label: 'Glow left' },
  { id: 'glow-right', label: 'Glow right' },
  ...CARD_DESIGNS,
];

export function CardStyleDialog({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { cardStyle } = useCardPrefs();
  return (
    <Dialog visible={visible} title="Card style" onClose={onClose}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {STYLES.map((o) => (
          <Choice key={o.id} label={o.label} active={cardStyle === o.id} onPress={() => { setCardStyle(o.id); onClose(); }} />
        ))}
      </ScrollView>
    </Dialog>
  );
}

function Swatch({ value, label, size = 32, active, onPress }: { value: string; label: string; size?: number; active?: boolean; onPress: () => void }) {
  const { S } = useTheme();
  const { T } = S;
  const { hex, glow, isTheme } = parseColor(value, T.cardFill ?? T.accent);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!active }} hitSlop={4}
      style={[
        { width: size, height: size, borderRadius: size / 2, backgroundColor: hex, alignItems: 'center', justifyContent: 'center', borderWidth: active ? 3 : glow ? 1.5 : 1, borderColor: active ? T.text : glow ? 'rgba(255,255,255,0.55)' : T.border },
        glow && { shadowColor: hex, shadowOpacity: 0.75, shadowRadius: 8, shadowOffset: { width: 0, height: 0 }, elevation: 6 },
      ]}>
      {isTheme ? <Ionicons name={glow ? 'sparkles-outline' : 'color-wand-outline'} size={15} color={T.onAccent ?? '#FFFFFF'} /> : null}
    </Pressable>
  );
}

function Palette({ value, onPick }: { value: string; onPick: (v: string) => void }) {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const group = (heading: string, list: { label: string; value: string }[]) => (
    <>
      <Text style={{ fontSize: 11, fontWeight: '700', color: T.muted, marginTop: 8, marginBottom: 10, letterSpacing: 0.6, fontFamily }}>{heading}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 2, paddingBottom: 8 }}>
        {list.map((c) => <Swatch key={c.value} value={c.value} label={c.label} active={value === c.value} onPress={() => onPick(c.value)} />)}
      </View>
    </>
  );
  return <>{group('SOLID COLORS', SOLID_COLORS)}{group('SOLID GLOW', GLOW_COLORS)}</>;
}

const MODES: { id: ColorMode; label: string }[] = [
  { id: 'random', label: 'Random' },
  { id: 'same', label: 'Same' },
  { id: 'custom', label: 'My choice' },
];

export function ColorDialog({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const prefs = useCardPrefs();
  const [editing, setEditing] = useState<string | null>(null);   // Home tile whose palette is open
  const editingCard = CATEGORIES.find((c) => c.id === editing);
  const hint = (text: string) => <Text style={{ color: T.muted, fontSize: 13, lineHeight: 19, marginBottom: 8, fontFamily }}>{text}</Text>;
  const close = () => { setEditing(null); onClose(); };

  return (
    <Dialog visible={visible} title="Card colours" onClose={close}>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
        {MODES.map((m) => {
          const active = prefs.colorMode === m.id;
          return active ? (
            <ThemeButton key={m.id} label={m.label} onPress={() => setColorMode(m.id)} style={{ flex: 1, paddingVertical: 10, paddingHorizontal: 4 }} textStyle={{ fontSize: 13 }} />
          ) : (
            <Pressable key={m.id} onPress={() => setColorMode(m.id)} accessibilityRole="button"
              style={{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: T.bg }}>
              <Text numberOfLines={1} style={{ color: T.text, fontSize: 13, fontWeight: '800', fontFamily }}>{m.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={{ flexShrink: 1 }}>
        {prefs.colorMode === 'random' ? (
          <>
            {hint('Each Home card gets a random colour. It stays until you shuffle again.')}
            <Pressable onPress={shuffleColors} accessibilityRole="button"
              style={{ flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, backgroundColor: T.accentDim }}>
              <Ionicons name="shuffle-outline" size={18} color={T.accent} />
              <Text style={{ color: T.accent, fontWeight: '800', fontFamily }}>Shuffle again</Text>
            </Pressable>
          </>
        ) : prefs.colorMode === 'same' ? (
          <>
            {hint('Pick one colour for every card.')}
            <Palette value={prefs.sameColor} onPick={setSameColor} />
          </>
        ) : (
          <>
            {hint('Tap a circle to choose that card’s colour.')}
            {CATEGORIES.map((c) => (
              <Pressable key={c.id} onPress={() => setEditing(c.id)} accessibilityRole="button" accessibilityLabel={`Colour for ${c.title}`}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 }}>
                <Text style={{ flex: 1, color: T.text, fontSize: 15, fontWeight: '600', fontFamily }}>{c.title}</Text>
                <Swatch value={colorFor(prefs, c.id)} label={`Colour for ${c.title}`} onPress={() => setEditing(c.id)} />
              </Pressable>
            ))}
          </>
        )}
      </ScrollView>

      <ThemeButton label="Done" onPress={close} style={{ marginTop: 12, paddingVertical: 11 }} />

      {/* The palette for one card, on top of this dialog. */}
      <Dialog visible={visible && !!editingCard} title={editingCard?.title ?? ''} onClose={() => setEditing(null)}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {editingCard ? (
            <Palette value={colorFor(prefs, editingCard.id)} onPick={(v) => { setCustomColor(editingCard.id, v); setEditing(null); }} />
          ) : null}
        </ScrollView>
      </Dialog>
    </Dialog>
  );
}

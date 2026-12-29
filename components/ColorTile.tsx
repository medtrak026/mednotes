// A folder tile: solid colour (as on Notify's Work page), standalone icon, title.
// The card style (Home > Cards) and the colour (Home > Colour) are both applied here.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/theme/styles';
import { CardDesignBg, isCardDesign } from '@/components/CardDesignBg';
import { darken, isLightHex, parseColor } from '@/lib/palette';
import type { CardStyle } from '@/lib/cardPrefs';

type Props = {
  id: string; title: string; subtitle?: string; icon: string; mci?: boolean;
  color: string; cardStyle: CardStyle; minHeight?: number; onPress: () => void;
};

export function ColorTile({ id, title, subtitle, icon, mci, color, cardStyle, minHeight = 126, onPress }: Props) {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const { hex, glow, isTheme } = parseColor(color, T.cardFill ?? T.accent)   // OLED's accent is white, too bright for a card;
  const fade = cardStyle === 'glow-left' || cardStyle === 'glow-right';
  // Fading styles put white text partly on the dark card, so a pale theme accent is deepened first.
  const base = fade && isLightHex(hex) ? darken(hex, 0.45) : hex;
  const fg = !fade && isTheme ? (T.onAccent ?? '#FFFFFF') : '#FFFFFF';
  const Icon: any = mci ? MaterialCommunityIcons : Ionicons;
  const gradId = `fade-${id}-${cardStyle}`;

  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={subtitle ? `${title}, in ${subtitle}` : title}
      style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.85 : 1 })}>
      <View
        style={[
          { flex: 1, borderRadius: 18, padding: 14, minHeight, backgroundColor: fade ? T.card : base },
          fade && { borderWidth: 1, borderColor: `${base}88`, shadowColor: base, shadowOpacity: 0.45, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
          isTheme && !!T.cardFill && { borderWidth: 1, borderColor: T.border },
          glow && { borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.38)', shadowColor: base, shadowOpacity: 0.6, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 8 },
        ]}
      >
        {isCardDesign(cardStyle) ? <CardDesignBg design={cardStyle} color={base} radius={18} uid={id} /> : null}
        {fade ? (
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 18, overflow: 'hidden' }]}>
            <Svg width="100%" height="100%">
              <Defs>
                <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0" stopColor={cardStyle === 'glow-left' ? T.card : base} stopOpacity={1} />
                  <Stop offset="1" stopColor={cardStyle === 'glow-left' ? base : T.card} stopOpacity={1} />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${gradId})`} />
            </Svg>
          </View>
        ) : null}
        {/* Stacked above the glow or design, so it can never cover the icon or title. */}
        <View collapsable={false} style={{ flex: 1, zIndex: 1, justifyContent: 'space-between' }}>
        <Icon name={icon} size={28} color={fg} />
        <View style={{ marginTop: 14 }}>
          <Text numberOfLines={4} style={{ color: fg, fontSize: 15, fontWeight: '800', fontFamily }}>{title}</Text>
          {subtitle ? <Text numberOfLines={2} style={{ color: fg, opacity: 0.82, fontSize: 11, marginTop: 3, fontFamily }}>{subtitle}</Text> : null}
        </View>
        </View>
      </View>
    </Pressable>
  );
}

// Lays tiles out two per row, equal heights per row.
export function TileGrid<T>({ items, render }: { items: T[]; render: (item: T) => React.ReactNode }) {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2));
  return (
    <View>
      {rows.map((row, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
          {row.map((it, j) => <View key={j} style={{ flex: 1, flexDirection: 'row' }}>{render(it)}</View>)}
          {row.length === 1 ? <View style={{ flex: 1 }} /> : null}
        </View>
      ))}
    </View>
  );
}

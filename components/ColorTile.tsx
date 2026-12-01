import { View, Text, Pressable } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '@/theme/styles';

type Props = {
  title: string; subtitle?: string; icon: string; mci?: boolean;
  bg: string; fg: string; sub: string; onPress: () => void;
};

export function ColorTile({ title, subtitle, icon, mci, bg, fg, sub, onPress }: Props) {
  const { S } = useTheme();
  const { fontFamily } = S;
  const Icon: any = mci ? MaterialCommunityIcons : Ionicons;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title}
      style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.85 : 1 })}>
      <View style={{ flex: 1, backgroundColor: bg, borderRadius: 16, padding: 16, minHeight: 130 }}>
        <Icon name={icon} size={28} color={fg} />
        <Text numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7} style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 14, fontFamily }}>{title}</Text>
        {subtitle ? <Text style={{ color: sub, fontSize: 14, marginTop: 6, lineHeight: 20, fontFamily }}>{subtitle}</Text> : null}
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

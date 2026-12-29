// Every theme-coloured card and button is drawn here, so the card mode (and Dark Mode OLED) apply in one place.
import { Children, cloneElement, createContext, isValidElement, useContext, useId, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/theme/styles';
import { useThemeMode } from '@/hooks/useThemeMode';
import { darken, isLightHex } from '@/lib/palette';

export type Look = {
  fg: string; subFg: string;
  chip: string;                    // small fills and tracks sitting on the card
  colored: boolean;                // the card itself carries the theme colour
  box: ViewStyle;
  fade: 'left' | 'right' | null;
  tint: string;                    // gradient colour
};

// kind: 'tile' is a settings row (the only thing Plain mode softens), 'card' any other card.
export function useLook(kind: 'card' | 'tile' | 'button'): Look {
  const { S } = useTheme();
  const { T } = S;
  const { mode: picked } = useThemeMode();
  const onAccent = T.onAccent ?? '#FFFFFF';

  if (T.cardFill) {
    return { fg: '#FFFFFF', subFg: kind === 'button' ? '#FFFFFFCC' : T.muted, chip: 'rgba(255,255,255,0.12)', colored: false, fade: null, tint: T.accent,
      box: { backgroundColor: kind === 'button' ? (T.buttonFill ?? T.cardFill) : T.cardFill } };
  }
  if (picked === 'plain' && kind === 'tile') {
    return { fg: T.text, subFg: T.muted, chip: T.cardLight, colored: false, fade: null, tint: T.accent, box: { backgroundColor: T.card } };
  }
  if (picked === 'left_glow' || picked === 'right_glow') {
    // White text crosses the gradient and the dark card, so a pale accent is deepened.
    const tint = isLightHex(T.accent) ? darken(T.accent, 0.45) : T.accent;
    return { fg: '#FFFFFF', subFg: '#FFFFFFCC', chip: 'rgba(255,255,255,0.2)', colored: true, tint,
      fade: picked === 'left_glow' ? 'left' : 'right',
      box: { backgroundColor: T.card, ...(kind === 'button' ? { borderWidth: 1, borderColor: `${tint}88` } : null) } };
  }
  const darkInk = !isLightHex(onAccent);
  return {
    fg: onAccent, subFg: `${onAccent}CC`, chip: darkInk ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.22)', colored: true, fade: null, tint: T.accent,
    box: {
      backgroundColor: T.accent,
      ...(picked === 'solid_glow' ? {
        borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.38)', shadowColor: T.accent, shadowOpacity: 0.6,
        shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 8,
      } : null),
    },
  };
}

function Fade({ side, color }: { side: 'left' | 'right'; color: string }) {
  const id = `fade${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={color} stopOpacity={side === 'left' ? 0.88 : 0} />
            <Stop offset="1" stopColor={color} stopOpacity={side === 'left' ? 0 : 0.88} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

// The card we are inside (null on the plain page). Text, switches and buttons read their colours from it.
const SurfaceContext = createContext<Look | null>(null);
export const useSurface = () => useContext(SurfaceContext);

// Props that lay out what is inside a card. They go on the inner view, which sits above the glow.
const CONTENT_KEYS = ['padding', 'paddingVertical', 'paddingHorizontal', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight',
  'flexDirection', 'alignItems', 'justifyContent', 'gap', 'minHeight'];

export function Surface({ children, style, tile }: { children?: ReactNode; style?: StyleProp<ViewStyle>; tile?: boolean }) {
  const look = useLook(tile ? 'tile' : 'card');
  const entries = Object.entries(StyleSheet.flatten(style) ?? {});
  const outer = Object.fromEntries(entries.filter(([k]) => !CONTENT_KEYS.includes(k))) as ViewStyle;
  const inner = Object.fromEntries(entries.filter(([k]) => CONTENT_KEYS.includes(k))) as ViewStyle;
  return (
    <View style={[{ borderRadius: 18 }, look.box, outer, look.fade ? { overflow: 'hidden' } : null]}>
      {look.fade ? <Fade side={look.fade} color={look.tint} /> : null}
      {/* Stacked above the glow, so the glow can never cover the text. */}
      <View collapsable={false} style={[{ zIndex: 1 }, inner]}>
        <SurfaceContext.Provider value={look}>{children}</SurfaceContext.Provider>
      </View>
    </View>
  );
}

// Text in the colour that reads on whatever card it is on.
export function Ink({ muted, style, ...rest }: TextProps & { muted?: boolean }) {
  const { S } = useTheme();
  const look = useSurface();
  const color = muted ? (look?.subFg ?? S.T.muted) : (look?.fg ?? S.T.text);
  return <Text {...rest} style={[{ color, fontFamily: S.fontFamily }, style]} />;
}

/** One card per row, split the same way as Notify's Settings. */
export function TileGroup({ children }: { children: ReactNode }) {
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View style={{ gap: 3, marginBottom: 14 }}>
      {rows.map((row, i) => {
        const top = i === 0 ? 18 : 4;
        const bottom = i === rows.length - 1 ? 18 : 4;
        return (
          <Surface key={row.key ?? i} tile style={{ paddingHorizontal: 16, borderTopLeftRadius: top, borderTopRightRadius: top, borderBottomLeftRadius: bottom, borderBottomRightRadius: bottom }}>
            {cloneElement(row)}
          </Surface>
        );
      })}
    </View>
  );
}

export function ThemeButton({ label, onPress, variant = 'primary', disabled, icon, radius = 12, hint, style, textStyle }: {
  label: string; onPress: () => void; variant?: 'primary' | 'secondary'; disabled?: boolean; icon?: (color: string) => ReactNode;
  radius?: number; hint?: string; style?: StyleProp<ViewStyle>; textStyle?: StyleProp<TextStyle>;
}) {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const card = useSurface();
  const own = useLook('button');
  // On a coloured card a theme-coloured button would vanish, so it turns white (as on Notify's account card).
  const look: { fg: string; box: ViewStyle; fade: Look['fade']; tint: string } =
    variant === 'secondary'
      ? { fg: card?.fg ?? T.text, box: card?.colored ? { backgroundColor: card.chip } : { borderWidth: 1, borderColor: T.border }, fade: null, tint: T.accent }
      : card?.colored ? { fg: '#0F172A', box: { backgroundColor: '#FFFFFF' }, fade: null, tint: T.accent }
      : own;
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={hint ?? label}
      style={({ pressed }) => [
        { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 13, paddingHorizontal: 14, borderRadius: radius, opacity: disabled ? 0.6 : pressed ? 0.85 : 1 },
        look.box, style, look.fade ? { overflow: 'hidden' } : null,
      ]}>
      {look.fade ? <Fade side={look.fade} color={look.tint} /> : null}
      <View collapsable={false} style={{ zIndex: 1, flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {icon?.(look.fg)}
        <Text numberOfLines={1} style={[{ flexShrink: 1, color: look.fg, fontWeight: '800', fontSize: 14, fontFamily }, textStyle]}>{label}</Text>
      </View>
    </Pressable>
  );
}

// components/CardDesignBg.tsx
// 9 SVG geometric card backgrounds matching the user's reference designs.
// Works over any solid base color so every design supports all app/tool colors automatically.

import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';

export type CardDesignId =
  | 'rejoice'
  | 'dominic'
  | 'giveon'
  | 'safiya'
  | 'fabea'
  | 'fati'
  | 'selma'
  | 'sibdow'
  | 'carew';

export const CARD_DESIGNS: { id: CardDesignId; label: string }[] = [
  { id: 'rejoice', label: 'Rejoice' },
  { id: 'dominic', label: 'Dominic' },
  { id: 'giveon', label: 'Giveon' },
  { id: 'safiya', label: 'Safiya' },
  { id: 'fabea', label: 'Fabea' },
  { id: 'fati', label: 'Fati' },
  { id: 'selma', label: 'Selma' },
  { id: 'sibdow', label: 'Sibdow' },
  { id: 'carew', label: 'Carew' },
];

export function isCardDesign(id: string): id is CardDesignId {
  return CARD_DESIGNS.some((d) => d.id === id);
}

export function CardDesignBg({
  design,
  color,
  radius = 18,
  uid,
}: {
  design: CardDesignId;
  color: string;
  radius?: number;
  uid: string;
}) {
  const gradId = `cd-g-${uid}-${design}`;

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}>
      <Svg width="100%" height="100%" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#000000" stopOpacity="0.12" />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0.14" />
          </LinearGradient>
        </Defs>

        {/* Base color + subtle sheen */}
        <Rect x="0" y="0" width="200" height="120" fill={color} />
        <Rect x="0" y="0" width="200" height="120" fill={`url(#${gradId})`} />

        {design === 'rejoice' && (
          <>
            <Circle cx="36" cy="58" r="68" fill="#FFFFFF" fillOpacity="0.12" />
            <Circle cx="36" cy="58" r="68" fill="none" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1.5" />
          </>
        )}

        {design === 'dominic' && (
          <>
            <Circle cx="195" cy="115" r="115" fill="#FFFFFF" fillOpacity="0.08" />
            <Circle cx="195" cy="115" r="88" fill="#FFFFFF" fillOpacity="0.10" />
            <Circle cx="195" cy="115" r="60" fill="#FFFFFF" fillOpacity="0.13" />
            <Circle cx="195" cy="115" r="34" fill="#FFFFFF" fillOpacity="0.15" />
          </>
        )}

        {design === 'giveon' && (
          <>
            <Path d="M 0 88 C 60 65, 110 105, 200 10 L 200 120 L 0 120 Z" fill="#FFFFFF" fillOpacity="0.11" />
            <Path d="M 0 105 C 75 88, 130 112, 200 50 L 200 120 L 0 120 Z" fill="#FFFFFF" fillOpacity="0.14" />
          </>
        )}

        {design === 'safiya' && (
          <>
            <Polygon points="95,120 175,0 198,0 118,120" fill="#FFFFFF" fillOpacity="0.13" />
            <Polygon points="130,120 210,0 232,0 152,120" fill="#FFFFFF" fillOpacity="0.10" />
            <Polygon points="162,120 242,0 264,0 184,120" fill="#FFFFFF" fillOpacity="0.08" />
          </>
        )}

        {design === 'fabea' && (
          <>
            <Circle cx="122" cy="138" r="76" fill="#FFFFFF" fillOpacity="0.16" />
            <Circle cx="122" cy="138" r="76" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2.5" />
          </>
        )}

        {design === 'fati' && (
          <>
            <Rect x="108" y="8" width="96" height="96" rx="20" fill="#FFFFFF" fillOpacity="0.11" transform="rotate(45 156 56)" />
            <Rect x="128" y="28" width="66" height="66" rx="14" fill="#FFFFFF" fillOpacity="0.15" transform="rotate(45 161 61)" />
          </>
        )}

        {design === 'selma' && (
          <>
            <Polygon points="-15,-25 130,60 -15,145" fill="#FFFFFF" fillOpacity="0.10" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.5" />
            <Polygon points="-20,2 96,60 -20,118" fill="#FFFFFF" fillOpacity="0.14" stroke="#FFFFFF" strokeOpacity="0.26" strokeWidth="1.5" />
            <Polygon points="-25,24 60,60 -25,96" fill="#FFFFFF" fillOpacity="0.16" />
          </>
        )}

        {design === 'sibdow' && (
          <>
            <Polygon points="-20,-15 118,52 38,145 -20,120" fill="#FFFFFF" fillOpacity="0.11" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.5" />
            <Polygon points="-25,10 82,58 24,122 -25,102" fill="#FFFFFF" fillOpacity="0.15" stroke="#FFFFFF" strokeOpacity="0.26" strokeWidth="1.5" />
          </>
        )}

        {design === 'carew' && (
          <>
            <Polygon
              points="18,4 38,38 78,44 50,70 58,110 18,90 -22,110 -14,70 -42,44 -2,38"
              fill="#FFFFFF"
              fillOpacity="0.12"
              stroke="#FFFFFF"
              strokeOpacity="0.26"
              strokeWidth="1.5"
            />
            <Polygon
              points="18,22 32,46 58,50 40,68 45,94 18,80 -9,94 -4,68 -22,50 4,46"
              fill="#FFFFFF"
              fillOpacity="0.16"
            />
          </>
        )}
      </Svg>
    </View>
  );
}

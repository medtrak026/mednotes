// Solid card colours for the reminder and alarm screens. Their text is white, so a pale accent is deepened.
import { useTheme } from '@/theme/styles';
import { darken, isLightHex } from '@/lib/palette';

export function useCardTheme() {
  const { S } = useTheme();
  const { T } = S;
  const bg = T.cardFill ?? (isLightHex(T.accent) ? darken(T.accent, 0.45) : T.accent);
  return { cardTheme: { bg, fg: '#FFFFFF', subFg: 'rgba(255,255,255,0.8)', border: T.border } };
}

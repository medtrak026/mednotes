// Notebook paper drawn behind the text: evenly spaced lines plus a margin line on the left.
//
// Only the lines inside [from, to] (pixels from the top of the note) are drawn. A long note is tens of
// thousands of pixels tall, and drawing it as one big picture can exceed what Android can allocate and
// crash the app, so the reader passes a window that follows the scroll position.
import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

type Props = {
  gap: number; line: string; margin: string; marginX?: number;
  from?: number; to?: number;
};

const MAX_LINES = 400; // hard cap on lines drawn at once, whatever the window is

function Ruled({ gap, line, margin, marginX = 28, from = 0, to = 2400 }: Props) {
  const tops = useMemo(() => {
    const first = Math.max(1, Math.ceil(from / gap));
    const last = Math.floor(to / gap);
    const out: number[] = [];
    for (let k = first; k <= last && out.length < MAX_LINES; k++) out.push(k * gap - 1);
    return out;
  }, [gap, from, to]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {tops.map((top) => (
        <View key={top} style={{ position: 'absolute', top, left: 0, right: 0, height: 1, backgroundColor: line }} />
      ))}
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: marginX, width: 1.5, backgroundColor: margin }} />
    </View>
  );
}
export const RuledBackground = memo(Ruled);

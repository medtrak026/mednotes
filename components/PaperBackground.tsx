// Textured paper background drawn behind the note text.
//
// Like RuledBackground, when [from, to] is given (inside a long note's ScrollThumb), only the
// vertical tiles that intersect the visible scroll window are mounted. That prevents Android from
// allocating huge bitmaps on multi-page notes while keeping the texture continuous as you scroll.
import { memo, useMemo, useState } from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';

type Props = {
  source: ImageSourcePropType;
  /** Aspect ratio (height / width) of the paper tile so repeated strips match seamlessly. */
  aspect?: number;
  /** Subtle tint over the paper to keep text contrast crisp (e.g. 'rgba(255,252,245,0.18)'). */
  overlay?: string;
  /** Scroll window in pixels from the top of the note. Omit for previews/thumbnails. */
  from?: number;
  to?: number;
};

const MAX_TILES = 10; // hard cap on mounted image tiles at once

function Paper({ source, aspect = 16 / 9, overlay, from, to }: Props) {
  const [width, setWidth] = useState(0);
  const windowed = from !== undefined && to !== undefined;

  const tiles = useMemo(() => {
    if (!windowed || width <= 0) return [];
    const tileH = Math.max(240, Math.round(width * aspect));
    const first = Math.max(0, Math.floor(from / tileH));
    const last = Math.max(first, Math.floor(to / tileH));
    const out: { index: number; top: number; height: number }[] = [];
    for (let i = first; i <= last && out.length < MAX_TILES; i++) {
      out.push({ index: i, top: i * tileH, height: tileH });
    }
    return out;
  }, [windowed, width, aspect, from, to]);

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={windowed ? (e) => {
        const w = Math.round(e.nativeEvent.layout.width);
        if (w > 0 && w !== width) setWidth(w);
      } : undefined}
    >
      {windowed ? (
        tiles.map((tile) => (
          <Image
            key={tile.index}
            source={source}
            resizeMode="cover"
            fadeDuration={0}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: tile.top,
              height: tile.height,
            }}
          />
        ))
      ) : (
        <Image source={source} resizeMode="cover" fadeDuration={0} style={StyleSheet.absoluteFillObject} />
      )}
      {overlay ? <View style={[StyleSheet.absoluteFillObject, { backgroundColor: overlay }]} /> : null}
    </View>
  );
}

export const PaperBackground = memo(Paper);

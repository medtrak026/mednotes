import { usePersistentSetting } from '@/hooks/usePersistentSetting';
import {
  READER_FONTS, READER_SIZES, READER_THEMES,
  type ReaderFontId, type ReaderPageId, type ReaderSizeId, type ReaderThemeId,
} from '@/lib/reader';

export function useReaderPrefs() {
  const [themeId, setThemeId, a] = usePersistentSetting<ReaderThemeId>('readerTheme', 'dark');
  const [sizeId, setSizeId, b] = usePersistentSetting<ReaderSizeId>('readerSize', 'medium');
  const [fontId, setFontId, c] = usePersistentSetting<ReaderFontId>('readerFont', 'system');
  const [pageId, setPageId, d] = usePersistentSetting<ReaderPageId>('readerPage', 'plain');
  return {
    pageId, setPageId,
    themeId, setThemeId, sizeId, setSizeId, fontId, setFontId,
    theme: READER_THEMES[themeId] ?? READER_THEMES.dark,
    size: READER_SIZES.find((s) => s.id === sizeId) ?? READER_SIZES[1],
    font: READER_FONTS.find((f) => f.id === fontId) ?? READER_FONTS[0],
    loaded: a && b && c && d,
  };
}

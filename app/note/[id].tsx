// Reader screen. Uses the reader settings (background, text size, font) from Settings > Appearance.
// Top right: the outline (Heading 1 / Heading 2) with a bookmark button; tapping a heading jumps to it.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, ActivityIndicator, View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { SafeBlock, type Ctx } from '@/components/NoteRenderer';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ScrollThumb, type ScrollThumbHandle } from '@/components/ScrollThumb';
import { OutlineDrawer } from '@/components/OutlineDrawer';
import { RuledBackground } from '@/components/RuledBackground';
import { PaperBackground } from '@/components/PaperBackground';
import { useReaderPrefs } from '@/hooks/useReaderPrefs';
import { useBookmarks } from '@/lib/bookmarks';
import { useTicks } from '@/lib/ticks';
import { flushProgress, markOpened, updateProgress, useProgress } from '@/lib/progress';
import { buildOutline, type OutlineItem } from '@/lib/outline';
import { PAPER_TEXTURES, RULED_LINE, isPaperPage, resolveReaderTheme } from '@/lib/reader';
import { useNoteLoader } from '@/lib/useNoteLoader';
import { downloadToDevice, explainDownloadError } from '@/lib/noteAccess';
import { useAuth } from '@/hooks/useAuth';
import { ReaderTimer } from '@/components/ReaderTimer';

// Very long notes (hundreds of blocks) are put on screen in slices so opening never freezes the phone.
const FIRST_SLICE = 60;
const NEXT_SLICE = 140;

export default function NoteScreen() {
  const { id, resume } = useLocalSearchParams<{ id: string; resume?: string }>();
  const router = useRouter();
  const { status, note } = useNoteLoader(id);
  const { isSignedIn } = useAuth();
  const [downloading, setDownloading] = useState(false);
  const { size, font, themeId, pageId, loaded } = useReaderPrefs();
  const paper = isPaperPage(pageId) ? PAPER_TEXTURES[pageId] : null;
  const t = resolveReaderTheme(themeId, pageId);
  const bookmarks = useBookmarks();
  const progress = useProgress();
  const [live, setLive] = useState(0);
  const noteId = note?.id;
  const total = note?.doc.content.length ?? 0;
  const [mountedCount, setMountedCount] = useState(() => Math.min(total, FIRST_SLICE));
  const complete = mountedCount >= total;
  const completeRef = useRef(complete); completeRef.current = complete;
  useEffect(() => { setMountedCount(Math.min(total, FIRST_SLICE)); }, [noteId, total]);
  useEffect(() => {
    if (!loaded || complete) return; // start adding slices only once the note is actually on screen
    const h = setTimeout(() => setMountedCount((c) => Math.min(total, c + NEXT_SLICE)), 30);
    return () => clearTimeout(h);
  }, [loaded, complete, mountedCount, total]);

  // Opened from Reading: go back to the point saved for this note.
  const [resumeAt, setResumeAt] = useState<number | null>(null);
  const resumeChecked = useRef(false);
  useEffect(() => {
    if (resumeChecked.current || !noteId || !progress.loaded) return;
    resumeChecked.current = true;
    const saved = progress.progressOf(noteId);
    if (resume === '1' && saved > 0) setResumeAt(saved / 100);
  }, [noteId, progress, resume]);
  const onResumed = useCallback(() => setResumeAt(null), []);

  // Opening a note counts it (even at 0%); leaving saves the latest progress.
  useEffect(() => {
    if (!noteId) return;
    void markOpened(noteId);
    return () => { void flushProgress(); };
  }, [noteId]);
  const onProgress = useCallback((f: number) => {
    if (!completeRef.current) return; // the note is still being put on screen: positions would mislead
    const pct = Math.min(100, Math.round(f * 100));
    setLive((prev) => (pct > prev ? pct : prev));
    if (noteId) updateProgress(noteId, pct);
  }, [noteId]);
  const pct = Math.max(live, noteId ? progress.progressOf(noteId) : 0);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const scroller = useRef<ScrollThumbHandle>(null);
  const positions = useRef<Record<number, number>>({}); // block index -> distance from the top of the note
  const outline = useMemo(() => (note ? buildOutline(note.doc.content) : []), [note]);
  const px = Math.round(size.px * (font.scale ?? 1));
  const lined = pageId === 'lined';
  const { ticks, toggle: toggleTick } = useTicks(noteId);
  const ctx: Ctx = { t, size: px, font, ticks, onToggle: toggleTick };

  if (!loaded) return <View style={{ flex: 1, backgroundColor: '#121212' }} />;

  if (status !== 'ready') {
    const fetchIt = async () => {
      if (!isSignedIn) { router.replace('/sub/paywall'); return; }
      setDownloading(true);
      try { await downloadToDevice(id); } catch (e) { const m = explainDownloadError(e); Alert.alert(m.title, m.message); }
      setDownloading(false);
    };
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['top']}>
        <StatusBar style={(paper ? paper.baseTheme === 'dark' : themeId === 'dark') ? 'light' : 'dark'} />
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line }}>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back"><Ionicons name="chevron-back" size={26} color={t.text} /></Pressable>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
          {status === 'loading' ? <ActivityIndicator color={t.text} /> : (
            <>
              <Ionicons name={status === 'locked' ? 'lock-closed-outline' : 'cloud-download-outline'} size={48} color={t.muted} />
              <Text style={{ color: t.text, fontSize: 18, fontWeight: '800', marginTop: 14, textAlign: 'center' }}>
                {status === 'locked' ? 'This note is part of Premium' : 'This note is not on your phone yet'}
              </Text>
              <Pressable onPress={status === 'locked' ? () => router.replace('/sub/paywall') : fetchIt} disabled={downloading} accessibilityRole="button"
                accessibilityLabel={status === 'locked' ? 'Unlock Premium' : 'Download note'}
                style={{ marginTop: 20, backgroundColor: t.tones.blue, borderRadius: 12, paddingVertical: 13, paddingHorizontal: 28, opacity: downloading ? 0.6 : 1 }}>
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>{downloading ? 'Downloading…' : status === 'locked' ? 'Unlock Premium' : 'Download'}</Text>
              </Pressable>
            </>
          )}
        </View>
      </SafeAreaView>
    );
  }

  const jumpTo = (item: OutlineItem) => {
    setOutlineOpen(false);
    setMountedCount(total); // make sure the whole note is on screen
    const go = (tries: number) => {
      const y = positions.current[item.index];
      if (y === undefined && tries < 10) { setTimeout(() => go(tries + 1), 120); return; }
      scroller.current?.scrollTo((y ?? 0) - 4, true);
    };
    go(0);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['top']}>
      <StatusBar style={(paper ? paper.baseTheme === 'dark' : themeId === 'dark') ? 'light' : 'dark'} />
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line }}>
        {note ? <View style={{ position: 'absolute', left: 0, bottom: 0, height: 2, width: `${pct}%`, backgroundColor: t.tones.mint }} /> : null}
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={26} color={t.text} />
        </Pressable>
        <Text numberOfLines={1} style={{ flex: 1, marginLeft: 6, fontSize: 16, fontWeight: '700', color: t.text }}>
          {note?.title ?? 'Note'}
        </Text>
        {note ? <Text accessibilityLabel={`${pct} percent read`} style={{ color: t.muted, fontSize: 13, fontWeight: '700', marginLeft: 8 }}>{pct}%</Text> : null}
        {note ? (
          <Pressable onPress={() => { setMountedCount(total); setOutlineOpen(true); }} hitSlop={12} accessibilityRole="button" accessibilityLabel="Outline" style={{ marginLeft: 8 }}>
            <Ionicons name="menu" size={28} color={t.text} />
          </Pressable>
        ) : null}
      </View>
      {note ? (
        <>
          <ErrorBoundary fallback={(e) => <Text style={{ color: t.muted, padding: 20 }}>This note could not be opened. {e.message}</Text>}>
            <ScrollThumb
              ref={scroller} color={t.muted} onProgress={onProgress}
              resumeAt={complete ? resumeAt : null} onResumed={onResumed}
              background={
                paper
                  ? (win) => <PaperBackground source={paper.source} aspect={paper.aspect} overlay={paper.overlay} from={win.from} to={win.to} />
                  : lined
                    ? (win) => <RuledBackground gap={Math.round(px * 1.65)} line={RULED_LINE[themeId]} margin={`${t.head}99`} marginX={30} from={win.from} to={win.to} />
                    : undefined
              }
              contentContainerStyle={{ paddingLeft: paper?.padLeft ?? (lined ? 44 : 20), paddingRight: 20, paddingTop: 8, paddingBottom: 80 }}>
              {note.doc.content.slice(0, mountedCount).map((n, i) =>
                n.type === 'heading' && (n.attrs?.level ?? 1) <= 2 ? (
                  <View key={i} onLayout={(e) => { positions.current[i] = e.nativeEvent.layout.y; }}>
                    <SafeBlock node={n} c={ctx} path={[i]} />
                  </View>
                ) : (
                  <SafeBlock key={i} node={n} c={ctx} path={[i]} />
                ),
              )}
            </ScrollThumb>
          </ErrorBoundary>
          <OutlineDrawer
            visible={outlineOpen} onClose={() => setOutlineOpen(false)} theme={t} items={outline} onSelect={jumpTo}
            bookmarked={bookmarks.isBookmarked(note.id)} onToggleBookmark={() => { void bookmarks.toggle(note.id, note.title); }}
          />
          <ReaderTimer />
        </>
      ) : (
        <Text style={{ color: t.muted, padding: 20 }}>This note could not be found.</Text>
      )}
    </SafeAreaView>
  );
}

// The body of Home and of every folder page: search bar, then folder tiles (always first), then note cards.
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/styles';
import { ColorTile, TileGrid } from '@/components/ColorTile';
import { TopicRow } from '@/components/TopicRow';
import { descendants, rootIdOf, type Found, type Item, type NoteItem, type SectionItem } from '@/lib/catalog';
import { DEFAULT_SORT, colorFor, useCardPrefs } from '@/lib/cardPrefs';
import { sizeOf, sortItems } from '@/lib/sort';
import { useDownloads } from '@/lib/downloads';
import { getNote } from '@/lib/notes';
import { useNoteAccess } from '@/lib/noteAccess';

// Ignores capitals, and lets "abc" find "A B C".
const matches = (title: string, term: string) => {
  const t = title.toLowerCase();
  return t.includes(term) || t.replace(/\s+/g, '').includes(term.replace(/\s+/g, ''));
};

const freeSize = (id: string) => { const n = getNote(id); return n ? JSON.stringify(n.doc).length : 0; };

type Props = {
  pageId: string;          // whose saved sort applies
  items: Item[];           // what the page shows when not searching
  sectionId?: string;      // search stays inside this folder; leave out to search the whole app
  pageTitle?: string;
  placeholder: string;
};

export function Browser({ pageId, items, sectionId, pageTitle, placeholder }: Props) {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const router = useRouter();
  const prefs = useCardPrefs();
  const downloads = useDownloads().items;
  const access = useNoteAccess();
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();

  const found: Found[] = term
    ? descendants(sectionId).filter((f) => matches(f.item.title, term))
    : items.map((item) => ({ item, path: '' }));
  const sorted = sortItems(found, (f) => f.item, prefs.sorts[pageId] ?? DEFAULT_SORT, (item) => sizeOf(item, downloads, freeSize));
  const sections = sorted.filter((f): f is Found & { item: SectionItem } => f.item.kind === 'section');
  const notes = sorted.filter((f): f is Found & { item: NoteItem } => f.item.kind === 'note');
  // Search results from deeper down say where they are.
  const where = (path: string) => (path && path !== pageTitle ? path : undefined);

  return (
    <View>
      {items.length > 0 ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: T.card, borderRadius: 14, paddingHorizontal: 12, marginBottom: 16 }}>
          <Ionicons name="search" size={18} color={T.muted} />
          <TextInput
            value={query} onChangeText={setQuery} placeholder={placeholder} placeholderTextColor={T.muted}
            autoCorrect={false} returnKeyType="search" accessibilityLabel={placeholder}
            style={{ flex: 1, color: T.text, fontSize: 15, paddingVertical: 11, paddingHorizontal: 10, fontFamily }}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityRole="button" accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={18} color={T.muted} />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {sorted.length === 0 ? (
        <Text style={{ fontSize: 14, color: T.muted, fontFamily }}>{term ? 'Nothing matches your search.' : 'Coming soon.'}</Text>
      ) : null}

      <TileGrid
        items={sections}
        render={({ item, path }) => (
          <ColorTile
            id={item.id} title={item.title} subtitle={where(path)} icon={item.icon} mci={item.mci}
            color={colorFor(prefs, rootIdOf(item.id))} cardStyle={prefs.cardStyle}
            onPress={() => router.push(`/section/${item.id}`)}
          />
        )}
      />

      <View style={{ marginTop: sections.length && notes.length ? 6 : 0 }}>
        {notes.map(({ item, path }) => (
          <TopicRow key={item.id} title={item.title} subtitle={where(path)} state={access.state(item.id)} busy={access.busyId === item.id}
            onPress={() => { void access.open(item.id); }} />
        ))}
      </View>
    </View>
  );
}

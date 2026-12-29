// app/(tabs)/tools.tsx
// Tools hub tab placed between Analytics and Settings.
// Features: Search tools, Quick Access (Last used 4 or Pinned), Cards style picker (Solid / Glow Left / Glow Right / Designs 1-3),
// QA picker modal, Sort modal (Default, A-Z, Z-A, Random), and 2-column solid card grids under each heading.

import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '@/theme/styles';
import { setToolPrefs, useToolPrefs } from '@/lib/toolPrefs';
import { CARD_DESIGNS, CardDesignBg, isCardDesign, type CardDesignId } from '@/components/CardDesignBg';

type ToolDef = {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  section: 'productivity' | 'academic' | 'personal';
};

type SortMode = 'default' | 'az' | 'za' | 'random';
type CardStyle = 'solid' | 'glow-left' | 'glow-right' | CardDesignId;
type QaMode = 'last' | 'pinned';


const SECTIONS: { key: ToolDef['section']; title: string }[] = [
  { key: 'productivity', title: 'Productivity & organization' },
  { key: 'academic', title: 'Professional & Academic' },
  { key: 'personal', title: 'Personal & lifestyle' },
];

const ALL_TOOLS: ToolDef[] = [
  // Productivity & organization
  { id: 'todo', name: 'To do list', icon: 'checkbox-outline', color: '#0D9488', section: 'productivity' },
  { id: 'goals', name: 'Goals', icon: 'flag-outline', color: '#2563EB', section: 'productivity' },
  { id: 'timetable', name: 'Timetable', icon: 'calendar-outline', color: '#7C3AED', section: 'productivity' },
  { id: 'projects', name: 'Projects', icon: 'briefcase-outline', color: '#D97706', section: 'productivity' },
  { id: 'timer-prod', name: 'Timer', icon: 'timer-outline', color: '#059669', section: 'productivity' },
  { id: 'water', name: 'Drink water', icon: 'water-outline', color: '#0284C7', section: 'productivity' },

  // Professional & Academic
  { id: 'calculator', name: 'Calculator', icon: 'calculator-outline', color: '#4F46E5', section: 'academic' },
  { id: 'unit-converter', name: 'Unit converter', icon: 'swap-horizontal-outline', color: '#0891B2', section: 'academic' },
  { id: 'gpa', name: 'GPA calculator', icon: 'school-outline', color: '#9333EA', section: 'academic' },
  { id: 'cwa', name: 'CWA calculator', icon: 'stats-chart-outline', color: '#DB2777', section: 'academic' },
  { id: 'flashcards', name: 'Flash cards', icon: 'albums-outline', color: '#EA580C', section: 'academic' },
  { id: 'quiz-maker', name: 'Quiz maker', icon: 'help-circle-outline', color: '#16A34A', section: 'academic' },
  { id: 'citations', name: 'Citations', icon: 'book-outline', color: '#B45309', section: 'academic' },
  { id: 'word-count', name: 'Word count', icon: 'text-outline', color: '#0F766E', section: 'academic' },
  { id: 'timer-acad', name: 'Timer', icon: 'stopwatch-outline', color: '#DC2626', section: 'academic' },
  { id: 'pdfs', name: 'Pdfs', icon: 'document-text-outline', color: '#E11D48', section: 'academic' },
  { id: 'date-calc', name: 'Date calculator', icon: 'today-outline', color: '#1D4ED8', section: 'academic' },
  { id: 'semester-plan', name: 'Semester Plan', icon: 'layers-outline', color: '#6D28D9', section: 'academic' },

  // Personal & lifestyle
  { id: 'diary', name: 'Diary', icon: 'journal-outline', color: '#BE185D', section: 'personal' },
  { id: 'journal', name: 'Journal', icon: 'create-outline', color: '#7E22CE', section: 'personal' },
  { id: 'budget', name: 'Budget', icon: 'wallet-outline', color: '#15803D', section: 'personal' },
  { id: 'birthdays', name: 'Birthdays', icon: 'gift-outline', color: '#C2410C', section: 'personal' },
  { id: 'shopped-items', name: 'Shopped items', icon: 'cart-outline', color: '#0369A1', section: 'personal' },
  { id: 'invoice', name: 'Invoice', icon: 'receipt-outline', color: '#334155', section: 'personal' },
];

function deterministicShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed || 1;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function ToolsScreen() {
  const router = useRouter();
  const { S } = useTheme();
  const { T, fontFamily } = S;

  const [query, setQuery] = useState('');
  const saved = useToolPrefs();
  const randomSeed: number = saved.randomSeed ?? 42;
  const sortMode: SortMode = saved.sortMode ?? 'default';
  const cardStyle: CardStyle = saved.cardStyle ?? 'solid';
  const qaMode: QaMode = saved.qaMode ?? 'last';
  const lastUsed: string[] = saved.lastUsed ?? ['calculator', 'todo', 'diary', 'gpa'];
  const pinnedIds: string[] = saved.pinnedIds ?? ['todo', 'calculator', 'diary', 'goals'];
  const setSortMode = (v: SortMode) => setToolPrefs({ sortMode: v });
  const setCardStyle = (v: CardStyle) => setToolPrefs({ cardStyle: v });
  const setQaMode = (v: QaMode) => setToolPrefs({ qaMode: v });
  const setLastUsed = (v: string[]) => setToolPrefs({ lastUsed: v });
  const setPinnedIds = (v: string[]) => setToolPrefs({ pinnedIds: v });

  const [sortOpen, setSortOpen] = useState(false);
  const [cardsOpen, setCardsOpen] = useState(false);
  const [qaOpen, setQaOpen] = useState(false);

  const openTool = (tool: ToolDef) => {
    const nextLast = [tool.id, ...lastUsed.filter((id) => id !== tool.id)].slice(0, 4);
    setLastUsed(nextLast);
    router.push({
      pathname: `/tool/${tool.id}` as any,
      params: { name: tool.name, icon: tool.icon, color: tool.color },
    });
  };

  const togglePin = (id: string) => {
    const next = pinnedIds.includes(id) ? pinnedIds.filter((x) => x !== id) : [...pinnedIds, id];
    setPinnedIds(next);
  };

  const quickTools = useMemo(() => {
    const ids = qaMode === 'last' ? lastUsed.slice(0, 4) : pinnedIds;
    return ids.map((id) => ALL_TOOLS.find((t) => t.id === id)).filter(Boolean) as ToolDef[];
  }, [qaMode, lastUsed, pinnedIds]);

  const sortList = (list: ToolDef[]) => {
    const q = query.trim().toLowerCase();
    const filtered = q ? list.filter((t) => t.name.toLowerCase().includes(q)) : list;
    if (sortMode === 'az') return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    if (sortMode === 'za') return [...filtered].sort((a, b) => b.name.localeCompare(a.name));
    if (sortMode === 'random') return deterministicShuffle(filtered, randomSeed);
    return filtered;
  };

  const renderCardBackground = (tool: ToolDef, gradId: string) => {
    if (isCardDesign(cardStyle)) {
      return <CardDesignBg design={cardStyle} color={tool.color} radius={18} uid={gradId} />;
    }
    if (cardStyle === 'glow-left' || cardStyle === 'glow-right') {
      const darkLeft = cardStyle === 'glow-left';
      return (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 18, overflow: 'hidden' }]}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={darkLeft ? T.card : tool.color} stopOpacity={darkLeft ? 0.95 : 1} />
                <Stop offset="1" stopColor={darkLeft ? tool.color : T.card} stopOpacity={darkLeft ? 1 : 0.95} />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${gradId})`} />
          </Svg>
        </View>
      );
    }
    return null;
  };

  const headerBtnStyle = {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: T.buttonFill ?? T.accent,
  };

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {/* Header row: Tools + Cards / QA / Sort */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 26, fontWeight: '900', color: T.text, fontFamily }}>Tools</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Pressable onPress={() => setCardsOpen(true)} style={headerBtnStyle} accessibilityRole="button">
              <Text style={{ color: T.onAccent ?? '#FFFFFF', fontSize: 12, fontWeight: '700', fontFamily }}>Cards</Text>
            </Pressable>
            <Pressable onPress={() => setQaOpen(true)} style={headerBtnStyle} accessibilityRole="button">
              <Text style={{ color: T.onAccent ?? '#FFFFFF', fontSize: 12, fontWeight: '700', fontFamily }}>QA</Text>
            </Pressable>
            <Pressable onPress={() => setSortOpen(true)} style={headerBtnStyle} accessibilityRole="button">
              <Text style={{ color: T.onAccent ?? '#FFFFFF', fontSize: 12, fontWeight: '700', fontFamily }}>Sort</Text>
            </Pressable>
          </View>
        </View>
        <Text style={{ fontSize: 13, color: T.muted, marginTop: 4, marginBottom: 14, fontFamily }}>
          Your everyday workspace tools
        </Text>

        {/* Search bar */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: T.card,
            borderRadius: 14,
            paddingHorizontal: 12,
            height: 44,
            marginBottom: 18,
          }}
        >
          <Ionicons name="search" size={18} color={T.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search tools"
            placeholderTextColor={T.muted}
            style={{ flex: 1, marginLeft: 8, color: T.text, fontSize: 14, fontFamily }}
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={T.muted} />
            </Pressable>
          ) : null}
        </View>

        {/* Quick Access */}
        <Text style={{ fontSize: 14, fontWeight: '800', color: T.text, marginBottom: 10, fontFamily }}>
          Quick Access
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 18 }}>
          {quickTools.length === 0 ? (
            <Text style={{ color: T.muted, fontSize: 13, fontFamily }}>No tools pinned yet.</Text>
          ) : (
            quickTools.map((tool) => (
              <Pressable
                key={`qa-${tool.id}`}
                onPress={() => openTool(tool)}
                style={{
                  width: 112,
                  minHeight: 78,
                  borderRadius: 16,
                  padding: 12,
                  backgroundColor: tool.color,
                  justifyContent: 'space-between',
                }}
              >
                <Ionicons name={tool.icon} size={22} color="#FFFFFF" />
                <Text numberOfLines={1} style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700', marginTop: 8, fontFamily }}>
                  {tool.name}
                </Text>
              </Pressable>
            ))
          )}
        </ScrollView>

        {/* Sections */}
        {SECTIONS.map((sec) => {
          const items = sortList(ALL_TOOLS.filter((t) => t.section === sec.key));
          if (items.length === 0) return null;
          return (
            <View key={sec.key} style={{ marginBottom: 20 }}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: T.text, marginBottom: 10, fontFamily }}>
                {sec.title}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                {items.map((tool) => {
                  const isGlow = cardStyle === 'glow-left' || cardStyle === 'glow-right';
                  const solidBg = isGlow ? T.card : tool.color;
                  return (
                    <Pressable
                      key={tool.id}
                      onPress={() => openTool(tool)}
                      style={({ pressed }) => ({
                        width: '48%',
                        minHeight: 104,
                        borderRadius: 18,
                        padding: 16,
                        backgroundColor: solidBg,
                        justifyContent: 'space-between',
                        overflow: 'hidden',
                        opacity: pressed ? 0.85 : 1,
                        borderWidth: isGlow ? 1 : 0,
                        borderColor: isGlow ? tool.color + '88' : 'transparent',
                        shadowColor: isGlow ? tool.color : 'transparent',
                        shadowOpacity: isGlow ? 0.45 : 0,
                        shadowRadius: isGlow ? 10 : 0,
                        elevation: isGlow ? 6 : 0,
                      })}
                    >
                      {renderCardBackground(tool, `grad-${tool.id}-${cardStyle}`)}
                      <Ionicons name={tool.icon} size={26} color="#FFFFFF" />
                      <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800', marginTop: 14, fontFamily }}>
                        {tool.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Sort Modal */}
      <Modal visible={sortOpen} transparent animationType="fade" onRequestClose={() => setSortOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: '#00000099', justifyContent: 'center', padding: 24 }} onPress={() => setSortOpen(false)}>
          <View style={{ backgroundColor: T.card, borderRadius: 20, padding: 18, gap: 8 }} onStartShouldSetResponder={() => true}>
            <Text style={{ color: T.text, fontSize: 17, fontWeight: '800', marginBottom: 4, fontFamily }}>Sort tools</Text>
            {([
              { id: 'default', label: 'Default' },
              { id: 'az', label: 'A to Z' },
              { id: 'za', label: 'Z to A' },
              { id: 'random', label: 'Random' },
            ] as { id: SortMode; label: string }[]).map((opt) => (
              <Pressable
                key={opt.id}
                onPress={() => {
                  setSortMode(opt.id);
                  if (opt.id === 'random') setToolPrefs({ randomSeed: Date.now() % 100000 });
                  setSortOpen(false);
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 12,
                  paddingHorizontal: 14,
                  borderRadius: 12,
                  backgroundColor: sortMode === opt.id ? T.accent + '26' : T.bg,
                }}
              >
                <Text style={{ color: T.text, fontSize: 14, fontWeight: '700', fontFamily }}>{opt.label}</Text>
                {sortMode === opt.id ? <Ionicons name="checkmark" size={18} color={T.accent} /> : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Cards Style Modal */}
      <Modal visible={cardsOpen} transparent animationType="fade" onRequestClose={() => setCardsOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: '#00000099', justifyContent: 'center', padding: 24 }} onPress={() => setCardsOpen(false)}>
          <View style={{ backgroundColor: T.card, borderRadius: 20, padding: 18, gap: 8 }} onStartShouldSetResponder={() => true}>
            <Text style={{ color: T.text, fontSize: 17, fontWeight: '800', marginBottom: 4, fontFamily }}>Card style</Text>
            {([
              { id: 'solid', label: 'Solid colour' },
              { id: 'glow-left', label: 'Glow left' },
              { id: 'glow-right', label: 'Glow right' },
              ...CARD_DESIGNS,
            ] as { id: CardStyle; label: string }[]).map((opt) => (
              <Pressable
                key={opt.id}
                onPress={() => {
                  setCardStyle(opt.id);
                  setCardsOpen(false);
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 12,
                  paddingHorizontal: 14,
                  borderRadius: 12,
                  backgroundColor: cardStyle === opt.id ? T.accent + '26' : T.bg,
                }}
              >
                <Text style={{ color: T.text, fontSize: 14, fontWeight: '700', fontFamily }}>{opt.label}</Text>
                {cardStyle === opt.id ? <Ionicons name="checkmark" size={18} color={T.accent} /> : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Quick Access (QA) Modal */}
      <Modal visible={qaOpen} transparent animationType="fade" onRequestClose={() => setQaOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: '#00000099', justifyContent: 'center', padding: 20 }} onPress={() => setQaOpen(false)}>
          <View style={{ backgroundColor: T.card, borderRadius: 20, padding: 18, maxHeight: '78%' }} onStartShouldSetResponder={() => true}>
            <Text style={{ color: T.text, fontSize: 17, fontWeight: '800', marginBottom: 10, fontFamily }}>Quick Access</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              {([
                { id: 'last', label: 'Last used' },
                { id: 'pinned', label: 'Pinned' },
              ] as { id: QaMode; label: string }[]).map((opt) => (
                <Pressable
                  key={opt.id}
                  onPress={() => {
                    setQaMode(opt.id);
                  }}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 12,
                    alignItems: 'center',
                    backgroundColor: qaMode === opt.id ? (T.buttonFill ?? T.accent) : T.bg,
                  }}
                >
                  <Text style={{ color: qaMode === opt.id ? (T.onAccent ?? '#FFFFFF') : T.text, fontSize: 13, fontWeight: '800', fontFamily }}>
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>
            {qaMode === 'pinned' ? (
              <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 320 }}>
                {ALL_TOOLS.map((tool) => {
                  const selected = pinnedIds.includes(tool.id);
                  return (
                    <Pressable
                      key={`pin-${tool.id}`}
                      onPress={() => togglePin(tool.id)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingVertical: 10,
                        paddingHorizontal: 10,
                        borderRadius: 10,
                        backgroundColor: selected ? T.accent + '20' : 'transparent',
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <Ionicons name={tool.icon} size={18} color={tool.color} />
                        <Text style={{ color: T.text, fontSize: 14, fontWeight: '600', fontFamily }}>{tool.name}</Text>
                      </View>
                      <Ionicons name={selected ? 'checkbox' : 'square-outline'} size={20} color={selected ? T.accent : T.muted} />
                    </Pressable>
                  );
                })}
              </ScrollView>
            ) : (
              <Text style={{ color: T.muted, fontSize: 13, lineHeight: 20, marginBottom: 8, fontFamily }}>
                Shows the last 4 tools you opened automatically.
              </Text>
            )}
            <Pressable
              onPress={() => setQaOpen(false)}
              style={{ marginTop: 12, backgroundColor: T.buttonFill ?? T.accent, borderRadius: 12, paddingVertical: 11, alignItems: 'center' }}
            >
              <Text style={{ color: T.onAccent ?? '#FFFFFF', fontWeight: '800', fontSize: 14, fontFamily }}>Done</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

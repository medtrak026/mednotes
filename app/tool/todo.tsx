// app/tool/todo.tsx
// To-Do List mini-app inside Tools.
// - Top horizontal scrollable tab cards: Today (blue, default), Completed (lemon green), Incomplete (pink)
//   (Completed and Incomplete left intentionally empty for now.)
// - Tasks header row with live (x/y) counter and standalone sort icon on the far right.
// - Slim horizontal task cards with big check circle, white text (strikethrough when checked),
//   priority dot (red / lemon green / yellow), and time on the far right.
// - Double-tap card to view full details + Edit / Delete.
// - Keyboard-safe Create/Edit modal with Work-folder solid & glow colors.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';
import { usePersistentSetting } from '@/hooks/usePersistentSetting';

type TabId = 'today' | 'completed' | 'incomplete';
type Priority = 'high' | 'medium' | 'low';
type SortMode =
  | 'created_asc'
  | 'created_desc'
  | 'time_asc'
  | 'time_desc'
  | 'prio_desc'
  | 'prio_asc'
  | 'random'
  | 'checked_first'
  | 'unchecked_first';

export interface TodoTask {
  id: string;
  title: string;
  time: string;
  notes: string;
  priority: Priority;
  color: string; // hex or 'glow:#HEX'
  checked: boolean;
  createdAt: number;
  dayKey?: string;
}

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; 
}

const STORAGE_KEY = '@mednotes_todo_tasks_v1';

const PRIORITY_COLORS: Record<Priority, string> = {
  high: '#EF4444',   // red
  medium: '#84CC16', // lemon green
  low: '#FACC15',    // yellow
};

const PRIORITY_LABELS: Record<Priority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

const SOLID_COLORS = [
  '#3730A3', '#1D4ED8', '#0369A1', '#0F766E', '#047857',
  '#15803D', '#B45309', '#C2410C', '#B91C1C', '#BE123C',
  '#BE185D', '#7E22CE', '#334155', '#5C3A21',
];

const GLOW_COLORS = [
  'glow:#3B82F6', 'glow:#0D9488', 'glow:#10B981', 'glow:#EC4899',
  'glow:#8B5CF6', 'glow:#F59E0B', 'glow:#EF4444', 'glow:#06B6D4',
];

const TAB_CARDS: { id: TabId; label: string; icon: keyof typeof Ionicons.glyphMap; color: string }[] = [
  { id: 'today', label: 'Today', icon: 'today-outline', color: '#2563EB' },
  { id: 'incomplete', label: 'Incomplete', icon: 'ellipse-outline', color: '#EC4899' },
  { id: 'completed', label: 'Completed', icon: 'checkmark-circle-outline', color: '#84CC16' },
];

const SORT_OPTIONS: { id: SortMode; label: string; dots?: string[] }[] = [
  { id: 'created_asc', label: 'First created to last created' },
  { id: 'created_desc', label: 'Last created to first created' },
  { id: 'time_asc', label: 'Time ascending' },
  { id: 'time_desc', label: 'Time descending' },
  { id: 'prio_desc', label: 'Priority (High → Low)', dots: [PRIORITY_COLORS.high, PRIORITY_COLORS.medium, PRIORITY_COLORS.low] },
  { id: 'prio_asc', label: 'Priority (Low → High)', dots: [PRIORITY_COLORS.low, PRIORITY_COLORS.medium, PRIORITY_COLORS.high] },
  { id: 'random', label: 'Random' },
  { id: 'checked_first', label: 'Checked first' },
  { id: 'unchecked_first', label: 'Unchecked first' },
];

function parseColor(color: string, fallback: string): { hex: string; glow: boolean } {
  if (!color) return { hex: fallback, glow: false };
  if (color.startsWith('glow:')) {
    return { hex: color.slice(5) || fallback, glow: true };
  }
  return { hex: color, glow: false };
}

function parseTimeMinutes(t: string): number {
  const m = t.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return 9999;
  const hh = Math.min(23, Math.max(0, Number(m[1])));
  const mm = Math.min(59, Math.max(0, Number(m[2])));
  return hh * 60 + mm;
}

const PRIO_RANK: Record<Priority, number> = { high: 3, medium: 2, low: 1 };

export default function TodoListScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;

  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [tasks, setTasks] = useState<TodoTask[]>([]);
  const [sortMode, setSortMode] = usePersistentSetting<SortMode>('todoSort', 'created_asc');
  const [randomSeed, setRandomSeed] = usePersistentSetting('todoSortSeed', 1);

  const [sortOpen, setSortOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [detailTask, setDetailTask] = useState<TodoTask | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form fields
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('12:00');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [color, setColor] = useState<string>(SOLID_COLORS[0]);

  const lastTapRef = useRef<{ id: string; ts: number }>({ id: '', ts: 0 });

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setTasks(parsed);
      } catch {}
    });
  }, []);

  const persist = useCallback((next: TodoTask[]) => {
    setTasks(next);
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setTime('12:00');
    setNotes('');
    setPriority('medium');
    setColor(SOLID_COLORS[0]);
    setFormOpen(true);
  };

  const openEdit = (t: TodoTask) => {
    setDetailTask(null);
    setEditingId(t.id);
    setTitle(t.title);
    setTime(t.time);
    setNotes(t.notes);
    setPriority(t.priority);
    setColor(t.color);
    setFormOpen(true);
  };

  const saveTask = () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      Alert.alert('Task name required', 'Please enter a name for the task.');
      return;
    }
    const cleanTime = time.trim() || '12:00';
    if (editingId) {
      const next = tasks.map((t) =>
        t.id === editingId
          ? { ...t, title: cleanTitle, time: cleanTime, notes: notes.trim(), priority, color }
          : t,
      );
      persist(next);
    } else {
      const newTask: TodoTask = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: cleanTitle,
        time: cleanTime,
        notes: notes.trim(),
        priority,
        color,
        checked: false,
        createdAt: Date.now(),
        dayKey: getTodayKey(),
      };
      persist([...tasks, newTask]);
    }
    setFormOpen(false);
  };

  const toggleCheck = (id: string) => {
    persist(tasks.map((t) => (t.id === id ? { ...t, checked: !t.checked } : t)));
  };

  const deleteTask = (id: string) => {
    Alert.alert('Delete task?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setDetailTask(null);
          persist(tasks.filter((t) => t.id !== id));
        },
      },
    ]);
  };

  const handleCardPress = (task: TodoTask) => {
    const now = Date.now();
    if (lastTapRef.current.id === task.id && now - lastTapRef.current.ts < 320) {
      lastTapRef.current = { id: '', ts: 0 };
      setDetailTask(task);
    } else {
      lastTapRef.current = { id: task.id, ts: now };
    }
  };

  const todayKey = getTodayKey();
  const todayTasks = useMemo(
    () => tasks.filter((t) => (t.dayKey || todayKey) === todayKey),
    [tasks, todayKey],
  );
  const pastIncomplete = useMemo(
    () => tasks.filter((t) => (t.dayKey || todayKey) < todayKey && !t.checked),
    [tasks, todayKey],
  );
  const pastCompleted = useMemo(
    () => tasks.filter((t) => (t.dayKey || todayKey) < todayKey && t.checked),
    [tasks, todayKey],
  );

  const deleteAllIn = (list: TodoTask[], label: string) => {
    if (list.length === 0) return;
    Alert.alert(`Delete all ${label}?`, 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete All',
        style: 'destructive',
        onPress: () => {
          const ids = new Set(list.map((t) => t.id));
          persist(tasks.filter((t) => !ids.has(t.id)));
        },
      },
    ]);
  };

  const renderTaskCard = (task: TodoTask) => {
    const pc = parseColor(task.color, T.accent);
    return (
      <Pressable
        key={task.id}
        onPress={() => handleCardPress(task)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: pc.hex,
          borderRadius: 16,
          paddingVertical: 13,
          paddingHorizontal: 14,
          gap: 12,
          ...(pc.glow
            ? {
                borderWidth: 1.5,
                borderColor: 'rgba(255,255,255,0.45)',
                shadowColor: pc.hex,
                shadowOpacity: 0.55,
                shadowRadius: 10,
                shadowOffset: { width: 0, height: 3 },
                elevation: 6,
              }
            : null),
        }}
      >
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            toggleCheck(task.id);
          }}
          hitSlop={8}
          style={{
            width: 26,
            height: 26,
            borderRadius: 13,
            borderWidth: 2,
            borderColor: '#FFFFFF',
            backgroundColor: task.checked ? '#FFFFFF' : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {task.checked ? <Ionicons name="checkmark" size={16} color={pc.hex} /> : null}
        </Pressable>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text
            numberOfLines={2}
            style={{
              flexShrink: 1,
              color: '#FFFFFF',
              fontSize: 15,
              fontWeight: '700',
              textDecorationLine: task.checked ? 'line-through' : 'none',
              opacity: task.checked ? 0.78 : 1,
              fontFamily,
            }}
          >
            {task.title}
          </Text>
          <View
            style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              backgroundColor: PRIORITY_COLORS[task.priority],
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.6)',
            }}
          />
        </View>
        <Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 13, fontWeight: '700', fontFamily }}>
          {task.time}
        </Text>
      </Pressable>
    );
  };

  const sortedTasks = useMemo(() => {
    const list = [...todayTasks];
    switch (sortMode) {
      case 'created_asc':
        return list.sort((a, b) => a.createdAt - b.createdAt);
      case 'created_desc':
        return list.sort((a, b) => b.createdAt - a.createdAt);
      case 'time_asc':
        return list.sort((a, b) => parseTimeMinutes(a.time) - parseTimeMinutes(b.time));
      case 'time_desc':
        return list.sort((a, b) => parseTimeMinutes(b.time) - parseTimeMinutes(a.time));
      case 'prio_desc':
        return list.sort((a, b) => PRIO_RANK[b.priority] - PRIO_RANK[a.priority]);
      case 'prio_asc':
        return list.sort((a, b) => PRIO_RANK[a.priority] - PRIO_RANK[b.priority]);
      case 'checked_first':
        return list.sort((a, b) => Number(b.checked) - Number(a.checked));
      case 'unchecked_first':
        return list.sort((a, b) => Number(a.checked) - Number(b.checked));
      case 'random': {
        let s = randomSeed;
        const hash = (str: string) => {
          let h = s;
          for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 100000;
          return h;
        };
        return list.sort((a, b) => hash(a.id) - hash(b.id));
      }
      default:
        return list;
    }
  }, [todayTasks, sortMode, randomSeed]);

  const completedCount = todayTasks.filter((t) => t.checked).length;

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[S.section, { paddingBottom: 110 }]}
      >
        <BackButton label="Tools" />

        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, marginBottom: 14, fontFamily }}>
          To-Do List
        </Text>

        {/* Horizontal scrollable tab cards (Today, Completed, Incomplete) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 10, paddingBottom: 18 }}
        >
          {TAB_CARDS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                style={{
                  width: 118,
                  height: 82,
                  borderRadius: 16,
                  backgroundColor: tab.color,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: active ? 2.5 : 0,
                  borderColor: T.accent,
                  gap: 6,
                }}
              >
                <Ionicons name={tab.icon} size={24} color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800', fontFamily }}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {activeTab === 'today' ? (
          <>
            {/* Tasks header row: Tasks (x/y) + standalone Sort icon */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: T.text, fontFamily }}>
                  Tasks
                </Text>
                <Text style={{ fontSize: 15, fontWeight: '700', color: T.muted, fontFamily }}>
                  ({completedCount}/{todayTasks.length})
                </Text>
              </View>
              <Pressable
                onPress={() => setSortOpen(true)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Sort tasks"
              >
                <Ionicons name="swap-vertical-outline" size={22} color={T.text} />
              </Pressable>
            </View>

            {/* Task Cards */}
            {sortedTasks.length === 0 ? (
              <View style={{ alignItems: 'center', paddingTop: 56 }}>
                <Ionicons name="checkbox-outline" size={44} color={T.muted} />
                <Text style={{ color: T.muted, fontSize: 14, marginTop: 12, textAlign: 'center', fontFamily }}>
                  No tasks yet.{'\n'}Tap + to add your first task.
                </Text>
              </View>
            ) : (
              <View style={{ gap: 10 }}>
                {sortedTasks.map((task) => {
                  const pc = parseColor(task.color, T.accent);
                  return (
                    <Pressable
                      key={task.id}
                      onPress={() => handleCardPress(task)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: pc.hex,
                        borderRadius: 16,
                        paddingVertical: 13,
                        paddingHorizontal: 14,
                        gap: 12,
                        ...(pc.glow
                          ? {
                              borderWidth: 1.5,
                              borderColor: 'rgba(255,255,255,0.45)',
                              shadowColor: pc.hex,
                              shadowOpacity: 0.55,
                              shadowRadius: 10,
                              shadowOffset: { width: 0, height: 3 },
                              elevation: 6,
                            }
                          : null),
                      }}
                    >
                      {/* Big check circle */}
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation();
                          toggleCheck(task.id);
                        }}
                        hitSlop={8}
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 13,
                          borderWidth: 2,
                          borderColor: '#FFFFFF',
                          backgroundColor: task.checked ? '#FFFFFF' : 'transparent',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {task.checked ? (
                          <Ionicons name="checkmark" size={16} color={pc.hex} />
                        ) : null}
                      </Pressable>

                      {/* Task name + Priority dot */}
                      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Text
                          numberOfLines={2}
                          style={{
                            flexShrink: 1,
                            color: '#FFFFFF',
                            fontSize: 15,
                            fontWeight: '700',
                            textDecorationLine: task.checked ? 'line-through' : 'none',
                            opacity: task.checked ? 0.78 : 1,
                            fontFamily,
                          }}
                        >
                          {task.title}
                        </Text>
                        <View
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: 5,
                            backgroundColor: PRIORITY_COLORS[task.priority],
                            borderWidth: 1,
                            borderColor: 'rgba(255,255,255,0.6)',
                          }}
                        />
                      </View>

                      {/* Chosen time */}
                      <Text
                        style={{
                          color: 'rgba(255,255,255,0.92)',
                          fontSize: 13,
                          fontWeight: '700',
                          fontFamily,
                        }}
                      >
                        {task.time}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </>
        ) : activeTab === 'incomplete' ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: T.text, fontFamily }}>
                  Unchecked tasks
                </Text>
                <Text style={{ fontSize: 15, fontWeight: '700', color: T.muted, fontFamily }}>
                  ({pastIncomplete.length})
                </Text>
              </View>
              {pastIncomplete.length > 0 ? (
                <Pressable
                  onPress={() => deleteAllIn(pastIncomplete, 'unchecked tasks')}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel="Delete all unchecked tasks"
                >
                  <Ionicons name="trash-outline" size={21} color="#EF4444" />
                </Pressable>
              ) : null}
            </View>
            {pastIncomplete.length === 0 ? (
              <View style={{ alignItems: 'center', paddingTop: 56 }}>
                <Ionicons name="ellipse-outline" size={44} color={T.muted} />
                <Text style={{ color: T.muted, fontSize: 14, marginTop: 12, textAlign: 'center', fontFamily }}>
                  No unchecked tasks from previous days.
                </Text>
              </View>
            ) : (
              <View style={{ gap: 10 }}>{pastIncomplete.map(renderTaskCard)}</View>
            )}
          </>
        ) : (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: T.text, fontFamily }}>
                  Completed tasks
                </Text>
                <Text style={{ fontSize: 15, fontWeight: '700', color: T.muted, fontFamily }}>
                  ({pastCompleted.length})
                </Text>
              </View>
              {pastCompleted.length > 0 ? (
                <Pressable
                  onPress={() => deleteAllIn(pastCompleted, 'completed tasks')}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel="Delete all completed tasks"
                >
                  <Ionicons name="trash-outline" size={21} color="#EF4444" />
                </Pressable>
              ) : null}
            </View>
            {pastCompleted.length === 0 ? (
              <View style={{ alignItems: 'center', paddingTop: 56 }}>
                <Ionicons name="checkmark-circle-outline" size={44} color={T.muted} />
                <Text style={{ color: T.muted, fontSize: 14, marginTop: 12, textAlign: 'center', fontFamily }}>
                  No completed tasks from previous days yet.
                </Text>
              </View>
            ) : (
              <View style={{ gap: 10 }}>{pastCompleted.map(renderTaskCard)}</View>
            )}
          </>
        )}
      </ScrollView>

      {/* Floating + Button (bottom right, matching Home screen) */}
      {activeTab === 'today' ? (
        <Pressable
          onPress={openCreate}
          accessibilityRole="button"
          accessibilityLabel="Add task"
          style={({ pressed }) => ({
            position: 'absolute',
            right: 20,
            bottom: 24,
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: T.buttonFill ?? T.accent,
            alignItems: 'center',
            justifyContent: 'center',
            elevation: 8,
            shadowColor: T.accent,
            shadowOpacity: 0.45,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 4 },
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Ionicons name="add" size={30} color={T.onAccent ?? '#FFFFFF'} />
        </Pressable>
      ) : null}

      {/* Sort Dialog */}
      <Modal
        visible={sortOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setSortOpen(false)}
      >
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 24 }]}
          onPress={() => setSortOpen(false)}
        >
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: T.card,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: T.border,
              padding: 18,
              maxHeight: '78%',
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: '800', color: T.text, marginBottom: 12, fontFamily }}>
              Sort tasks
            </Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {SORT_OPTIONS.map((opt) => {
                const active = sortMode === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => {
                      setSortMode(opt.id);
                      if (opt.id === 'random') setRandomSeed((s) => s + 1);
                      setSortOpen(false);
                    }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingVertical: 12,
                      paddingHorizontal: 12,
                      borderRadius: 12,
                      marginBottom: 6,
                      backgroundColor: active ? T.accent + '26' : T.cardLight,
                    }}
                  >
                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: T.text, fontFamily }}>
                        {opt.label}
                      </Text>
                      {opt.dots ? (
                        <View style={{ flexDirection: 'row', gap: 4 }}>
                          {opt.dots.map((d, i) => (
                            <View key={i} style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: d }} />
                          ))}
                        </View>
                      ) : null}
                    </View>
                    {active ? <Ionicons name="checkmark" size={18} color={T.accent} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Task Info Dialog (Double-Tap) */}
      <Modal
        visible={!!detailTask}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setDetailTask(null)}
      >
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 24 }]}
          onPress={() => setDetailTask(null)}
        >
          {detailTask ? (
            <Pressable
              onPress={() => {}}
              style={{
                backgroundColor: T.card,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: T.border,
                padding: 20,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: T.text, flex: 1, fontFamily }}>
                  {detailTask.title}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 8 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: PRIORITY_COLORS[detailTask.priority] }} />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: T.muted, fontFamily }}>
                    {PRIORITY_LABELS[detailTask.priority]}
                  </Text>
                </View>
              </View>
              <Text style={{ fontSize: 13, color: T.muted, marginBottom: 12, fontFamily }}>
                Time: {detailTask.time}
              </Text>
              <Text style={{ fontSize: 14, color: T.text, lineHeight: 20, marginBottom: 18, fontFamily }}>
                {detailTask.notes || 'No extra notes added.'}
              </Text>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Pressable
                  onPress={() => openEdit(detailTask)}
                  style={{
                    flex: 1,
                    backgroundColor: T.buttonFill ?? T.accent,
                    borderRadius: 12,
                    paddingVertical: 12,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: T.onAccent ?? '#FFFFFF', fontWeight: '800', fontSize: 14, fontFamily }}>Edit</Text>
                </Pressable>
                <Pressable
                  onPress={() => deleteTask(detailTask.id)}
                  style={{
                    flex: 1,
                    backgroundColor: '#EF4444',
                    borderRadius: 12,
                    paddingVertical: 12,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 14, fontFamily }}>Delete</Text>
                </Pressable>
              </View>
            </Pressable>
          ) : null}
        </Pressable>
      </Modal>

      {/* Create / Edit Task Modal (keyboard-safe) */}
      <Modal
        visible={formOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setFormOpen(false)}
      >
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
          <Pressable
            style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', padding: 20 }}
            onPress={() => setFormOpen(false)}
          >
            <Pressable
              onPress={() => {}}
              style={{
                backgroundColor: T.card,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: T.border,
                padding: 18,
                maxHeight: '85%',
                flexShrink: 1,
              }}
            >
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: T.text, marginBottom: 14, fontFamily }}>
                  {editingId ? 'Edit Task' : 'New Task'}
                </Text>

                <Text style={{ fontSize: 12, fontWeight: '700', color: T.muted, marginBottom: 6, fontFamily }}>
                  Task Name
                </Text>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Enter task name"
                  placeholderTextColor={T.muted}
                  style={{
                    backgroundColor: T.cardLight,
                    color: T.text,
                    borderRadius: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    fontSize: 14,
                    marginBottom: 12,
                    fontFamily,
                  }}
                />

                <Text style={{ fontSize: 12, fontWeight: '700', color: T.muted, marginBottom: 6, fontFamily }}>
                  Time
                </Text>
                <TextInput
                  value={time}
                  onChangeText={setTime}
                  placeholder="12:00"
                  placeholderTextColor={T.muted}
                  style={{
                    backgroundColor: T.cardLight,
                    color: T.text,
                    borderRadius: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    fontSize: 14,
                    marginBottom: 12,
                    fontFamily,
                  }}
                />

                <Text style={{ fontSize: 12, fontWeight: '700', color: T.muted, marginBottom: 6, fontFamily }}>
                  Notes
                </Text>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Extra details (not shown on card)"
                  placeholderTextColor={T.muted}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  style={{
                    backgroundColor: T.cardLight,
                    color: T.text,
                    borderRadius: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    fontSize: 14,
                    minHeight: 72,
                    marginBottom: 14,
                    fontFamily,
                  }}
                />

                <Text style={{ fontSize: 12, fontWeight: '700', color: T.muted, marginBottom: 8, fontFamily }}>
                  Priority
                </Text>
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
                  {(['high', 'medium', 'low'] as Priority[]).map((p) => {
                    const active = priority === p;
                    return (
                      <Pressable
                        key={p}
                        onPress={() => setPriority(p)}
                        style={{
                          flex: 1,
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          paddingVertical: 10,
                          borderRadius: 12,
                          backgroundColor: active ? T.accent + '26' : T.cardLight,
                          borderWidth: 1.5,
                          borderColor: active ? T.accent : 'transparent',
                        }}
                      >
                        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: PRIORITY_COLORS[p] }} />
                        <Text style={{ color: T.text, fontSize: 12, fontWeight: '700', fontFamily }}>
                          {PRIORITY_LABELS[p]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={{ fontSize: 12, fontWeight: '700', color: T.muted, marginBottom: 8, fontFamily }}>
                  Solid Colors
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  {SOLID_COLORS.map((hex) => {
                    const active = color === hex;
                    return (
                      <Pressable
                        key={hex}
                        onPress={() => setColor(hex)}
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 15,
                          backgroundColor: hex,
                          borderWidth: active ? 2.5 : 0,
                          borderColor: '#FFFFFF',
                        }}
                      />
                    );
                  })}
                </View>

                <Text style={{ fontSize: 12, fontWeight: '700', color: T.muted, marginBottom: 8, fontFamily }}>
                  Solid Glow Colors
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
                  {GLOW_COLORS.map((gc) => {
                    const hex = gc.slice(5);
                    const active = color === gc;
                    return (
                      <Pressable
                        key={gc}
                        onPress={() => setColor(gc)}
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 15,
                          backgroundColor: hex,
                          borderWidth: active ? 2.5 : 1.5,
                          borderColor: active ? '#FFFFFF' : 'rgba(255,255,255,0.45)',
                        }}
                      />
                    );
                  })}
                </View>

                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Pressable
                    onPress={() => setFormOpen(false)}
                    style={{
                      flex: 1,
                      backgroundColor: T.cardLight,
                      borderRadius: 12,
                      paddingVertical: 12,
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{ color: T.text, fontWeight: '700', fontSize: 14, fontFamily }}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    onPress={saveTask}
                    style={{
                      flex: 1,
                      backgroundColor: T.buttonFill ?? T.accent,
                      borderRadius: 12,
                      paddingVertical: 12,
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{ color: T.onAccent ?? '#FFFFFF', fontWeight: '800', fontSize: 14, fontFamily }}>
                      {editingId ? 'Save' : 'Add Task'}
                    </Text>
                  </Pressable>
                </View>
              </ScrollView>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

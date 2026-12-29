// Analytics: reading time, streak, notes and progress, Home folder ring, minutes charts.
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, G, Rect, Text as SvgText } from 'react-native-svg';

import { useTheme } from '@/theme/styles';
import { SectionHeader } from '@/components/ui';
import { Ink, Surface, useLook } from '@/components/Surface';
import { dayKey, readActivity } from '@/lib/activity';
import { CATEGORIES, SECTIONS, rootIdOf } from '@/lib/catalog';
import { colorFor, useCardPrefs } from '@/lib/cardPrefs';
import { parseColor } from '@/lib/palette';
import { useProgress } from '@/lib/progress';

const DONE_AT = 95; // percent read that counts as completed
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Note id -> the Home folder it sits under.
const NOTE_FOLDER = new Map<string, string>();
for (const s of Object.values(SECTIONS)) {
  for (const i of s.items) if (i.kind === 'note') NOTE_FOLDER.set(i.id, rootIdOf(s.id));
}

const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
const duration = (sec: number) => {
  const m = Math.floor(sec / 60);
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;
};

function Kpi({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  const look = useLook('card');
  return (
    <Surface style={{ width: '48%', padding: 16, minHeight: 108 }}>
      <Ionicons name={icon} size={20} color={look.fg} />
      <Ink style={{ fontSize: 22, fontWeight: '900', marginTop: 12 }}>{value}</Ink>
      <Ink muted style={{ fontSize: 12, marginTop: 2 }}>{label}</Ink>
    </Surface>
  );
}

function Bars({ title, data }: { title: string; data: { label: string; value: number }[] }) {
  const { S } = useTheme();
  const { T } = S;
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <>
      <SectionHeader>{title}</SectionHeader>
      <View style={{ backgroundColor: T.card, borderRadius: 20, padding: 16, marginBottom: 16 }}>
        <Svg width="100%" height={140} viewBox={`0 0 ${data.length * 44} 140`}>
          {data.map((d, i) => {
            const x = i * 44 + 22;
            const h = d.value === 0 ? 8 : Math.max(16, (d.value / max) * 86);
            return (
              <G key={i}>
                <SvgText x={x} y={106 - h} fontSize="10" fontWeight="700" fill={d.value ? T.text : T.muted} textAnchor="middle">{d.value}</SvgText>
                <Rect x={x - 10} y={112 - h} width={20} height={h} rx={10} fill={d.value ? T.accent : T.cardLight} />
                <SvgText x={x} y={132} fontSize="11" fontWeight="700" fill={T.muted} textAnchor="middle">{d.label}</SvgText>
              </G>
            );
          })}
        </Svg>
      </View>
    </>
  );
}

export default function AnalyticsScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const { records } = useProgress();
  const prefs = useCardPrefs();
  const [activity, setActivity] = useState<{ total: number; days: string[]; daily: Record<string, number> }>({ total: 0, days: [], daily: {} });

  useFocusEffect(useCallback(() => { void readActivity().then(setActivity).catch(() => {}); }, []));

  const { daily, total } = activity;
  const opened = Object.keys(records).filter((id) => NOTE_FOLDER.has(id));
  const completed = opened.filter((id) => records[id].progress >= DONE_AT).length;
  const average = (ids: string[]) => ids.length ? Math.round(ids.reduce((s, id) => s + records[id].progress, 0) / ids.length) : 0;

  // Streak: days in a row with a note read. Today not read yet does not break it.
  const active = new Set(activity.days);
  let streak = 0;
  for (let i = active.has(dayKey()) ? 0 : 1; active.has(dayKey(daysAgo(i))); i++) streak++;

  // Folder colours are read the same way as the Home tiles, so a colour change shows here too.
  const folders = CATEGORIES.map((c) => {
    const ids = opened.filter((id) => NOTE_FOLDER.get(id) === c.id);
    const { hex, glow } = parseColor(colorFor(prefs, c.id), T.cardFill ?? T.accent);
    return { id: c.id, name: c.title, color: hex, glow, count: ids.length, avg: average(ids) };
  }).filter((f) => f.count > 0);

  const seconds = (d: Date) => daily[dayKey(d)] ?? 0;
  const minutes = (sec: number) => Math.floor(sec / 60);
  const today = new Date();
  const week = WEEKDAYS.map((label, i) => ({ label, value: minutes(seconds(daysAgo(today.getDay() - i))) }));
  const weeks = [3, 2, 1, 0].map((w, i) => ({
    label: `W${i + 1}`,
    value: minutes(Array.from({ length: 7 }, (_, d) => seconds(daysAgo(w * 7 + d))).reduce((a, b) => a + b, 0)),
  }));
  const months = [5, 4, 3, 2, 1, 0].map((back) => {
    const d = new Date(today.getFullYear(), today.getMonth() - back, 1);
    const prefix = dayKey(d).slice(0, 7);
    const sum = Object.entries(daily).reduce((s, [k, v]) => (k.startsWith(prefix) ? s + v : s), 0);
    return { label: MONTHS[d.getMonth()], value: minutes(sum) };
  });

  const size = 156, stroke = 20, r = (size - stroke) / 2, around = 2 * Math.PI * r;
  let offset = 0;

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.5, fontFamily }}>Analytics</Text>
        <Text style={{ fontSize: 13, color: T.muted, marginTop: 4, marginBottom: 16, fontFamily }}>Your study activity at a glance.</Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <Kpi icon="time-outline" label="Reading time" value={duration(total)} />
          <Kpi icon="flame-outline" label="Day streak" value={`${streak}d`} />
          <Kpi icon="book-outline" label="Notes opened" value={String(opened.length)} />
          <Kpi icon="checkmark-done-outline" label="Notes completed" value={String(completed)} />
          <Kpi icon="trending-up-outline" label="Average progress" value={`${average(opened)}%`} />
          <Kpi icon="today-outline" label="Read today" value={duration(seconds(today))} />
        </View>

        <SectionHeader>Opened notes by folder</SectionHeader>
        <View style={{ backgroundColor: T.card, borderRadius: 20, padding: 20, marginBottom: 16, alignItems: 'center' }}>
          <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={size} height={size}>
              <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
                <Circle cx={size / 2} cy={size / 2} r={r} stroke={T.cardLight} strokeWidth={stroke} fill="none" />
                {folders.map((f) => {
                  const len = (f.count / opened.length) * around;
                  const arc = { cx: size / 2, cy: size / 2, r, stroke: f.color, fill: 'none', strokeDasharray: `${len} ${around - len}`, strokeDashoffset: -offset };
                  offset += len;
                  return (
                    <G key={f.id}>
                      {f.glow ? <Circle {...arc} strokeWidth={stroke + 8} strokeOpacity={0.35} /> : null}
                      <Circle {...arc} strokeWidth={stroke} />
                    </G>
                  );
                })}
              </G>
            </Svg>
            <View style={{ position: 'absolute', alignItems: 'center' }}>
              <Text style={{ fontSize: 32, fontWeight: '900', color: T.text, fontFamily }}>{opened.length}</Text>
              <Text style={{ fontSize: 11, fontWeight: '700', color: T.muted, fontFamily }}>notes</Text>
            </View>
          </View>
          <View style={{ alignSelf: 'stretch', marginTop: folders.length ? 16 : 0, gap: 10 }}>
            {folders.map((f) => (
              <View key={f.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: f.color }} />
                <Text numberOfLines={1} style={{ flex: 1, color: T.text, fontWeight: '700', fontSize: 13, fontFamily }}>{f.name}</Text>
                <Text style={{ color: T.muted, fontSize: 12, fontFamily }}>{f.count} · {f.avg}% read</Text>
              </View>
            ))}
          </View>
        </View>

        <Bars title="Minutes read this week" data={week} />
        <Bars title="Weekly minutes read" data={weeks} />
        <Bars title="Monthly minutes read" data={months} />
      </ScrollView>
    </SafeAreaView>
  );
}

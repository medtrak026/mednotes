// Builds a self-contained HTML study analytics report using the user's Profile card as the header
// and exports it via the native Share sheet (save to phone, email, WhatsApp, Drive, etc.).
import { Alert } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

import { dayKey, readActivity } from '@/lib/activity';
import { CATEGORIES, SECTIONS, rootIdOf } from '@/lib/catalog';
import type { UserProfile as Profile } from '@/hooks/useProfile';
import type { ReadRecord } from '@/lib/progress';

const DONE_AT = 95;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const NOTE_FOLDER = new Map<string, string>();
for (const s of Object.values(SECTIONS)) {
  for (const i of s.items) if (i.kind === 'note') NOTE_FOLDER.set(i.id, rootIdOf(s.id));
}

const esc = (s: string) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const duration = (sec: number) => {
  const m = Math.floor(sec / 60);
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;
};

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

export function buildAnalyticsHtml(
  profile: Profile,
  records: Record<string, ReadRecord>,
  activity: { total: number; days: string[]; daily: Record<string, number> },
): string {
  const { daily, total } = activity;
  const opened = Object.keys(records).filter((id) => NOTE_FOLDER.has(id));
  const completed = opened.filter((id) => (records[id]?.progress ?? 0) >= DONE_AT).length;
  const avg = (ids: string[]) =>
    ids.length ? Math.round(ids.reduce((s, id) => s + (records[id]?.progress ?? 0), 0) / ids.length) : 0;

  const active = new Set(activity.days);
  let streak = 0;
  for (let i = active.has(dayKey()) ? 0 : 1; active.has(dayKey(daysAgo(i))); i++) streak++;

  const today = new Date();
  const seconds = (d: Date) => daily[dayKey(d)] ?? 0;
  const minutes = (sec: number) => Math.floor(sec / 60);

  const folders = CATEGORIES.map((c) => {
    const ids = opened.filter((id) => NOTE_FOLDER.get(id) === c.id);
    return { name: c.title, count: ids.length, avg: avg(ids), color: c.color };
  }).filter((f) => f.count > 0);

  const week = WEEKDAYS.map((label, i) => ({
    label,
    value: minutes(seconds(daysAgo(today.getDay() - i))),
  }));
  const maxWeek = Math.max(1, ...week.map((w) => w.value));

  const months = [5, 4, 3, 2, 1, 0].map((back) => {
    const d = new Date(today.getFullYear(), today.getMonth() - back, 1);
    const prefix = dayKey(d).slice(0, 7);
    const sum = Object.entries(daily).reduce((s, [k, v]) => (k.startsWith(prefix) ? s + v : s), 0);
    return { label: MONTHS[d.getMonth()], value: minutes(sum) };
  });

  const tags = [profile.school, profile.level, profile.title].filter(Boolean);
  const generated = today.toLocaleString();

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>MedNotes Analytics Report</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0B1220; color: #F1F5F9; margin: 0; padding: 24px; }
  .wrap { max-width: 760px; margin: 0 auto; }
  .header { background: #131F35; border: 1px solid #24324D; border-radius: 18px; padding: 20px; margin-bottom: 18px; }
  .brand { font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #2DD4BF; font-weight: 700; margin-bottom: 8px; }
  h1 { margin: 0; font-size: 24px; }
  .sub { color: #94A3B8; font-size: 13px; margin-top: 4px; }
  .tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .tag { background: #1B3B52; color: #BEE3F8; border-radius: 999px; padding: 4px 10px; font-size: 12px; font-weight: 600; }
  .kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 18px; }
  .kpi { background: #131F35; border: 1px solid #24324D; border-radius: 16px; padding: 14px; }
  .kpi .v { font-size: 22px; font-weight: 800; color: #FFFFFF; }
  .kpi .l { font-size: 12px; color: #94A3B8; margin-top: 4px; }
  .card { background: #131F35; border: 1px solid #24324D; border-radius: 16px; padding: 18px; margin-bottom: 16px; }
  h2 { font-size: 15px; margin: 0 0 12px; color: #E2E8F0; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { text-align: left; padding: 8px 6px; border-bottom: 1px solid #24324D; }
  th { color: #94A3B8; font-weight: 600; }
  .bar-bg { background: #1E293B; border-radius: 999px; height: 10px; overflow: hidden; }
  .bar-fill { height: 10px; border-radius: 999px; background: #14B8A6; }
  .footer { text-align: center; color: #64748B; font-size: 12px; margin-top: 18px; }
  @media (max-width: 560px) { .kpis { grid-template-columns: repeat(2, 1fr); } }
</style>
</head>
<body>
<div class="wrap">
  <div class="header">
    <div class="brand">MedNotes · Study Analytics Report</div>
    <h1>${esc(profile.name || 'Your Profile')}</h1>
    <div class="sub">${esc(profile.email || 'No email set')}${profile.phone ? ' · ' + esc(profile.phone) : ''}</div>
    ${tags.length ? `<div class="tags">${tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
    <div class="sub" style="margin-top:10px;">Generated: ${esc(generated)}</div>
  </div>

  <div class="kpis">
    <div class="kpi"><div class="v">${duration(total)}</div><div class="l">Total Reading Time</div></div>
    <div class="kpi"><div class="v">${streak}d</div><div class="l">Day Streak</div></div>
    <div class="kpi"><div class="v">${opened.length}</div><div class="l">Notes Opened</div></div>
    <div class="kpi"><div class="v">${completed}</div><div class="l">Notes Completed</div></div>
    <div class="kpi"><div class="v">${avg(opened)}%</div><div class="l">Average Progress</div></div>
    <div class="kpi"><div class="v">${duration(seconds(today))}</div><div class="l">Read Today</div></div>
  </div>

  <div class="card">
    <h2>Opened Notes by Folder</h2>
    ${folders.length === 0 ? '<div class="sub">No notes opened yet.</div>' : `
      <table>
        <thead><tr><th>Folder</th><th>Notes</th><th>Avg. Progress</th></tr></thead>
        <tbody>
          ${folders.map((f) => `<tr><td>${esc(f.name)}</td><td>${f.count}</td><td>${f.avg}%</td></tr>`).join('')}
        </tbody>
      </table>
    `}
  </div>

  <div class="card">
    <h2>Minutes Read This Week</h2>
    <table>
      <tbody>
        ${week.map((w) => `
          <tr>
            <td style="width:48px;">${esc(w.label)}</td>
            <td><div class="bar-bg"><div class="bar-fill" style="width:${Math.round((w.value / maxWeek) * 100)}%;"></div></div></td>
            <td style="width:52px;text-align:right;">${w.value}m</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

  <div class="card">
    <h2>Monthly Minutes Read (Last 6 Months)</h2>
    <table>
      <thead><tr><th>Month</th><th style="text-align:right;">Minutes</th></tr></thead>
      <tbody>
        ${months.map((m) => `<tr><td>${esc(m.label)}</td><td style="text-align:right;">${m.value}m</td></tr>`).join('')}
      </tbody>
    </table>
  </div>

  <div class="footer">MedNotes v1.0.0 · Built for Medical Students</div>
</div>
</body>
</html>`;
}

export async function exportAnalyticsReport(profile: Profile, records: Record<string, ReadRecord>) {
  try {
    const activity = await readActivity();
    const html = buildAnalyticsHtml(profile, records, activity);
    const filename = `mednotes-analytics-${dayKey()}.html`;
    const uri = `${FileSystem.cacheDirectory ?? FileSystem.documentDirectory}${filename}`;
    await FileSystem.writeAsStringAsync(uri, html, { encoding: FileSystem.EncodingType.UTF8 });

    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      Alert.alert('Report created', `Saved to ${filename}`);
      return;
    }
    await Sharing.shareAsync(uri, {
      mimeType: 'text/html',
      dialogTitle: 'Export MedNotes Analytics Report',
      UTI: 'public.html',
    });
  } catch (e: any) {
    Alert.alert('Export failed', e?.message || 'Could not export analytics report.');
  }
}

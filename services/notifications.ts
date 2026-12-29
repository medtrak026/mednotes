// services/notifications.ts
//
// Unified reminder scheduler (normal notifications + alarm mode) for MedNotes.
// Also maintains a persistent list of scheduled reminders/alarms that auto-clears
// items 24 hours after they fire, and routes incoming alarms straight to /sub/alarm.

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import {
  type ReminderMode,
  cancelAllNativeAlarms,
  cancelNativeAlarm,
  scheduleNativeAlarm,
} from './alarms';

export type { ReminderMode } from './alarms';

export interface ReminderPrefs {
  enabled: boolean;
  reminderMode: ReminderMode;
  hour: number;
  minute: number;
  /** Optional 1=Sun..7=Sat weekdays; empty/undefined means daily. */
  weekdays?: number[];
}

export interface ReminderSpec {
  id: string;
  title: string;
  body: string;
  hour: number;
  minute: number;
  /** 1=Sun..7=Sat for weekly triggers; omit for daily. */
  weekday?: number;
  mode?: ReminderMode;
  /** Set for a one-time reminder (epoch ms). */
  fireAtMs?: number;
  color?: string;
  data?: Record<string, unknown>;
}

export interface ScheduledReminderItem {
  id: string;
  notificationId?: string;
  title: string;
  message: string;
  mode: ReminderMode;
  fireAt: number; // epoch ms when it fires (or next scheduled time)
  createdAt: number;
  repeating?: 'daily';
}

const REMINDER_MAP_KEY = '@mednotes_reminder_map_v1';
const SCHEDULED_ITEMS_KEY = '@mednotes_scheduled_items_v1';
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
const STRONG_VIBRATION = [0, 400, 200, 400];

const REMINDER_CATEGORY = 'app-reminder-actions';
const MARK_DONE_ACTION_ID = 'mark-done';
const SNOOZE_ACTION_ID = 'snooze-10';
const DISMISS_ACTION_ID = 'dismiss';
const SNOOZE_MINUTES = 10;

export interface NotifPrefs {
  enabled: boolean;
  alarmsEnabled: boolean;
  sound: boolean;
  vibrate: boolean;
  dailyDigest: boolean;
}

export const NOTIF_PREFS_KEY = 'mednotes:notificationPrefs:v1';
export const DEFAULT_NOTIF_PREFS: NotifPrefs = { enabled: true, alarmsEnabled: true, sound: true, vibrate: true, dailyDigest: false };

export async function getNotifPrefs(): Promise<NotifPrefs> {
  try {
    const raw = await AsyncStorage.getItem(NOTIF_PREFS_KEY);
    return { ...DEFAULT_NOTIF_PREFS, ...(raw ? JSON.parse(raw) : {}) };
  } catch {
    return DEFAULT_NOTIF_PREFS;
  }
}

// Android fixes a channel's sound and vibration when it is created, so each combination has its own channel.
const reminderChannel = (p: NotifPrefs) => (p.sound && p.vibrate ? 'default' : `reminders-s${Number(p.sound)}v${Number(p.vibrate)}`);

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: (await getNotifPrefs()).sound,
    shouldSetBadge: false,
  }),
});

export async function getScheduledItems(): Promise<ScheduledReminderItem[]> {
  try {
    const raw = await AsyncStorage.getItem(SCHEDULED_ITEMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ScheduledReminderItem[];
    const now = Date.now();
    // Auto-clear one-off items that fired more than 24 hours ago.
    const kept = parsed.filter((item) => {
      if (item.repeating === 'daily') return true;
      return now - item.fireAt < TWENTY_FOUR_HOURS_MS;
    });
    if (kept.length !== parsed.length) {
      await AsyncStorage.setItem(SCHEDULED_ITEMS_KEY, JSON.stringify(kept)).catch(() => {});
    }
    return kept.sort((a, b) => a.fireAt - b.fireAt);
  } catch {
    return [];
  }
}

export async function saveScheduledItem(item: ScheduledReminderItem): Promise<void> {
  const existing = await getScheduledItems();
  const next = [...existing.filter((x) => x.id !== item.id), item];
  await AsyncStorage.setItem(SCHEDULED_ITEMS_KEY, JSON.stringify(next)).catch(() => {});
}

export async function removeScheduledItem(id: string): Promise<void> {
  const existing = await getScheduledItems();
  const target = existing.find((x) => x.id === id);
  if (target?.notificationId) {
    await Notifications.cancelScheduledNotificationAsync(target.notificationId).catch(() => {});
  } else if (target?.mode === 'alarm') {
    await cancelNativeAlarm(target.id);
  }
  const next = existing.filter((x) => x.id !== id);
  await AsyncStorage.setItem(SCHEDULED_ITEMS_KEY, JSON.stringify(next)).catch(() => {});
}

export async function clearAllScheduledItems(): Promise<void> {
  await AsyncStorage.removeItem(SCHEDULED_ITEMS_KEY).catch(() => {});
}

async function setupNotificationCategories(): Promise<void> {
  try {
    await Notifications.setNotificationCategoryAsync(REMINDER_CATEGORY, [
      {
        identifier: MARK_DONE_ACTION_ID,
        buttonTitle: 'Done',
        options: { opensAppToForeground: false },
      },
      {
        identifier: SNOOZE_ACTION_ID,
        buttonTitle: `Snooze ${SNOOZE_MINUTES}m`,
        options: { opensAppToForeground: false },
      },
      {
        identifier: DISMISS_ACTION_ID,
        buttonTitle: 'Dismiss',
        options: { opensAppToForeground: false, isDestructive: true },
      },
    ]);
  } catch {
    // Non-fatal on unsupported platforms (web / headless tests).
  }
}

export async function setupChannels(): Promise<void> {
  await setupNotificationCategories();
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync('default', {
    name: 'Reminders',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: STRONG_VIBRATION,
    enableVibrate: true,
    sound: 'default',
  });

  for (const [sound, vibrate] of [[false, false], [false, true], [true, false]]) {
    await Notifications.setNotificationChannelAsync(`reminders-s${Number(sound)}v${Number(vibrate)}`, {
      name: `Reminders (${sound ? 'sound' : 'silent'}${vibrate ? ', vibrate' : ''})`,
      importance: Notifications.AndroidImportance.HIGH,
      enableVibrate: vibrate,
      vibrationPattern: vibrate ? STRONG_VIBRATION : null,
      sound: sound ? 'default' : null,
    });
  }

  await Notifications.setNotificationChannelAsync('alarm', {
    name: 'Alarms',
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: STRONG_VIBRATION,
    enableVibrate: true,
    bypassDnd: true,
    sound: 'default',
    lightColor: '#EF4444',
  });
}

async function handleSnoozeAction(original: Notifications.NotificationContent): Promise<void> {
  try {
    const channelId = original.data?.mode === 'alarm' ? 'alarm' : reminderChannel(await getNotifPrefs());
    await Notifications.scheduleNotificationAsync({
      content: {
        title: original.title || 'Reminder',
        body: original.body || '',
        data: { ...(original.data || {}), snoozed: true },
        sound: 'default',
        categoryIdentifier: REMINDER_CATEGORY,
        ...(Platform.OS === 'android' ? { channelId } : {}),
      },
      trigger: {
        type: SchedulableTriggerInputTypes.DATE,
        date: new Date(Date.now() + SNOOZE_MINUTES * 60_000),
        channelId,
      },
    });
  } catch {
    // Best-effort snooze.
  }
}

export function attachNotificationActionHandler(
  onOpenAlarm?: (payload: { title?: string; message?: string }) => void,
) {
  // Foreground arrival: if it's an alarm, immediately show the full-screen Alarm UI.
  const recvSub = Notifications.addNotificationReceivedListener((notification) => {
    const content = notification.request.content;
    if (content.data?.mode === 'alarm' && onOpenAlarm) {
      onOpenAlarm({
        title: content.title || 'MedNotes Alarm',
        message: String(content.data?.message || content.body || ''),
      });
    }
  });

  // User tapped the notification/alarm banner from background or lock screen.
  const respSub = Notifications.addNotificationResponseReceivedListener(async (response) => {
    const content = response.notification.request.content;
    if (response.actionIdentifier === SNOOZE_ACTION_ID) {
      await handleSnoozeAction(content);
      return;
    }
    if (response.actionIdentifier === MARK_DONE_ACTION_ID || response.actionIdentifier === DISMISS_ACTION_ID) {
      return;
    }
    if (content.data?.mode === 'alarm' && onOpenAlarm) {
      onOpenAlarm({
        title: content.title || 'MedNotes Alarm',
        message: String(content.data?.message || content.body || ''),
      });
    }
  });

  return {
    remove: () => {
      recvSub.remove();
      respSub.remove();
    },
  };
}

export async function ensurePermission(): Promise<boolean> {
  const { status } = await Notifications.getPermissionsAsync();
  if (status === 'granted') return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.status === 'granted';
}

type ReminderEntry = { id: string; channel: ReminderMode };
type ReminderMap = Record<string, ReminderEntry[]>;

async function readMap(): Promise<ReminderMap> {
  try {
    const raw = await AsyncStorage.getItem(REMINDER_MAP_KEY);
    return raw ? (JSON.parse(raw) as ReminderMap) : {};
  } catch {
    return {};
  }
}

async function writeMap(map: ReminderMap): Promise<void> {
  try {
    await AsyncStorage.setItem(REMINDER_MAP_KEY, JSON.stringify(map));
  } catch {
    // Best-effort persistence.
  }
}

export async function scheduleReminder(spec: ReminderSpec): Promise<ReminderEntry | null> {
  const mode: ReminderMode = spec.mode ?? 'notification';

  const prefs = await getNotifPrefs();
  if (mode === 'alarm' ? !prefs.alarmsEnabled : !prefs.enabled) return null; // switched off in Notifications
  await setupChannels();
  if (!(await ensurePermission())) return null;

  // Try the native alarm first when mode === 'alarm'.
  if (mode === 'alarm') {
    const alarmId = await scheduleNativeAlarm({
      id: spec.id,
      drugId: spec.id,
      title: spec.title,
      body: spec.body,
      hour: spec.hour,
      minute: spec.minute,
      weekday: spec.weekday,
      fireAtMs: spec.fireAtMs,
      color: spec.color,
      data: { ...(spec.data || {}), mode },
    });
    if (alarmId) return { id: alarmId, channel: 'alarm' };
  }

  const channelId = mode === 'alarm' ? 'alarm' : reminderChannel(prefs);
  const trigger =
    spec.fireAtMs !== undefined
      ? { type: SchedulableTriggerInputTypes.DATE as const, date: new Date(spec.fireAtMs), channelId }
      : spec.weekday !== undefined
      ? {
          type: SchedulableTriggerInputTypes.WEEKLY as const,
          weekday: spec.weekday,
          hour: spec.hour,
          minute: spec.minute,
          channelId,
        }
      : {
          type: SchedulableTriggerInputTypes.DAILY as const,
          hour: spec.hour,
          minute: spec.minute,
          channelId,
        };

  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: spec.title,
        body: spec.body,
        data: { ...(spec.data || {}), mode },
        sound: mode === 'alarm' || prefs.sound ? 'default' : false,
        categoryIdentifier: REMINDER_CATEGORY,
        ...(Platform.OS === 'android' ? { channelId } : {}),
      },
      trigger,
    });
    return { id, channel: 'notification' };
  } catch {
    return null;
  }
}

export async function cancelRemindersForKey(key: string): Promise<void> {
  const map = await readMap();
  const entries = map[key] || [];
  await Promise.all(
    entries.map((entry) =>
      entry.channel === 'alarm'
        ? cancelNativeAlarm(entry.id)
        : Notifications.cancelScheduledNotificationAsync(entry.id).catch(() => {}),
    ),
  );
  delete map[key];
  await writeMap(map);
}

export async function cancelAll(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
  await cancelAllNativeAlarms();
  await writeMap({});
  await clearAllScheduledItems();
}

/** Re-creates pending notifications so a new sound or vibration choice applies to them too. */
export async function reschedulePendingNotifications(): Promise<void> {
  for (const item of await getScheduledItems()) {
    if (item.mode !== 'notification' || (item.repeating !== 'daily' && item.fireAt <= Date.now())) continue;
    if (item.notificationId) await Notifications.cancelScheduledNotificationAsync(item.notificationId).catch(() => {});
    const at = new Date(item.fireAt);
    const result = await scheduleReminder({
      id: item.id, title: item.title, body: item.message, mode: item.mode,
      hour: at.getHours(), minute: at.getMinutes(),
      fireAtMs: item.repeating === 'daily' ? undefined : item.fireAt,
      data: { message: item.message },
    });
    if (result) await saveScheduledItem({ ...item, notificationId: result.id });
  }
}

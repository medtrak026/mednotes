// services/alarms.ts
//
// Platform adapter for ALARM-MODE medication reminders.
//
// Architecture:
//   • One single scheduler (services/notifications.ts) calculates WHAT and WHEN
//     to fire (slots, frequencies, pre-dose offsets, acute/chronic course end).
//   • When reminderMode === 'alarm', it routes the trigger here:
//       - Android: Delegates to NativeModules.AlarmModule (if linked in a
//         custom dev build / EAS build) which uses AlarmManager.setAlarmClock()
//         for exact firing from Doze, plus a foreground service looping audio on
//         STREAM_ALARM and a full-screen lock-screen intent UI.
//         If the native module is absent (Expo Go / web) OR exact-alarm /
//         full-screen-intent permission is denied, returns null so the caller
//         automatically falls back to a standard notification.
//       - iOS: Third-party apps cannot pop a full-screen UI over the lock
//         screen or loop audio past 30s. Returns null so the unified scheduler
//         uses a high-priority banner/lock-screen card with interactive actions
//         (Mark Taken / Snooze 10m / Dismiss), and sets interruptionLevel to
//         'critical' when Critical Alerts entitlement is granted (otherwise
//         'timeSensitive').

import { Linking, Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';

export type ReminderMode = 'notification' | 'alarm';

export interface AlarmPermissions {
  /** Android 12+ SCHEDULE_EXACT_ALARM / USE_EXACT_ALARM */
  exactAlarm: boolean;
  /** Android 14+ USE_FULL_SCREEN_INTENT */
  fullScreenIntent: boolean;
  /** Whether the native Android AlarmModule is compiled into this build */
  nativeModuleAvailable: boolean;
  /** iOS Critical Alerts entitlement (requires Apple approval) */
  iosCriticalAlerts: boolean;
}

export interface AlarmSpec {
  id: string;
  drugId: string;
  slotTime?: string;
  title: string;
  body: string;
  hour: number;
  minute: number;
  /** 1=Sun..7=Sat (matches expo-notifications) for WEEKLY triggers */
  weekday?: number;
  /** 1..31 for MONTHLY triggers */
  day?: number;
  /** Epoch ms for one-shot DATE triggers */
  fireAtMs?: number;
  soundName?: string;
  /** Background colour of the Android alarm page */
  color?: string;
  data?: Record<string, unknown>;
}

interface NativeAlarmBridge {
  requestAuthorization?: () => Promise<boolean>;
  getPermissions?: () => Promise<Partial<AlarmPermissions>>;
  openExactAlarmSettings?: () => Promise<void>;
  openFullScreenIntentSettings?: () => Promise<void>;
  scheduleAlarm?: (spec: AlarmSpec) => Promise<string | null>;
  cancelAlarm?: (id: string) => Promise<void>;
  cancelAllAlarms?: () => Promise<void>;
}

function getNativeAlarmModule(): NativeAlarmBridge | null {
  return requireOptionalNativeModule<NativeAlarmBridge>('MedAlarm');
}

export async function getAlarmPermissions(): Promise<AlarmPermissions> {
  const mod = getNativeAlarmModule();
  let res: Partial<AlarmPermissions> = {};
  try {
    res = (await mod?.getPermissions?.()) ?? {};
  } catch {}
  return {
    exactAlarm: Boolean(res.exactAlarm),
    fullScreenIntent: Boolean(res.fullScreenIntent),
    nativeModuleAvailable: mod !== null,
    iosCriticalAlerts: false,
  };
}

/** iOS shows its permission prompt; Android opens the settings page that is missing. */
export async function requestAlarmPermission(): Promise<void> {
  try {
    if (Platform.OS === 'ios') {
      await getNativeAlarmModule()?.requestAuthorization?.();
      return;
    }
    const p = await getAlarmPermissions();
    if (!p.nativeModuleAvailable) return;
    if (!p.exactAlarm) await openAlarmPermissionSettings('exactAlarm');
    else if (!p.fullScreenIntent) await openAlarmPermissionSettings('fullScreenIntent');
  } catch {}
}

export async function openAlarmPermissionSettings(
  target: 'exactAlarm' | 'fullScreenIntent' = 'exactAlarm',
): Promise<void> {
  if (Platform.OS !== 'android') {
    await Linking.openSettings().catch(() => {});
    return;
  }
  const mod = getNativeAlarmModule();
  try {
    if (target === 'fullScreenIntent' && mod?.openFullScreenIntentSettings) {
      await mod.openFullScreenIntentSettings();
      return;
    }
    if (target === 'exactAlarm' && mod?.openExactAlarmSettings) {
      await mod.openExactAlarmSettings();
      return;
    }
  } catch {
    // Fall through to app settings
  }
  await Linking.openSettings().catch(() => {});
}

/**
 * Schedule an exact repeating/one-shot alarm on Android via native AlarmModule.
 * Returns the alarm ID if scheduled natively, or null if unsupported/denied
 * (caller should fall back to expo-notifications).
 */
export async function scheduleNativeAlarm(spec: AlarmSpec): Promise<string | null> {
  const mod = getNativeAlarmModule();
  if (!mod?.scheduleAlarm) return null;
  try {
    return await mod.scheduleAlarm(spec);
  } catch {
    return null;
  }
}

export async function cancelNativeAlarm(id: string): Promise<void> {
  const mod = getNativeAlarmModule();
  if (!mod?.cancelAlarm) return;
  try {
    await mod.cancelAlarm(id);
  } catch {
    // Best-effort cleanup
  }
}

export async function cancelAllNativeAlarms(): Promise<void> {
  const mod = getNativeAlarmModule();
  if (!mod?.cancelAllAlarms) return;
  try {
    await mod.cancelAllAlarms();
  } catch {
    // Best-effort cleanup
  }
}

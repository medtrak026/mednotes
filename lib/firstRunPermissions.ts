// Asks for everything reminders and alarms need, once, on the first launch.
// Photos need no permission: the profile picture comes from Android's own picker.
import { Alert, AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAlarmPermissions, openAlarmPermissionSettings, requestAlarmPermission } from '@/services/alarms';
import { ensurePermission, setupChannels } from '@/services/notifications';

const KEY = 'mednotes:permissionsAsked:v1';

// Resolves when the person is back from a settings page (or after a moment, if none opened).
const backInApp = () => new Promise<void>((resolve) => {
  let left = false;
  const done = () => { sub.remove(); clearTimeout(timer); resolve(); };
  const sub = AppState.addEventListener('change', (s) => { if (s !== 'active') { left = true; clearTimeout(timer); } else if (left) done(); });
  const timer = setTimeout(done, 1500);
});

const ask = (title: string, message: string) => new Promise<boolean>((resolve) => {
  Alert.alert(title, message, [
    { text: 'Not now', style: 'cancel', onPress: () => resolve(false) },
    { text: 'Continue', onPress: () => resolve(true) },
  ], { cancelable: false });
});

let running = false;
export async function requestFirstRunPermissions() {
  if (running) return;
  running = true;
  try {
    if (await AsyncStorage.getItem(KEY)) return;
    await setupChannels(); // Android 13+ only shows the prompt once a channel exists
    await ensurePermission();
    if (Platform.OS === 'ios') {
      await requestAlarmPermission();
    } else {
      for (const [field, title, message] of [
        ['exactAlarm', 'Allow alarms', 'So study alarms ring exactly on time, turn on "Alarms & reminders" for MedNotes on the next screen.'],
        ['fullScreenIntent', 'Allow full-screen alarms', 'So an alarm can show over your lock screen, allow full-screen notifications on the next screen.'],
      ] as const) {
        const p = await getAlarmPermissions();
        if (!p.nativeModuleAvailable || p[field]) continue;
        if (!(await ask(title, message))) continue;
        const returned = backInApp();
        await openAlarmPermissionSettings(field);
        await returned;
      }
    }
    await AsyncStorage.setItem(KEY, '1');
  } catch {
    // Never block the app over a permission.
  } finally {
    running = false;
  }
}

// The earlier reminders screen scheduled a daily reminder that the new list cannot show.
export async function removeOldReminder() {
  const OLD = '@mednotes_reminder_prefs_v1';
  if (!(await AsyncStorage.getItem(OLD))) return;
  const { cancelAll } = await import('@/services/notifications');
  await cancelAll();
  await AsyncStorage.removeItem(OLD);
}

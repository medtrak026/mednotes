// app/sub/notifications.tsx
// UI for the alarm and notifications system in MedNotes.
// Allow Notifications and Allow Alarms are independently toggleable.
// Daily Study Digest schedules a repeating 6:00 AM notification.
// Actions links to Create Reminder, Preview Alarm Screen, and Scheduled Reminders & Alarms.

import { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

import { useTheme } from '@/theme/styles';
import { TileGroup } from '@/components/Surface';
import { BackButton, SettingsRow, SectionHeader, Toggle } from '@/components/ui';
import { cancelAllNativeAlarms, requestAlarmPermission } from '@/services/alarms';
import {
  DEFAULT_NOTIF_PREFS as DEFAULT_PREFS, NOTIF_PREFS_KEY as PREF_KEY, type NotifPrefs,
  clearAllScheduledItems, getScheduledItems, reschedulePendingNotifications, saveScheduledItem, scheduleReminder, removeScheduledItem,
} from '@/services/notifications';

export default function NotificationsScreen() {
  const router = useRouter();
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const [prefs, setPrefs] = useState<NotifPrefs>(DEFAULT_PREFS);

  useEffect(() => {
    void AsyncStorage.getItem(PREF_KEY).then((raw) => {
      if (raw) {
        try {
          setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(raw) });
        } catch {}
      }
    });
  }, []);

  // Saved before anything is scheduled, because the scheduler reads these choices.
  const update = async (patch: Partial<NotifPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    await AsyncStorage.setItem(PREF_KEY, JSON.stringify(next)).catch(() => {});
  };

  const removeAll = async (mode: 'alarm' | 'notification') => {
    for (const item of (await getScheduledItems()).filter((x) => x.mode === mode)) await removeScheduledItem(item.id);
  };

  const toggleNotifications = async (v: boolean) => {
    await update(v ? { enabled: true } : { enabled: false, dailyDigest: false });
    if (v) await Notifications.requestPermissionsAsync();
    else await removeAll('notification');
  };

  const toggleAlarms = async (v: boolean) => {
    await update({ alarmsEnabled: v });
    if (v) {
      await Notifications.requestPermissionsAsync();
      await requestAlarmPermission();
    } else {
      await removeAll('alarm');
      await cancelAllNativeAlarms();
    }
  };

  const changeAlert = async (patch: Partial<NotifPrefs>) => {
    await update(patch);
    await reschedulePendingNotifications();
  };

  const toggleDailyDigest = async (v: boolean) => {
    await update({ dailyDigest: v });
    try {
      await removeScheduledItem('daily-study-digest');
      if (!v) return;
      const message = 'Good morning! Time to review your notes in MedNotes.';
      const res = await scheduleReminder({ id: 'daily-study-digest', title: 'Daily Study Reminder', body: message, hour: 6, minute: 0, data: { message } });
      if (!res) {
        await update({ dailyDigest: false });
        Alert.alert('Permission needed', 'Allow notifications to enable the 6:00 AM daily study reminder.');
        return;
      }
      const nextSix = new Date();
      nextSix.setHours(6, 0, 0, 0);
      if (nextSix.getTime() <= Date.now()) nextSix.setDate(nextSix.getDate() + 1);
      await saveScheduledItem({
        id: 'daily-study-digest', notificationId: res.id, title: 'Daily Study Reminder', message,
        mode: 'notification', fireAt: nextSix.getTime(), createdAt: Date.now(), repeating: 'daily',
      });
      Alert.alert('Scheduled', 'Daily Study Digest is set for 6:00 AM every day.');
    } catch {
      await update({ dailyDigest: false });
    }
  };

  const handleClearAlarms = () => {
    Alert.alert(
      'Cancel all scheduled alarms?',
      'This will remove every pending note reminder and alarm.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelAllNativeAlarms?.();
              await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
              await clearAllScheduledItems();
              await update({ dailyDigest: false });
              Alert.alert('Cleared', 'All scheduled reminders and alarms have been cancelled.');
            } catch {
              Alert.alert('Done', 'Scheduled reminders cleared.');
            }
          },
        },
      ],
    );
  };

  const eitherOn = prefs.enabled || prefs.alarmsEnabled;

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton />

        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily }}>
          Notifications
        </Text>
        <Text style={{ fontSize: 13, color: T.muted, marginTop: 4, marginBottom: 16, fontFamily }}>
          Manage your note reminders, alarms, and alert preferences.
        </Text>

        <SectionHeader>Reminders &amp; Alarms</SectionHeader>
        <TileGroup>
          <SettingsRow
            icon="notifications-outline"
            label="Allow Notifications"
            value="Standard system alerts & banners"
            rightEl={
              <Toggle
                value={prefs.enabled}
                onChange={(v) => { void toggleNotifications(v); }}
              />
            }
          />
          <SettingsRow
            icon="alarm-outline"
            label="Allow Alarms"
            value="Full-screen alarm alerts"
            rightEl={
              <Toggle
                value={prefs.alarmsEnabled}
                onChange={(v) => { void toggleAlarms(v); }}
              />
            }
          />
          <SettingsRow
            icon="volume-high-outline"
            label="Alert Sound"
            value="Sound for reminders (alarms always ring)"
            rightEl={
              <Toggle
                value={prefs.sound}
                onChange={(v) => { void changeAlert({ sound: v }); }}
                disabled={!eitherOn}
              />
            }
          />
          <SettingsRow
            icon="phone-portrait-outline"
            label="Vibration"
            value="Vibration for reminders"
            rightEl={
              <Toggle
                value={prefs.vibrate}
                onChange={(v) => { void changeAlert({ vibrate: v }); }}
                disabled={!eitherOn}
              />
            }
          />
          <SettingsRow
            icon="calendar-outline"
            label="Daily Study Digest"
            value="Every day at 6:00 AM"
            rightEl={
              <Toggle
                value={prefs.dailyDigest}
                onChange={(v) => { void toggleDailyDigest(v); }}
                disabled={!prefs.enabled}
              />
            }
          />
        </TileGroup>

        <SectionHeader>Actions</SectionHeader>
        <TileGroup>
          <SettingsRow
            icon="add-circle-outline"
            label="Create Reminder"
            value="Schedule a custom message & time"
            onPress={() => router.push('/sub/create-reminder')}
          />
          <SettingsRow
            icon="alarm-outline"
            label="Preview Alarm Screen"
            value="Open the full-screen alarm UI"
            onPress={() => router.push('/sub/alarm')}
          />
          <SettingsRow
            icon="list-outline"
            label="Scheduled Reminders & Alarms"
            value="View active items (auto-clears after 24h)"
            onPress={() => router.push('/sub/scheduled-reminders')}
          />
          <SettingsRow
            icon="trash-outline"
            label="Clear Scheduled Alarms"
            value="Cancel all pending reminders"
            danger
            onPress={handleClearAlarms}
          />
        </TileGroup>
      </ScrollView>
    </SafeAreaView>
  );
}

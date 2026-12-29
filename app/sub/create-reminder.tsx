// app/sub/create-reminder.tsx
// Create a custom reminder notification or alarm with the user's own message and time.

import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';

import { useTheme } from '@/theme/styles';
import { useCardTheme } from '@/theme/cardThemes';
import { BackButton } from '@/components/ui';
import { getNotifPrefs, saveScheduledItem, scheduleReminder } from '@/services/notifications';
import { requestAlarmPermission } from '@/services/alarms';

export default function CreateReminderScreen() {
  const router = useRouter();
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const { cardTheme } = useCardTheme();

  const [message, setMessage] = useState('');
  const [minutesFromNow, setMinutesFromNow] = useState(30);
  const [mode, setMode] = useState<'notification' | 'alarm'>('notification');
  const [saving, setSaving] = useState(false);

  const schedule = async () => {
    const body = message.trim() || 'Time to review your notes in MedNotes.';
    setSaving(true);
    try {
      const fireDate = new Date(Date.now() + minutesFromNow * 60 * 1000);
      const title = mode === 'alarm' ? 'MedNotes Alarm' : 'MedNotes Reminder';
      const id = `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

      const prefs = await getNotifPrefs();
      if (mode === 'alarm' ? !prefs.alarmsEnabled : !prefs.enabled) {
        Alert.alert('Turned off', `Turn on Allow ${mode === 'alarm' ? 'Alarms' : 'Notifications'} in Notifications first.`);
        return;
      }

      const result = await scheduleReminder({
        id,
        title,
        body,
        hour: fireDate.getHours(),
        minute: fireDate.getMinutes(),
        fireAtMs: fireDate.getTime(),
        mode,
        color: T.accent,
        data: { message: body },
      });
      if (!result) {
        Alert.alert('Could not schedule', 'Allow notifications in your phone settings, then try again.');
        return;
      }
      // An alarm that fell back to a notification means a permission is missing.
      const needsPermission =
        mode === 'alarm' && result.channel !== 'alarm' &&
        (Platform.OS === 'android' || Number.parseInt(String(Platform.Version), 10) >= 26);
      if (needsPermission) {
        await Notifications.cancelScheduledNotificationAsync(result.id);
        await requestAlarmPermission();
        Alert.alert('Alarm permission needed', 'Allow alarms, then tap Set Alarm again.');
        return;
      }

      await saveScheduledItem({
        id,
        // Native alarms are cancelled by id; notifications by notificationId.
        notificationId: result.channel === 'alarm' ? undefined : result.id,
        title,
        message: body,
        mode,
        fireAt: fireDate.getTime(),
        createdAt: Date.now(),
      });

      const timeStr = fireDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      Alert.alert(
        mode === 'alarm' ? 'Alarm set' : 'Reminder set',
        `Scheduled for ${timeStr}: "${body}"`,
        [{ text: 'OK', onPress: () => router.back() }],
      );
    } catch (e: any) {
      Alert.alert('Could not schedule', e?.message ?? 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const PRESETS = [
    { label: '1 min', min: 1 },
    { label: '5 min', min: 5 },
    { label: '15 min', min: 15 },
    { label: '30 min', min: 30 },
    { label: '1 hour', min: 60 },
    { label: '2 hours', min: 120 },
  ];

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton />
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, fontFamily }}>
          Create Reminder
        </Text>
        <Text style={{ fontSize: 13, color: T.muted, marginTop: 4, marginBottom: 16, fontFamily }}>
          Write your message and pick when MedNotes should alert you.
        </Text>

        {/* Message card */}
        <View style={{ backgroundColor: cardTheme.bg, borderRadius: 18, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: cardTheme.border }}>
          <Text style={{ color: cardTheme.subFg, fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: 8, fontFamily }}>
            MESSAGE
          </Text>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="e.g. Revise Cardiovascular notes"
            placeholderTextColor="rgba(255,255,255,0.5)"
            multiline
            maxLength={160}
            style={{
              color: cardTheme.fg,
              fontSize: 15,
              minHeight: 72,
              textAlignVertical: 'top',
              fontFamily,
            }}
          />
        </View>

        {/* Mode selector card */}
        <View style={{ backgroundColor: cardTheme.bg, borderRadius: 18, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: cardTheme.border }}>
          <Text style={{ color: cardTheme.subFg, fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: 10, fontFamily }}>
            ALERT TYPE
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {([
              { id: 'notification', label: 'Notification', icon: 'notifications-outline' },
              { id: 'alarm', label: 'Alarm', icon: 'alarm-outline' },
            ] as const).map((opt) => {
              const active = mode === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setMode(opt.id)}
                  style={{
                    flex: 1,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    paddingVertical: 12,
                    borderRadius: 12,
                    backgroundColor: active ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)',
                    borderWidth: active ? 1.5 : 1,
                    borderColor: active ? '#FFFFFF' : 'rgba(255,255,255,0.16)',
                  }}
                >
                  <Ionicons name={opt.icon} size={18} color="#FFFFFF" />
                  <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13, fontFamily }}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Quick time presets */}
        <View style={{ backgroundColor: cardTheme.bg, borderRadius: 18, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: cardTheme.border }}>
          <Text style={{ color: cardTheme.subFg, fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: 10, fontFamily }}>
            TIME FROM NOW
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {PRESETS.map((p) => {
              const active = minutesFromNow === p.min;
              return (
                <Pressable
                  key={p.min}
                  onPress={() => setMinutesFromNow(p.min)}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderRadius: 999,
                    backgroundColor: active ? '#FFFFFF' : 'rgba(255,255,255,0.14)',
                  }}
                >
                  <Text style={{ color: active ? cardTheme.bg : '#FFFFFF', fontWeight: '800', fontSize: 13, fontFamily }}>
                    {p.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable
          onPress={() => { void schedule(); }}
          disabled={saving}
          style={{
            backgroundColor: T.buttonFill ?? T.accent,
            borderRadius: 16,
            paddingVertical: 15,
            alignItems: 'center',
            opacity: saving ? 0.6 : 1,
          }}
        >
          <Text style={{ color: T.onAccent ?? '#FFFFFF', fontSize: 16, fontWeight: '800', fontFamily }}>
            {saving ? 'Scheduling…' : mode === 'alarm' ? 'Set Alarm' : 'Save Reminder'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

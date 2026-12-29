// app/sub/scheduled-reminders.tsx
// Lists every scheduled notification and alarm.
// Fired one-off items automatically clear 24 hours after their scheduled time.

import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/theme/styles';
import { useCardTheme } from '@/theme/cardThemes';
import { BackButton } from '@/components/ui';
import {
  type ScheduledReminderItem,
  getScheduledItems,
  removeScheduledItem,
} from '@/services/notifications';

export default function ScheduledRemindersScreen() {
  const router = useRouter();
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const { cardTheme } = useCardTheme();
  const [items, setItems] = useState<ScheduledReminderItem[]>([]);

  const load = useCallback(async () => {
    const list = await getScheduledItems();
    setItems(list);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const handleDelete = (item: ScheduledReminderItem) => {
    Alert.alert(
      'Cancel this reminder?',
      item.message,
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Cancel',
          style: 'destructive',
          onPress: async () => {
            await removeScheduledItem(item.id);
            await load();
          },
        },
      ],
    );
  };

  const now = Date.now();

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton />
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily }}>
          Scheduled
        </Text>
        <Text style={{ fontSize: 13, color: T.muted, marginTop: 4, marginBottom: 16, fontFamily }}>
          All pending reminders &amp; alarms. Fired items clear automatically after 24 hours.
        </Text>

        {items.length === 0 ? (
          <View style={{ backgroundColor: cardTheme.bg, borderRadius: 18, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: cardTheme.border }}>
            <Ionicons name="notifications-off-outline" size={36} color="rgba(255,255,255,0.7)" />
            <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800', marginTop: 12, fontFamily }}>
              Nothing scheduled
            </Text>
            <Text style={{ color: cardTheme.subFg, fontSize: 13, textAlign: 'center', marginTop: 4, fontFamily }}>
              Create a reminder or alarm to see it listed here.
            </Text>
            <Pressable
              onPress={() => router.push('/sub/create-reminder')}
              style={{ marginTop: 16, backgroundColor: '#FFFFFF', borderRadius: 999, paddingHorizontal: 18, paddingVertical: 10 }}
            >
              <Text style={{ color: cardTheme.bg, fontSize: 13, fontWeight: '800', fontFamily }}>
                Create Reminder
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {items.map((item) => {
              const dt = new Date(item.fireAt);
              const timeStr = dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              const dateStr = dt.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
              const fired = item.repeating !== 'daily' && item.fireAt <= now;
              return (
                <View
                  key={item.id}
                  style={{
                    backgroundColor: cardTheme.bg,
                    borderRadius: 18,
                    padding: 16,
                    borderWidth: 1,
                    borderColor: cardTheme.border,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <Ionicons
                    name={item.mode === 'alarm' ? 'alarm-outline' : 'notifications-outline'}
                    size={26}
                    color="#FFFFFF"
                  />
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '800', fontFamily }}>
                        {item.mode === 'alarm' ? 'Alarm' : 'Notification'}
                        {item.repeating === 'daily' ? ' · Daily' : ''}
                      </Text>
                      {fired && (
                        <View style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}>
                          <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800', fontFamily }}>
                            FIRED
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, marginTop: 3, fontFamily }}>
                      {item.message}
                    </Text>
                    <Text style={{ color: cardTheme.subFg, fontSize: 12, marginTop: 4, fontFamily }}>
                      {item.repeating === 'daily' ? `Every day at ${timeStr}` : `${dateStr} at ${timeStr}`}
                    </Text>
                  </View>
                  <Pressable onPress={() => handleDelete(item)} hitSlop={8}>
                    <Ionicons name="trash-outline" size={20} color="rgba(255,255,255,0.75)" />
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// app/tool/[slug].tsx
// Reusable placeholder screen for each Tools mini-app.
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';

export default function ToolPlaceholderScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const { name, icon, color } = useLocalSearchParams<{ slug: string; name?: string; icon?: string; color?: string }>();
  const accent = color || T.accent;

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <View style={[S.section, { flex: 1 }]}>
        <BackButton label="Tools" />
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 24,
          }}
        >
          <View
            style={{
              width: 84,
              height: 84,
              borderRadius: 24,
              backgroundColor: accent,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 20,
            }}
          >
            <Ionicons name={(icon as any) || 'construct-outline'} size={42} color="#FFFFFF" />
          </View>
          <Text style={{ fontSize: 24, fontWeight: '800', color: T.text, textAlign: 'center', fontFamily }}>
            {name || 'Tool'}
          </Text>
          <Text style={{ fontSize: 15, color: T.muted, textAlign: 'center', marginTop: 8, fontFamily }}>
            Coming soon
          </Text>
          <Text style={{ fontSize: 13, color: T.muted, textAlign: 'center', marginTop: 6, lineHeight: 20, fontFamily }}>
            This mini-app is being built and will be available in an upcoming update.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

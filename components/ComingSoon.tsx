import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';

export function ComingSoon({ title, icon, label }: { title: string; icon: string; label?: string }) {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <View style={S.section}>
        <BackButton label={label} />
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily }}>{title}</Text>
        <View style={{ alignItems: 'center', paddingTop: 80 }}>
          <Ionicons name={icon as any} size={48} color={T.muted} />
          <Text style={{ color: T.muted, fontSize: 15, marginTop: 14, fontFamily }}>Coming soon.</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/styles';

export function EmptyTab({ title, subtitle }: { title: string; subtitle: string }) {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <View style={S.section}>
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.5, fontFamily }}>{title}</Text>
        <Text style={{ fontSize: 13, color: T.muted, marginBottom: 20, fontFamily }}>{subtitle}</Text>
      </View>
    </SafeAreaView>
  );
}

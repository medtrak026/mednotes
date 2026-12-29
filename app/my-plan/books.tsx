// Books: empty for now, opened from the book icon on My Plan.
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';

export default function BooksScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  return (
    <SafeAreaView style={[S.app, { padding: 16 }]} edges={['top']}>
      <BackButton label="My Plan" />
      <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.5, fontFamily }}>Books</Text>
    </SafeAreaView>
  );
}

import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/styles';
import { BackButton, SettingsRow, Toggle } from '@/components/ui';
import { TileGroup } from '@/components/Surface';
import { PickerRow } from '@/components/companion/PickerRow';
import { play, setFly, useCompanion } from '@/lib/companion';

export default function ButterflySettings() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const { fly } = useCompanion();
  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView contentContainerStyle={S.section}>
        <BackButton />
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, marginBottom: 16, fontFamily }}>Butterfly Effect</Text>
        <TileGroup>
          <SettingsRow icon="sparkles-outline" label="Butterflies" value={fly.enabled ? 'On' : 'Off'}
            rightEl={<Toggle value={fly.enabled} onChange={(enabled) => setFly({ enabled })} />} />
          <SettingsRow icon="book-outline" label="Hide while reading" value="Keeps notes clear"
            rightEl={<Toggle value={fly.hideReading} onChange={(hideReading) => setFly({ hideReading })} />} />
        </TileGroup>
        <TileGroup>
          <PickerRow icon="apps-outline" label="Number of butterflies" value={fly.count} onPick={(count) => setFly({ count })}
            options={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => [n, String(n)])} />
          <PickerRow icon="time-outline" label="How often" value={fly.every} onPick={(every) => setFly({ every })}
            options={[[15, 'Every 15 seconds'], [30, 'Every 30 seconds'], [60, 'Every minute'], [120, 'Every 2 minutes'], [300, 'Every 5 minutes']]} />
          <PickerRow icon="compass-outline" label="Direction" value={fly.direction} onPick={(direction) => setFly({ direction })}
            options={[['random', 'Random'], ['left', 'Left to right'], ['right', 'Right to left'], ['diagonal', 'Diagonal']]} />
          <PickerRow icon="color-palette-outline" label="Colour" value={fly.color} onPick={(color) => setFly({ color })}
            options={[['mixed', 'Mixed'], ['#38BDF8', 'Sky blue'], ['#A78BFA', 'Purple'], ['#F472B6', 'Pink'], ['#FBBF24', 'Gold'], ['#34D399', 'Mint']]} />
          {fly.enabled ? <SettingsRow icon="play-outline" label="Fly now" value="Send them across the screen" onPress={() => play('butterflies')} /> : null}
        </TileGroup>
      </ScrollView>
    </SafeAreaView>
  );
}

import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/styles';
import { BackButton, SettingsRow, Toggle } from '@/components/ui';
import { TileGroup } from '@/components/Surface';
import { PickerRow } from '@/components/companion/PickerRow';
import { play, setStick, useCompanion } from '@/lib/companion';

export default function StickmanSettings() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const { stick } = useCompanion();
  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView contentContainerStyle={[S.section, { paddingBottom: 180 }]}>
        <BackButton />
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, marginBottom: 16, fontFamily }}>Wake Stickman</Text>
        <TileGroup>
          <SettingsRow icon="body-outline" label="Wake Stickman" value={stick.enabled ? 'Awake' : 'Off'}
            rightEl={<Toggle value={stick.enabled} onChange={(enabled) => setStick({ enabled })} />} />
          <SettingsRow icon="finger-print-outline" label="Follow my taps" value="Runs, jumps and flies to you"
            rightEl={<Toggle value={stick.follow} onChange={(follow) => setStick({ follow })} />} />
          <SettingsRow icon="book-outline" label="Hide while reading" value="Keeps notes clear"
            rightEl={<Toggle value={stick.hideReading} onChange={(hideReading) => setStick({ hideReading })} />} />
        </TileGroup>
        <TileGroup>
          <PickerRow icon="speedometer-outline" label="Activity level" value={stick.activity} onPick={(activity) => setStick({ activity })}
            options={[['calm', 'Calm'], ['normal', 'Normal'], ['active', 'Active']]} />
          <PickerRow icon="happy-outline" label="Personality" value={stick.personality} onPick={(personality) => setStick({ personality })}
            options={[['playful', 'Playful'], ['curious', 'Curious'], ['sleepy', 'Sleepy']]} />
          <PickerRow icon="resize-outline" label="Size" value={stick.size} onPick={(size) => setStick({ size })}
            options={[['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]} />
          <PickerRow icon="color-palette-outline" label="Colour" value={stick.color} onPick={(color) => setStick({ color })}
            options={[['theme', 'App theme'], ['#111827', 'Black'], ['#F8FAFC', 'White'], ['#0D9488', 'Teal'], ['#2563EB', 'Blue'], ['#DB2777', 'Pink'], ['#EA580C', 'Orange']]} />
          {stick.enabled ? (
            <PickerRow icon="play-outline" label="Try an action" hint="Make it do something now" onPick={play}
              options={['wave', 'dance', 'celebrate', 'jetpack', 'run', 'sit', 'table', 'kneel', 'meditate', 'sleep', 'stretch', 'scratch', 'phone']
                .map((a): [string, string] => [a, a === 'table' ? 'Lie on a table' : a === 'sit' ? 'Think on a rock' : a[0].toUpperCase() + a.slice(1)])} />
          ) : null}
        </TileGroup>
      </ScrollView>
    </SafeAreaView>
  );
}

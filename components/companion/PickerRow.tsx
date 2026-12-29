// A settings row that opens the app's tick-list dialog.
import { useState } from 'react';
import { ScrollView } from 'react-native';
import type { Ionicons } from '@expo/vector-icons';
import { Choice, Dialog } from '@/components/CardDialogs';
import { SettingsRow } from '@/components/ui';

export type Option<V> = [value: V, label: string];

export function PickerRow<V extends string | number>({ icon, label, value, options, onPick, hint }: {
  icon: keyof typeof Ionicons.glyphMap; label: string; value?: V; options: Option<V>[]; onPick: (v: V) => void; hint?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <SettingsRow icon={icon} label={label} value={options.find((o) => o[0] === value)?.[1] ?? hint} onPress={() => setOpen(true)} />
      <Dialog visible={open} title={label} onClose={() => setOpen(false)}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {options.map(([v, text]) => <Choice key={String(v)} label={text} active={v === value} onPress={() => { setOpen(false); onPick(v); }} />)}
        </ScrollView>
      </Dialog>
    </>
  );
}

// Tools > Calculator. Black OLED screen, translucent keys, scientific panel, history and saved calculations.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Keyboard, Modal, Pressable, ScrollView, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { Easing, SlideInRight, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { usePersistentSetting } from '@/hooks/usePersistentSetting';
import { backspace, evaluate, group, press, rawIndex, shownIndex, toText, type Edit } from '@/lib/calc';

type Entry = { id: string; name?: string; expr: string; result: string };
type Shape = 'circle' | 'oval' | 'rect';

const COLORS = [
  '#22A816', '#10B981', '#0D9488', '#06B6D4', '#0284C7', '#3B82F6', '#1D4ED8',
  '#4F46E5', '#7C3AED', '#9333EA', '#DB2777', '#EC4899', '#E11D48', '#EF4444',
  '#B91C1C', '#EA580C', '#D97706', '#F59E0B', '#84CC16', '#64748B', '#5C3A21',
];
const BASIC = [
  ['CL', '()', '%', '÷'], ['1', '2', '3', '×'], ['4', '5', '6', '−'], ['7', '8', '9', '+'],
  ['H', '0', '.', '='], ['palette', 'shape', '+/−', 'S'],
];
// Deliberately mixed order.
const SCIENCE = [['√', 'sin', 'π', 'x²'], ['ln', '⇆', 'xʸ', 'cos'], ['|x|', 'e', 'tan', '1/x'], ['eˣ', 'log', 'Rad', '']];
const INSERT: Record<string, string> = {
  '√': '√(', sin: 'sin(', cos: 'cos(', tan: 'tan(', 'sin⁻¹': 'sin⁻¹(', 'cos⁻¹': 'cos⁻¹(', 'tan⁻¹': 'tan⁻¹(',
  ln: 'ln(', log: 'log(', '|x|': 'abs(', 'eˣ': 'e^(', '1/x': '1÷(', 'x²': '²', 'xʸ': '^', 'π': 'π', e: 'e',
};
const GLASS = 'rgba(255,255,255,0.09)';
const WHITE = '#FFFFFF';

function Dialog({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: '#000000CC', justifyContent: 'center', padding: 24 }}>
        <Pressable onPress={() => {}} style={{ backgroundColor: '#141414', borderRadius: 22, padding: 18, maxHeight: '80%' }}>
          <Text style={{ color: WHITE, fontSize: 18, fontWeight: '800', marginBottom: 14 }}>{title}</Text>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function List({ items, color, onPick, onDelete, empty }: { items: Entry[]; color: string; onPick: (e: Entry) => void; onDelete?: (id: string) => void; empty: string }) {
  if (!items.length) return <Text style={{ color: WHITE, opacity: 0.6, padding: 8 }}>{empty}</Text>;
  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      {items.map((it) => (
        <Pressable key={it.id} onPress={() => onPick(it)} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: GLASS, borderRadius: 14, padding: 12, marginBottom: 8 }}>
          <View style={{ flex: 1 }}>
            {it.name ? <Text style={{ color: WHITE, fontWeight: '800', fontSize: 15 }}>{it.name}</Text> : null}
            <Text numberOfLines={2} style={{ color: WHITE, fontSize: 14, marginTop: 2 }}>{group(it.expr)}</Text>
            <Text numberOfLines={1} style={{ color, fontSize: 18, fontWeight: '700' }}>= {group(it.result)}</Text>
          </View>
          {onDelete ? (
            <Pressable onPress={() => onDelete(it.id)} hitSlop={10} accessibilityLabel={`Delete ${it.name}`}>
              <Ionicons name="trash-outline" size={18} color={WHITE} />
            </Pressable>
          ) : null}
        </Pressable>
      ))}
    </ScrollView>
  );
}

export default function CalculatorScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [color, setColor] = usePersistentSetting<string>('calcColor', COLORS[0]);
  const [shape, setShape] = usePersistentSetting<Shape>('calcShape', 'circle');
  const [rad, setRad] = usePersistentSetting<boolean>('calcRad', false);
  const [saved, setSaved] = usePersistentSetting<Entry[]>('calcSaved', []);
  const [history, setHistory] = usePersistentSetting<Entry[]>('calcHistory', []);

  const [edit, setEdit] = useState<Edit>({ text: '', pos: 0, end: 0 });
  const editRef = useRef(edit);
  const answered = useRef(false); // "=" was just pressed: a new number starts afresh
  const [science, setScience] = useState(false);
  const [inverse, setInverse] = useState(false);
  const [dialog, setDialog] = useState<'history' | 'palette' | 'shape' | 'save' | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [name, setName] = useState('');
  const [toSave, setToSave] = useState<Entry | null>(null);

  const fill = (text: string) => change({ text, pos: text.length, end: text.length });
  const close = () => { Keyboard.dismiss(); setDialog(null); };

  const [failed, setFailed] = useState(''); // shown only after "=" on a sum that cannot be worked out
  const change = (next: Edit) => { setFailed(''); editRef.current = next; setEdit(next); };

  // The calculator has its own keys, so the phone keyboard is allowed only while naming a save.
  const input = useRef<TextInput>(null);
  const naming = useRef(false);
  naming.current = dialog === 'save';
  useEffect(() => {
    // autoFocus would open the keyboard on Android, so focus by hand for the cursor.
    const timer = setTimeout(() => input.current?.focus(), 250);
    const sub = Keyboard.addListener('keyboardDidShow', () => { if (!naming.current) Keyboard.dismiss(); });
    return () => { clearTimeout(timer); sub.remove(); };
  }, []);
  const value = evaluate(edit.text, rad);
  const result = value !== null && Number.isFinite(value) ? toText(value) : '';
  const valid = value !== null && Number.isFinite(value);
  const shown = group(edit.text);

  function type(add: string) {
    const fresh = answered.current && !['neg', '+', '−', '×', '÷', '^', '%', '²'].includes(add);
    answered.current = false;
    change(press(fresh ? { text: '', pos: 0, end: 0 } : editRef.current, add));
  }

  function tap(key: string) {
    if (key === 'CL') { answered.current = false; fill(''); }
    else if (key === '=') {
      if (!edit.text) return;
      if (/[+−×÷^(]$/.test(edit.text)) return setFailed('Incomplete');
      if (!valid) return setFailed(/÷0(?![\d.])/.test(edit.text) ? 'Can’t divide by zero' : 'Error');
      if (edit.text === result) return;
      setHistory([{ id: String(Date.now()), expr: edit.text, result }, ...history].slice(0, 50));
      fill(result);
      answered.current = true;
    }
    else if (key === 'H') setDialog('history');
    else if (key === 'palette') setDialog('palette');
    else if (key === 'shape') setDialog('shape');
    else if (key === 'S') {
      // Just pressed "=": save the calculation behind the answer, not the answer alone.
      const entry = answered.current && history[0] ? history[0] : valid ? { id: '', expr: edit.text, result } : null;
      if (!entry) return;
      setToSave(entry);
      setName('');
      setDialog('save');
    }
    else if (key === '+/−') type('neg');
    else if (key === 'Rad') setRad(!rad);
    else if (key === '⇆') setInverse(!inverse);
    else {
      const label = inverse && ['sin', 'cos', 'tan'].includes(key) ? `${key}⁻¹` : key;
      type(INSERT[label] ?? key);
    }
  }

  // Scientific panel: one animated number drives every row and key size.
  const padH = Math.round((height - insets.top - insets.bottom) * 0.64);
  const cellW = (width - 24) / 4;
  const open = useSharedValue(0);
  useEffect(() => { open.value = withTiming(science ? 1 : 0, { duration: 340, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }); }, [science, open]);
  const rowStyle = useAnimatedStyle(() => ({ height: padH / (6 + 4 * open.value) }));
  const scienceStyle = useAnimatedStyle(() => ({ height: (4 * open.value * padH) / (6 + 4 * open.value), opacity: open.value }));
  const keyStyle = useAnimatedStyle(() => {
    const h = padH / (6 + 4 * open.value) - 8;
    const circle = Math.min(h, cellW - 8);
    return {
      height: shape === 'circle' ? circle : h,
      width: shape === 'circle' ? circle : cellW - (shape === 'oval' ? 16 : 8),
      borderRadius: shape === 'rect' ? 12 : 999,
    };
  }, [shape, padH, cellW]);

  function renderKey(key: string) {
    if (!key) return <View key="gap" style={{ width: cellW }} />;
    const size = science ? 19 : 27;
    const operator = ['÷', '×', '−', '+'].includes(key);
    const filled = key === '=' || (key === '⇆' && inverse);
    const icon = key === 'palette' ? 'color-palette-outline' : key === 'shape' ? 'card-outline' : null;
    let label = key === 'Rad' ? (rad ? 'Rad' : 'Deg') : key;
    if (inverse && ['sin', 'cos', 'tan'].includes(label)) label += '⁻¹';
    return (
      <View key={key} style={{ width: cellW, alignItems: 'center', justifyContent: 'center' }}>
        <Pressable onPress={() => tap(key)} accessibilityRole="button" accessibilityLabel={key} style={({ pressed }) => ({ opacity: pressed ? 0.55 : 1 })}>
          <Animated.View style={[keyStyle, { alignItems: 'center', justifyContent: 'center', backgroundColor: filled ? color : GLASS }]}>
            {icon ? <Ionicons name={icon} size={size} color={WHITE} /> : (
              <Text numberOfLines={1} style={{ color: operator ? color : WHITE, fontSize: operator || key === '=' ? size + 7 : size }}>{label}</Text>
            )}
          </Animated.View>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000000' }} edges={['top', 'bottom']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 }}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Back"><Ionicons name="chevron-back" size={26} color={WHITE} /></Pressable>
        <View style={{ flex: 1 }} />
        <Pressable onPress={() => setScience(!science)} hitSlop={10} accessibilityLabel="Scientific keys" style={{ width: 30, height: 30, borderRadius: 8, backgroundColor: color, alignItems: 'center', justifyContent: 'center', marginRight: 18 }}>
          <Text style={{ color: WHITE, fontWeight: '900', fontSize: 16 }}>S</Text>
        </Pressable>
        <Pressable onPress={() => setDrawer(true)} hitSlop={10} accessibilityLabel="Saved calculations"><Ionicons name="menu" size={30} color={color} /></Pressable>
      </View>

      <View style={{ flex: 1, justifyContent: 'flex-end', paddingHorizontal: 22 }}>
        <TextInput
          value={shown}
          selection={{ start: shownIndex(shown, edit.pos), end: shownIndex(shown, edit.end) }}
          onSelectionChange={(e) => {
            const { start, end } = e.nativeEvent.selection;
            const pos = rawIndex(shown, start);
            const last = rawIndex(shown, end);
            const now = editRef.current;
            // Only a real move by the person counts (the text must still be the one on screen).
            if (group(now.text) !== shown || (pos === now.pos && last === now.end)) return;
            answered.current = false;
            change({ ...now, pos, end: last });
          }}
          showSoftInputOnFocus={false}
          ref={input}
          contextMenuHidden
          multiline
          cursorColor={color}
          selectionColor={color + '66'}
          style={{ color: WHITE, fontSize: shown.length > 16 ? 30 : 46, textAlign: 'right', padding: 0, maxHeight: '75%' }}
        />
        <Text numberOfLines={1} adjustsFontSizeToFit style={{ color, fontSize: 32, textAlign: 'right', minHeight: 44 }}>
          {failed || (result && result !== edit.text ? group(result) : ' ')}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#2A2A2A', marginHorizontal: 0 }}>
        <Pressable onPress={() => { answered.current = false; change(backspace(editRef.current)); }} onLongPress={() => fill('')} accessibilityLabel="Delete one" style={{ width: cellW, alignItems: 'center', paddingVertical: 10 }}>
          <Ionicons name="backspace-outline" size={28} color={color} />
        </Pressable>
      </View>

      <View style={{ height: padH, paddingHorizontal: 12 }}>
        <Animated.View style={[{ overflow: 'hidden' }, scienceStyle]} pointerEvents={science ? 'auto' : 'none'}>
          {SCIENCE.map((row, i) => <Animated.View key={i} style={[{ flexDirection: 'row' }, rowStyle]}>{row.map(renderKey)}</Animated.View>)}
        </Animated.View>
        {BASIC.map((row, i) => <Animated.View key={i} style={[{ flexDirection: 'row' }, rowStyle]}>{row.map(renderKey)}</Animated.View>)}
      </View>

      <Dialog visible={dialog === 'history'} title="Recent history" onClose={close}>
        <List items={history} color={color} empty="Nothing yet." onPick={(e) => { fill(e.expr); answered.current = false; close(); }} />
        {history.length ? <Pressable onPress={() => setHistory([])} style={{ alignSelf: 'center', padding: 10 }}><Text style={{ color: WHITE, fontWeight: '700' }}>Clear history</Text></Pressable> : null}
      </Dialog>

      <Dialog visible={dialog === 'palette'} title="Colour" onClose={close}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {COLORS.map((c) => (
            <Pressable key={c} onPress={() => { setColor(c); close(); }} accessibilityLabel={c} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c, borderWidth: c === color ? 3 : 0, borderColor: WHITE }} />
          ))}
        </View>
      </Dialog>

      <Dialog visible={dialog === 'shape'} title="Key shape" onClose={close}>
        {([['circle', 'Circle'], ['oval', 'Oval'], ['rect', 'Rectangle']] as const).map(([id, label]) => (
          <Pressable key={id} onPress={() => { setShape(id); close(); }} style={{ padding: 14, borderRadius: 14, marginBottom: 8, backgroundColor: shape === id ? color : GLASS }}>
            <Text style={{ color: WHITE, fontWeight: '700' }}>{label}</Text>
          </Pressable>
        ))}
      </Dialog>

      <Dialog visible={dialog === 'save'} title="Save calculation" onClose={close}>
        <Text style={{ color: WHITE, marginBottom: 6 }}>Name</Text>
        <TextInput value={name} onChangeText={setName} autoFocus placeholder="e.g. Dose for ward round" placeholderTextColor="#777" style={{ color: WHITE, backgroundColor: GLASS, borderRadius: 12, padding: 12 }} />
        {toSave ? (
          <View style={{ marginTop: 12, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#2A2A2A' }}>
            <Text style={{ color: WHITE, fontSize: 17, textAlign: 'right' }}>{group(toSave.expr)}</Text>
            <Text style={{ color, fontSize: 24, textAlign: 'right' }}>= {group(toSave.result)}</Text>
          </View>
        ) : null}
        <Pressable
          disabled={!name.trim()}
          onPress={() => { setSaved([{ ...toSave!, id: String(Date.now()), name: name.trim() }, ...saved]); close(); }}
          style={{ marginTop: 14, padding: 13, borderRadius: 14, alignItems: 'center', backgroundColor: color, opacity: name.trim() ? 1 : 0.4 }}
        >
          <Text style={{ color: WHITE, fontWeight: '800' }}>Save</Text>
        </Pressable>
      </Dialog>

      <Modal visible={drawer} transparent animationType="none" onRequestClose={() => setDrawer(false)} statusBarTranslucent>
        <Pressable onPress={() => setDrawer(false)} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: '#00000099' }} />
        <Animated.View entering={SlideInRight.duration(240)} style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: Math.max(250, width * 0.62), backgroundColor: '#0B0B0B', paddingTop: insets.top + 12, paddingBottom: insets.bottom + 8, paddingHorizontal: 12 }}>
          <Text style={{ color: WHITE, fontSize: 20, fontWeight: '800', marginBottom: 12 }}>Saved</Text>
          <List
            items={saved}
            color={color}
            empty="Press the S under = to save a calculation."
            onPick={(e) => { fill(e.expr); answered.current = false; setDrawer(false); }}
            onDelete={(id) => setSaved(saved.filter((x) => x.id !== id))}
          />
        </Animated.View>
      </Modal>
    </SafeAreaView>
  );
}

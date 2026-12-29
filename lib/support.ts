// Opens the email app with a support message that already holds the technical details.
// The user sees everything before sending and can delete any of it.
import { Alert, Linking, Platform } from 'react-native';
import * as Application from 'expo-application';
import { getOrCreateDeviceId } from '@/lib/deviceId';
import { LINKS } from '@/lib/links';

export async function contactSupport() {
  const c = Platform.constants as { Manufacturer?: string; Model?: string; Release?: string };
  const device = Platform.OS === 'android' ? `${c.Manufacturer ?? ''} ${c.Model ?? ''}`.trim() : Platform.OS === 'ios' && Platform.isPad ? 'iPad' : 'iPhone';
  const system = Platform.OS === 'android' ? `Android ${c.Release ?? ''} (API ${Platform.Version})` : `iOS ${Platform.Version}`;
  const id = await getOrCreateDeviceId().catch(() => 'unavailable');
  const body = [
    'Describe the problem here:', '', '', '',
    '--- Technical details (helps us fix the problem) ---',
    `App: MedNotes ${Application.nativeApplicationVersion ?? '?'} (build ${Application.nativeBuildVersion ?? '?'})`,
    `Device: ${device}`,
    `System: ${system}`,
    `Device ID: ${id}`,
  ].join('\n');
  const url = `mailto:${LINKS.supportEmail}?subject=${encodeURIComponent('MedNotes support')}&body=${encodeURIComponent(body)}`;
  Linking.openURL(url).catch(() => Alert.alert('No email app found', `Write to us at ${LINKS.supportEmail}`));
}

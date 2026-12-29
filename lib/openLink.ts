import { Alert, Linking } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

// Accepts what people type ("example.com", "https://...", "mailto:...") and returns a safe URL, or null.
export function normalizeUrl(raw: string): string | null {
  const s = (raw ?? '').trim();
  if (!s || /\s/.test(s)) return null;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(s)) return s;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return null;            // javascript:, file:, intent: ... are refused
  if (/^[^@\s/]+@[^@\s/]+\.[^@\s/]+$/.test(s)) return `mailto:${s}`;
  return /^[^\s/]+\.[^\s/]{2,}(\/.*)?$/.test(s) ? `https://${s}` : null;
}

export async function openLink(raw: string): Promise<void> {
  const url = normalizeUrl(raw);
  if (!url) { Alert.alert('Can’t open this link', raw || 'The link is empty.'); return; }
  try {
    if (/^https?:/i.test(url)) await WebBrowser.openBrowserAsync(url);   // in-app browser
    else await Linking.openURL(url);                                      // mail / phone apps
  } catch {
    Alert.alert('Could not open the link', url);
  }
}

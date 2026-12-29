// lib/deviceId.ts
//
// Stable device identifier used by the backend's premium device limit
// (soft eviction). Resolution order:
//
//   1. expo-application.getAndroidId(), Android Settings.Secure.ANDROID_ID,
//      persistent across app reinstalls until factory reset. This is the
//      best Android can give us without a Google Play Services dependency.
//
//   2. SecureStore fallback, a UUID generated once and persisted. Used when
//      the Android ID is unavailable (iOS, or on devices that return null),
//      and on any future iOS build. Survives app updates but is cleared on
//      uninstall, which is acceptable for the limit's purpose.
//
// Why not a random ID on every launch:
//   The whole point of the device limit is to recognise the SAME device
//   across sign-ins so eviction targets the right one. A per-session ID
//   would defeat that.

import { Platform } from 'react-native';
import * as Application from 'expo-application';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

const SECURE_KEY = 'mednotes.device.id';

let cached: string | null = null;

export async function getOrCreateDeviceId(): Promise<string> {
  if (cached) return cached;

  // Try the OS-level Android ID first (preferred).
  if (Platform.OS === 'android') {
    try {
      const androidId = Application.getAndroidId();
      if (androidId && androidId.length >= 8) {
        cached = androidId;
        return cached;
      }
    } catch {
      // Fall through to SecureStore fallback.
    }
  }

  // SecureStore fallback (or iOS path).
  try {
    const stored = await SecureStore.getItemAsync(SECURE_KEY);
    if (stored) {
      cached = stored;
      return cached;
    }
  } catch {
    // SecureStore unavailable; we'll generate-and-cache in memory only.
  }

  // Generate a fresh UUID-shaped id using expo-crypto, persist it.
  const seed = `${Date.now()}-${Math.random()}-${Math.random()}`;
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    seed,
  );
  const id = hash.slice(0, 32); // 32-char hex is plenty for our purposes.
  try {
    await SecureStore.setItemAsync(SECURE_KEY, id);
  } catch {
    // Memory-only fallback for this session.
  }
  cached = id;
  return id;
}

/** Human-readable device label sent alongside the ID for the user's device list. */
export function getDeviceName(): string {
  // expo-application doesn't expose modelName directly, but applicationName
  // plus OS gives a reasonable label like "MedNotes (Android)".
  return `${Application.applicationName ?? 'MedNotes'} (${Platform.OS === 'android' ? 'Android' : 'iOS'})`;
}

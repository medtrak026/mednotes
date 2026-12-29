// lib/signInFlow.ts
//
// Runs a sign-in and tells the user what happened. Shared by the paywall and Settings so both
// behave the same way. Returns the signed-in user, or null if they cancelled.

import { Alert } from 'react-native';
import { API_URL } from '@/services/api';
import type { AuthUser } from '@/lib/auth';

export async function signInWithAlerts(signIn: () => Promise<AuthUser | null>): Promise<AuthUser | null> {
  try {
    const u = await signIn();
    if (!u) return null; // cancelled
    const firstName = (u.name || '').split(' ')[0];
    Alert.alert('Signed in', firstName ? `Welcome, ${firstName}.` : 'You are signed in.');
    return u;
  } catch (e: any) {
    // No HTTP status means we never got an answer: the phone is offline or the server is waking up.
    const noAnswer = typeof e?.status !== 'number' &&
      /network request failed|network error|timeout|aborted/i.test(String(e?.message ?? ''));
    if (noAnswer) {
      Alert.alert(
        'Could not reach MedNotes',
        `We could not connect to the MedNotes server. Check your internet connection and try again in a moment.\n\nServer: ${API_URL}`,
      );
    } else {
      Alert.alert('Sign in failed', e?.message || 'Try again.');
    }
    return null;
  }
}

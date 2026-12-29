// lib/deleteAccount.ts
//
// Account deletion flow, server-side only.
//
// What this DOES do:
//   1. Calls POST /api/auth/account/delete to remove the user's identity
//      from our servers (and cancel any active Premium subscription).
//   2. Clears the local premium cache so the app immediately reflects
//      "not premium" without waiting for the next server refresh.
//   3. Signs the user out (clears their session token + cached Google user
//      from SecureStore).
//
// What this does NOT do:
//   - Touch reading progress, bookmarks or settings stored on this device.
//   - Wipe the app to a fresh-install state.
//
// Backend retention exception:
//   The backend handler is expected to retain financial records (purchase
//   receipts, subscription history, tax-relevant transaction logs) per
//   legal/tax-compliance requirements, while purging all PII (name, email,
//   non-receipt identifiers). That's a server-side responsibility, the
//   client just asks the server to do the right thing.

import { Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { deleteAccount as apiDeleteAccount } from '@/services/api';
import { PREMIUM_CACHE_KEY } from '@/hooks/usePremium';

/**
 * Show an Alert reliably from within another Alert's onPress handler.
 *
 * On Android, calling Alert.alert() synchronously from inside another
 * alert's button handler is frequently swallowed: the previous dialog is
 * still dismissing, so the platform drops the new one. Deferring past the
 * dismiss animation makes the next dialog appear reliably. (Harmless on iOS.)
 */
function deferAlert(...args: Parameters<typeof Alert.alert>): void {
  setTimeout(() => Alert.alert(...args), 350);
}

interface RunOpts {
  /** Called once the server delete succeeds, before the final alert.
   *  Settings passes `signOut` here so the auth state flips and the app
   *  re-renders into its signed-out shell. */
  onComplete?: () => void;
}

/**
 * Public entry point. Shows the first confirmation alert; on Continue,
 * advances to the platform-appropriate second confirmation.
 */
export function startDeleteAccountFlow(opts: RunOpts = {}): void {
  Alert.alert(
    'Delete your account?',
    'This will:\n\n' +
    '  • Delete your account on our servers\n' +
    '  • Turn off Premium features\n' +
    '  • Sign you out\n\n' +
    'This does NOT cancel your Google Play subscription. To stop future billing, ' +
    'cancel your subscription in the Google Play Store (Play Store > Payments & ' +
    'subscriptions > Subscriptions).\n\n' +
    'Your reading progress, bookmarks and settings stay on this device.',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Continue',
        style: 'destructive',
        // Defer so the first dialog fully dismisses before the second shows,
        // otherwise Android swallows the second confirmation (nothing appears).
        onPress: () => setTimeout(() => promptTypedConfirmation(opts), 350),
      },
    ],
  );
}

function promptTypedConfirmation(opts: RunOpts): void {
  // Alert.prompt is iOS-only. Feature-detecting `Alert.prompt` is unreliable:
  // on some React Native versions the property exists on Android but does
  // nothing when called, which silently swallows the whole flow (no dialog, no
  // deletion, no sign-out). Gate on the platform explicitly so Android always
  // takes the working second-confirmation Alert below.
  if (Platform.OS === 'ios' && (Alert as any).prompt) {
    (Alert as any).prompt(
      'Type DELETE to confirm',
      'This is your last chance to back out. Type DELETE in capital letters to permanently delete your account.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete account',
          style: 'destructive',
          onPress: (text?: string) => {
            if ((text || '').trim() !== 'DELETE') {
              deferAlert(
                'Did not match',
                'Account was NOT deleted. Tap Delete Account again if you still want to proceed.',
              );
              return;
            }
            void runDeletion(opts);
          },
        },
      ],
      'plain-text',
    );
  } else {
    Alert.alert(
      'Final confirmation',
      'Tap Delete account to permanently delete your account from our servers.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete account',
          style: 'destructive',
          onPress: () => { void runDeletion(opts); },
        },
      ],
    );
  }
}

async function runDeletion(opts: RunOpts): Promise<void> {
  // Server first. If this fails we DO NOT touch any local state. The user's
  // account would still exist on the server otherwise, and they'd be locked
  // out of recovering it.
  try {
    await apiDeleteAccount();
  } catch (e: any) {
    deferAlert(
      'Could not delete account',
      e?.message ||
        'We could not reach the server to delete your account. Please check your connection and try again. Nothing on this device was changed.',
    );
    return;
  }

  // Server delete succeeded. Clear ONLY the premium cache and the auth
  // state, nothing else.
  //
  // Why clear the premium cache explicitly: usePremium() reads from this
  // cache first and only refreshes from server on a schedule. If we leave
  // the cached "isPremium: true" snapshot in place, the user would still
  // see Premium UI for a few seconds (until the next refresh and 401)
  // even though their account is gone. Clearing it removes that lag.
  try { await AsyncStorage.removeItem(PREMIUM_CACHE_KEY); } catch { /* ignore */ }

  // Caller-provided cleanup (Settings passes signOut() here, which clears
  // SecureStore session token + cached Google user and flips the auth
  // state so the app re-renders as signed-out).
  opts.onComplete?.();

  deferAlert(
    'Account deleted',
    'Your account has been removed from our servers and Premium features are now off. ' +
    'If you had an active subscription, remember to cancel it in the Google Play Store ' +
    '(Play Store > Payments & subscriptions > Subscriptions) to stop future billing. ' +
    'Your reading progress and bookmarks stay on this device.',
  );
}

// hooks/useAuth.ts
//
// Google Sign-In + session JWT. The user object now lives in the shared
// lib/auth store (not local useState), so a sign-in or sign-out on ANY screen
// propagates to every mounted screen, fixing the bug where the Settings tab
// didn't update after signing in via the paywall.
//
// The token is sent to /api/auth/google on the backend which verifies it,
// finds-or-creates the user row, and returns a session JWT.

import { useState, useEffect, useCallback } from 'react';
import { Platform, Alert } from 'react-native';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { clearPremiumCache } from './usePremium';
import { getOrCreateDeviceId, getDeviceName } from '@/lib/deviceId';
import {
  signInWithGoogle as apiSignIn,
  setSessionToken,
  clearSessionToken,
} from '@/services/api';
import {
  type AuthUser,
  getAuthUser,
  isAuthLoaded,
  subscribeAuth,
  hydrateAuth,
  setAuthUser,
} from '@/lib/auth';

// Re-exported so existing imports of AuthUser from this hook keep working.
export type { AuthUser };

const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

let configured = false;
function configureOnce() {
  if (configured) return;
  configured = true;
  GoogleSignin.configure({
    webClientId: WEB_CLIENT_ID,
    offlineAccess: false,
  });
}

export function useAuth() {
  // Local tick used only to re-render this component when the shared auth store
  // notifies. The actual user value always comes from getAuthUser().
  const [, force] = useState(0);
  const [loading, setLoading] = useState(!isAuthLoaded());

  useEffect(() => {
    let cancelled = false;
    configureOnce();
    const unsub = subscribeAuth(() => force((n) => n + 1));
    (async () => {
      await hydrateAuth();
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  const signIn = useCallback(async (): Promise<AuthUser | null> => {
    configureOnce();
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      // Clear any cached Google session FIRST. Without this, a repeat sign-in
      // can hand back the idToken minted during the previous sign-in, and
      // Google ID tokens expire after about an hour. The backend then rejects
      // it with "Invalid Google token" and the user is stuck in a loop that
      // only a reinstall or an hour's wait clears. Signing out locally costs
      // nothing (it does not revoke anything server side, it just means the
      // account picker appears) and guarantees a freshly minted token.
      try { await GoogleSignin.signOut(); } catch { /* not signed in, fine */ }
      const result = await GoogleSignin.signIn();
      const idToken = (result as any)?.data?.idToken ?? (result as any)?.idToken;
      if (!idToken) throw new Error('No idToken returned from Google');

      // Compute the device identifier BEFORE the API call. If this fails, we
      // still attempt sign-in without deviceId so the user isn't blocked from
      // logging in by a SecureStore hiccup; backend treats deviceId as optional.
      let deviceId: string | undefined;
      try {
        deviceId = await getOrCreateDeviceId();
      } catch {
        deviceId = undefined;
      }
      const platform = Platform.OS === 'android' ? 'android' : 'ios';

      const response = await apiSignIn(idToken, {
        deviceId,
        deviceName: getDeviceName(),
        platform,
      });
      const { sessionToken, user: u, evicted } = response;
      await setSessionToken(sessionToken);
      // Publish to the shared store, notifies every mounted screen at once.
      await setAuthUser(u);

      // If the backend evicted an older device under the premium limit, give
      // the user a friendly heads-up. Non-blocking, they click OK and proceed.
      if (evicted) {
        Alert.alert(
          'Device limit reached',
          'You were signed out of an older device to make room for this one. Premium accounts can be active on up to 2 devices at a time.',
          [{ text: 'OK' }],
        );
      }

      return u;
    } catch (e: any) {
      if (e?.code === statusCodes?.SIGN_IN_CANCELLED) return null;
      throw e;
    }
  }, []);

  const signOut = useCallback(async () => {
    try { await GoogleSignin.signOut(); } catch { /* ignore */ }
    await clearSessionToken();
    await setAuthUser(null);
    // Clear the premium cache so a stale premium status can't leak to the
    // next account that signs in on this device (the cache has a 48h grace).
    await clearPremiumCache().catch(() => {});
  }, []);

  const user = getAuthUser();
  return { user, loading, signIn, signOut, isSignedIn: user !== null };
}

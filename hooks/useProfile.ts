// hooks/useProfile.ts
// Persistent user profile (photo, name, email, phone, school, level, title).
// Auto-populates name, email, and photo from Google Sign-In when signed in.
// Uses a shared module-level store so updates and clears reflect immediately
// across every mounted screen (Settings card, Profile screen, Privacy screen).

import { useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/hooks/useAuth';

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  school: string;
  level: string;
  title: string;
  photoUri: string | null;
}

const STORAGE_KEY = 'mednotes:profile:v1';

const EMPTY_PROFILE: UserProfile = {
  name: '',
  email: '',
  phone: '',
  school: '',
  level: '',
  title: '',
  photoUri: null,
};

// Shared module-level store & subscriber set
let cachedProfile: UserProfile = EMPTY_PROFILE;
let cachedLoaded = false;
let loadPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

function ensureLoaded(): Promise<void> {
  if (cachedLoaded) return Promise.resolve();
  if (!loadPromise) {
    loadPromise = AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          try {
            cachedProfile = { ...EMPTY_PROFILE, ...JSON.parse(raw) };
          } catch {
            // ignore corrupted JSON
          }
        }
      })
      .finally(() => {
        cachedLoaded = true;
        notifyListeners();
      });
  }
  return loadPromise;
}

/** Also used outside the hook, when the account is deleted. */
export async function clearProfile() {
  cachedProfile = { ...EMPTY_PROFILE };
  notifyListeners();
  await AsyncStorage.removeItem(STORAGE_KEY);
}

export function useProfile() {
  const { user, isSignedIn } = useAuth();
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const listener = () => forceUpdate((n) => n + 1);
    listeners.add(listener);
    ensureLoaded();
    return () => {
      listeners.delete(listener);
    };
  }, []);

  // Auto-populate from Google sign-in if fields are empty
  useEffect(() => {
    if (!cachedLoaded || !isSignedIn || !user) return;
    const next: UserProfile = {
      ...cachedProfile,
      name: cachedProfile.name || user.name || '',
      email: cachedProfile.email || user.email || '',
      photoUri: cachedProfile.photoUri || user.avatar || null,
    };
    if (
      next.name !== cachedProfile.name ||
      next.email !== cachedProfile.email ||
      next.photoUri !== cachedProfile.photoUri
    ) {
      cachedProfile = next;
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      notifyListeners();
    }
  }, [isSignedIn, user, cachedLoaded]);

  const updateProfile = useCallback(async (patch: Partial<UserProfile>) => {
    cachedProfile = { ...cachedProfile, ...patch };
    notifyListeners();
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cachedProfile));
  }, []);

  return { profile: cachedProfile, loaded: cachedLoaded, updateProfile, clearProfile };
}

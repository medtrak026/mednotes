// hooks/usePremiumGate.ts
//
// Central premium gating helper: wraps an action so it runs for premium users and opens the
// paywall for everyone else.
//
//   const { isPremium, gate } = usePremiumGate();
//   <Pressable onPress={gate(() => doThing())}>
//
// This is UX gating only. The server is the real gate (it will not send a paid note to a
// non-premium account), so a rooted phone can change what the app shows but not what it receives.

import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { usePremium } from './usePremium';

export function usePremiumGate() {
  const { isPremium, loading } = usePremium();
  const router = useRouter();

  // Fails closed while premium status is still loading.
  const gate = useCallback(
    <T extends (...args: any[]) => any>(action: T) => (((...args: Parameters<T>) => {
      if (isPremium) return action(...args);
      router.push('/sub/paywall');
      return undefined;
    }) as T),
    [isPremium, router],
  );
  const openPaywall = useCallback(() => router.push('/sub/paywall'), [router]);

  return { isPremium, loading, gate, openPaywall };
}

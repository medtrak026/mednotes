import { Alert } from 'react-native';
import { DEV_UNLOCK_ALL } from '@/lib/entitlements';

// Stub of PulseTrak's gate. Real subscription logic comes later.
export function usePremiumGate() {
  const isPremium = DEV_UNLOCK_ALL;
  const openPaywall = () => Alert.alert('Subscription', 'Subscriptions are coming soon.');
  const gate = (action: () => void) => (isPremium ? action() : openPaywall());
  return { isPremium, openPaywall, gate };
}

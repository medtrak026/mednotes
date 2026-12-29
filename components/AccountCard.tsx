// The account + premium block in Settings.
//   signed out : explains Premium, offers "Sign in" and "View Plans"
//   free       : shows the account, "Upgrade to Premium", "Restore purchases"
//   premium    : shows the plan and renewal date, and a link to manage it in Google Play
// Signed in users can always sign out or delete their account (Google Play requires this in the app).

import { useState } from 'react';
import { Alert, Linking, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Ink, Surface, ThemeButton, useLook } from '@/components/Surface';
import { useAuth } from '@/hooks/useAuth';
import { usePremium } from '@/hooks/usePremium';
import { GoogleGIcon } from '@/components/GoogleGIcon';
import { restorePurchases } from '@/services/billing';
import { signInWithAlerts } from '@/lib/signInFlow';
import { startDeleteAccountFlow } from '@/lib/deleteAccount';
import { clearProfile } from '@/hooks/useProfile';
import { useTheme } from '@/theme/styles';

const PLAY_SUBSCRIPTIONS = 'https://play.google.com/store/account/subscriptions';

export function AccountCard() {
  const router = useRouter();
  const { user, loading: authLoading, isSignedIn, signIn, signOut } = useAuth();
  const { status, isPremium, loading: premiumLoading, forceRefresh } = usePremium();
  const [busy, setBusy] = useState(false);
  const look = useLook('card');
  const { S } = useTheme();
  const { T, fontFamily } = S;

  const planLabel = status?.plan === 'lifetime' ? 'Lifetime' : status?.plan === 'yearly' ? 'Annual' : status?.plan === 'monthly' ? 'Monthly' : 'Premium';
  const renews = status?.expiresAt ? new Date(status.expiresAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : null;

  async function doSignIn() { setBusy(true); await signInWithAlerts(signIn); setBusy(false); }

  async function doRestore() {
    setBusy(true);
    try {
      const { restored } = await restorePurchases();
      await forceRefresh();
      Alert.alert(restored > 0 ? 'Purchases restored' : 'Nothing to restore', restored > 0 ? 'Your premium access is back.' : 'We could not find an active purchase on this Google account.');
    } catch (e: any) {
      Alert.alert('Could not restore', e?.message || 'Try again.');
    } finally { setBusy(false); }
  }

  if (authLoading || (isSignedIn && premiumLoading && !isPremium)) return <Surface style={{ height: 90, marginBottom: 16 }} />;

  const star = (
    <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: look.chip, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name="star" size={22} color={look.fg} />
    </View>
  );
  const link = (label: string, onPress: () => void) => (
    <Pressable onPress={onPress} disabled={busy} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={{ paddingVertical: 4 }}>
      <Ink muted style={{ fontSize: 12, fontWeight: '700', textDecorationLine: 'underline' }}>{label}</Ink>
    </Pressable>
  );

  // ── Not Premium yet: Notify's card ──
  if (!isSignedIn || !isPremium) {
    const fg = T.onAccent ?? '#FFFFFF';
    const subFg = T.onAccent ? `${T.onAccent}CC` : 'rgba(255,255,255,0.84)';
    const chipBg = 'rgba(255,255,255,0.2)';
    const button = (label: string, onPress: () => void, solid: boolean, icon?: boolean) => (
      <Pressable onPress={onPress} disabled={busy} accessibilityRole="button" accessibilityLabel={label}
        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: solid ? '#FFFFFF' : chipBg, borderRadius: 12, paddingVertical: 12, opacity: busy ? 0.6 : 1 }}>
        {icon ? <GoogleGIcon size={14} /> : null}
        <Text style={{ color: solid ? '#0F172A' : fg, fontWeight: '800', fontSize: 13, fontFamily }}>{label}</Text>
      </Pressable>
    );
    const small = (label: string, onPress: () => void) => (
      <Pressable onPress={onPress} disabled={busy} accessibilityRole="button" hitSlop={6} style={{ paddingVertical: 4 }}>
        <Text style={{ color: subFg, fontSize: 12, fontWeight: '700', textDecorationLine: 'underline', fontFamily }}>{label}</Text>
      </Pressable>
    );
    return (
      <View style={{ backgroundColor: T.cardFill ?? T.accent, borderRadius: 18, padding: 16, marginBottom: 16 }}>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 14 }}>
          <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: chipBg, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="star" size={22} color={fg} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: fg, fontFamily }}>MedNotes Premium</Text>
            <Text numberOfLines={1} style={{ fontSize: 12, color: subFg, marginTop: 2, fontFamily }}>
              {isSignedIn ? `Signed in as ${user?.email || user?.name}` : 'Sign in with Google to unlock Premium.'}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {isSignedIn ? (
            <>
              {button('Upgrade to Pro', () => router.push('/sub/paywall'), true)}
              {button('Sign out', () => { void signOut(); }, false)}
            </>
          ) : (
            <>
              {button('Sign in', doSignIn, true, true)}
              {button('View Plans', () => router.push('/sub/paywall'), false)}
            </>
          )}
        </View>
        {isSignedIn ? (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
            {small('Restore purchases', doRestore)}
            {small('Delete account', () => startDeleteAccountFlow({ onComplete: () => { void signOut(); void clearProfile(); } }))}
          </View>
        ) : null}
      </View>
    );
  }

  // ── Premium ──
  const plan = status?.plan === 'lifetime' ? 'Lifetime plan, yours for life'
    : renews ? `${planLabel} plan · ${status?.willRenew ? 'renews' : 'ends'} ${renews}` : `${planLabel} plan`;
  return (
    <Surface style={{ padding: 16, marginBottom: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        {star}
        <View style={{ flex: 1 }}>
          <Ink numberOfLines={1} style={{ fontSize: 15, fontWeight: '800' }}>MedNotes Premium</Ink>
          <Ink muted numberOfLines={1} style={{ fontSize: 12 }}>Signed in as {user?.email || user?.name}</Ink>
          <Ink muted numberOfLines={1} style={{ fontSize: 12 }}>{plan}</Ink>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <ThemeButton label="Manage" hint="Manage subscription" disabled={busy} style={{ flex: 1 }} onPress={() => { void Linking.openURL(PLAY_SUBSCRIPTIONS); }} />
        <ThemeButton variant="secondary" label="Sign out" disabled={busy} style={{ flex: 1 }} onPress={() => { void signOut(); }} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
        <View />
        {link('Delete account', () => startDeleteAccountFlow({ onComplete: () => { void signOut(); void clearProfile(); } }))}
      </View>
    </Surface>
  );
}

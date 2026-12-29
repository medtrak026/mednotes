// app/sub/paywall.tsx
// Sign-in + upgrade plan picker. Defaults to Annual. Lifetime shown below as a tile.
// Prices are fetched live from the Play Store at runtime, never hardcoded.

import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, Alert, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useTheme } from '@/theme/styles';
import { useAuth } from '@/hooks/useAuth';
import { usePremium } from '@/hooks/usePremium';
import { useProducts } from '@/hooks/useProducts';
import {
  initBilling, teardownBilling, registerPurchaseListeners,
  buySubscription, buyProduct,
} from '@/services/billing';
import { ErrorCode } from 'expo-iap';
import { BackButton, Card, Button } from '@/components/ui';
import { signInWithAlerts } from '@/lib/signInFlow';
import { Ink, Surface, useLook } from '@/components/Surface';

type PlanChoice = 'monthly' | 'annual' | 'lifetime';

const FEATURES = [
  { icon: 'library-outline',          label: 'Unlimited access to all notes' },
  { icon: 'cloud-download-outline',   label: 'Download all notes' },
  { icon: 'refresh-outline',          label: 'Receive and download note updates' },
  { icon: 'color-palette-outline',    label: 'Exclusive app themes' },
  { icon: 'text-outline',             label: 'Exclusive app fonts' },
  { icon: 'layers-outline',           label: 'Unlock extra reader backgrounds' },
  { icon: 'book-outline',             label: 'Unlock extra reader fonts' },
  { icon: 'stats-chart-outline',      label: 'Unlock advanced analytics' },
  { icon: 'document-text-outline',    label: 'Export analytics as a report' },
  { icon: 'person-circle-outline',    label: 'Profile update' },
  { icon: 'notifications-outline',    label: 'Receive study reminders' },
  { icon: 'albums-outline',           label: 'Unlock quiz and flashcard engine' },
  { icon: 'sparkles-outline',         label: 'Receive flashcard and new quiz updates' },
  { icon: 'rocket-outline',           label: 'Future updates at no extra cost' },
  { icon: 'people-outline',           label: 'Compete with friends in quizzes' },
  { icon: 'trophy-outline',           label: 'Unlock QuizTrivia and leaderboard' },
  { icon: 'code-slash-outline',       label: 'Support the development of MedNotes' },
  { icon: 'heart-outline',            label: 'Support the developer' },
] as const;

export default function PaywallScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const look = useLook('card');
  const router = useRouter();
  const { isSignedIn, signIn } = useAuth();
  const { refresh } = usePremium();
  const products = useProducts();

  const [plan, setPlan] = useState<PlanChoice>('annual');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    initBilling().catch(() => {});
    registerPurchaseListeners({
      onSuccess: async () => {
        await refresh();
        setLoading(false);
        Alert.alert('Welcome to MedNotes Premium', 'Every note is now unlocked.', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      },
      onError: (e) => {
        setLoading(false);
        // ErrorCode.UserCancelled fires when the user dismisses the Play sheet.
        // That is not a real error to show, just a quiet bail-out.
        if (e.code !== ErrorCode.UserCancelled) {
          Alert.alert('Purchase failed', e.message || 'Try again.');
        }
      },
    });
    return () => { teardownBilling().catch(() => {}); };
  }, [refresh, router]);

  async function handleSignIn() {
    setLoading(true);
    await signInWithAlerts(signIn);
    setLoading(false);
  }

  async function handleStart() {
    if (!isSignedIn) return handleSignIn();
    try {
      setLoading(true);
      if (plan === 'monthly')  await buySubscription('monthly');
      if (plan === 'annual')   await buySubscription('yearly');
      if (plan === 'lifetime') await buyProduct('lifetime');
    } catch (e: any) {
      setLoading(false);
      Alert.alert('Could not start purchase', e?.message || 'Try again.');
    }
  }

  const ctaLabel = loading
    ? 'Processing…'
    : !isSignedIn
    ? 'Sign in with Google to continue'
    : plan === 'monthly'
    ? 'Start Monthly Plan'
    : plan === 'annual'
    ? 'Start Annual Plan'
    : 'Get Lifetime Access';

  return (
    <SafeAreaView style={S.app}>
      <ScrollView
        overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton />

        <View style={{ alignItems: 'center', marginBottom: 20 }}>
          <Image source={require('@/assets/icon.png')} style={{ width: 56, height: 56, borderRadius: 14 }} resizeMode="cover" />
          <Text style={{ fontSize: 24, fontWeight: '900', color: '#A78BFA', marginTop: 6, letterSpacing: -0.5, fontFamily }}>
            MedNotes Premium
          </Text>
          <Text style={{ fontSize: 13, color: T.muted, marginTop: 4, textAlign: 'center', fontFamily }}>
            Study smarter with every note unlocked
          </Text>
        </View>

        {/* Features */}
        <Surface style={{ borderRadius: 16, paddingHorizontal: 14, marginBottom: 20 }}>
          {FEATURES.map((f, i) => (
            <View
              key={f.label}
              style={{
                flexDirection: 'row', alignItems: 'center', gap: 12,
                paddingVertical: 12,
                borderBottomWidth: i < FEATURES.length - 1 ? 1 : 0,
                borderBottomColor: look.colored ? look.chip : T.border,
              }}
            >
              <Ionicons name={f.icon as any} size={20} color={look.colored ? look.fg : T.accent} />
              <Ink style={{ flex: 1, fontSize: 13, fontWeight: '500' }}>{f.label}</Ink>
            </View>
          ))}
        </Surface>

        {/* Monthly + Annual, prices come live from Play Store */}
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
          {([
            { id: 'monthly', label: 'Monthly', price: products.monthly?.displayPrice, sub: 'per month' },
            { id: 'annual',  label: 'Annual',  price: products.yearly?.displayPrice,  sub: 'per year', badge: 'BEST VALUE' },
          ] as { id: PlanChoice; label: string; price: string | undefined; sub: string; badge?: string }[]).map(p => (
            <Pressable
              key={p.id}
              onPress={() => setPlan(p.id)}
              style={{
                flex: 1, borderRadius: 14,
                borderWidth: 2, borderColor: plan === p.id ? '#7C3AED' : T.border,
                backgroundColor: plan === p.id ? '#7C3AED15' : T.cardLight,
                padding: 14, alignItems: 'center', position: 'relative',
              }}
            >
              {p.badge && (
                <View style={{ position: 'absolute', top: -9, alignSelf: 'center', backgroundColor: '#7C3AED', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 }}>
                  <Text style={{ fontSize: 9, fontWeight: '800', color: '#fff', letterSpacing: 1, fontFamily }}>{p.badge}</Text>
                </View>
              )}
              <Text style={{ fontSize: 10, fontWeight: '700', color: plan === p.id ? '#A78BFA' : T.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 3, fontFamily }}>{p.label}</Text>
              {products.loading ? (
                <ActivityIndicator size="small" color={plan === p.id ? '#A78BFA' : T.muted} style={{ height: 24 }} />
              ) : (
                <Text style={{ fontSize: 20, fontWeight: '900', color: plan === p.id ? '#A78BFA' : T.text, fontFamily }}>
                  {p.price ?? '—'}
                </Text>
              )}
              <Text style={{ fontSize: 10, color: T.muted, marginTop: 2, fontFamily, textAlign: 'center' }}>{p.sub}</Text>
            </Pressable>
          ))}
        </View>

        {/* Lifetime */}
        <Pressable
          onPress={() => setPlan('lifetime')}
          style={{
            borderRadius: 14,
            borderWidth: 2,
            borderColor: plan === 'lifetime' ? '#F59E0B' : T.border,
            backgroundColor: plan === 'lifetime' ? '#F59E0B12' : T.cardLight,
            padding: 14, marginBottom: 16, position: 'relative',
          }}
        >
          <View style={{ position: 'absolute', top: -9, left: 16, backgroundColor: '#F59E0B', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 99 }}>
            <Text style={{ fontSize: 9, fontWeight: '800', color: '#fff', letterSpacing: 1, fontFamily }}>LIMITED TIME · EARLY ACCESS</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={{ fontSize: 10, fontWeight: '700', color: plan === 'lifetime' ? '#F59E0B' : T.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 3, fontFamily }}>Lifetime</Text>
              {products.loading ? (
                <ActivityIndicator size="small" color={plan === 'lifetime' ? '#F59E0B' : T.muted} style={{ height: 24, alignSelf: 'flex-start' }} />
              ) : (
                <Text style={{ fontSize: 20, fontWeight: '900', color: plan === 'lifetime' ? '#F59E0B' : T.text, fontFamily }}>
                  {products.lifetime?.displayPrice ?? '—'}
                </Text>
              )}
              <Text style={{ fontSize: 10, color: T.muted, marginTop: 2, fontFamily }}>one time payment, access forever</Text>
            </View>
            <Text style={{ fontSize: 10, color: T.muted, marginTop: 2, fontFamily, textAlign: 'right', maxWidth: 130 }}>
              For early supporters of MedNotes{'\''}s development
            </Text>
          </View>
        </Pressable>

        {products.error && (
          <Pressable
            onPress={products.refresh}
            style={{ marginBottom: 10, paddingVertical: 6, alignItems: 'center' }}
          >
            <Text style={{ fontSize: 12, color: '#EF4444', fontFamily, textAlign: 'center' }}>
              Could not load prices. Tap to retry.
            </Text>
          </Pressable>
        )}

        <Button
          label={ctaLabel}
          onPress={handleStart}
          disabled={loading}
        />

        <Text style={{ textAlign: 'center', marginTop: 12, fontSize: 11, color: T.muted, fontFamily }}>
          {plan === 'lifetime'
            ? 'One-time payment via Google Play · No renewals ever'
            : 'Secure payment via Google Play Billing · Cancel anytime'}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

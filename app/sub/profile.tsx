// app/sub/profile.tsx
// Clean Profile screen:
// - Displays only the Profile Card with avatar/photo picker, name, email, Google auto-fill,
//   and Title / Level / School tags (matching MedTrak layout).
// - Tapping "Edit Profile" opens a standalone popup Modal with Discard / Save buttons.
// - Fixed keyboard collapse bug (TextInputs are never wrapped in an inline render component).

import { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/theme/styles';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { BackButton } from '@/components/ui';
import { GoogleGIcon } from '@/components/GoogleGIcon';
import { signInWithAlerts } from '@/lib/signInFlow';

export default function ProfileScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const { isSignedIn, signIn } = useAuth();
  const { profile, updateProfile } = useProfile();

  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [school, setSchool] = useState('');
  const [level, setLevel] = useState('');
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);

  const fg = T.onAccent ?? '#FFFFFF';
  const subFg = T.onAccent ? T.onAccent + 'CC' : 'rgba(255,255,255,0.84)';
  const chipBg = 'rgba(255,255,255,0.22)';

  const tags = [profile.title, profile.level, profile.school].filter(Boolean);

  function openEditModal() {
    setName(profile.name);
    setEmail(profile.email);
    setPhone(profile.phone);
    setSchool(profile.school);
    setLevel(profile.level);
    setTitle(profile.title);
    setEditOpen(true);
  }

  // Android's own photo picker needs no permission.
  async function pickPhoto() {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
      const picked = res.canceled ? null : res.assets[0]?.uri;
      if (!picked) return;
      // The picker's copy sits in the cache, which the phone may empty at any time.
      const kept = `${FileSystem.documentDirectory}profile-${Date.now()}.jpg`;
      await FileSystem.copyAsync({ from: picked, to: kept });
      const old = profile.photoUri;
      await updateProfile({ photoUri: kept });
      if (old?.startsWith('file:')) await FileSystem.deleteAsync(old, { idempotent: true });
    } catch {
      Alert.alert('Could not set photo', 'Please try another picture.');
    }
  }

  async function handleGoogleSignIn() {
    const u = await signInWithAlerts(signIn);
    if (u) {
      await updateProfile({
        name: u.name || profile.name,
        email: u.email || profile.email,
        photoUri: u.avatar || profile.photoUri,
      });
    }
  }

  async function saveChanges() {
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        school: school.trim(),
        level: level.trim(),
        title: title.trim(),
      });
      setEditOpen(false);
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = {
    backgroundColor: T.cardLight,
    color: T.text,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    fontFamily,
  };

  const labelStyle = {
    fontSize: 11,
    fontWeight: '700' as const,
    color: T.muted,
    letterSpacing: 0.8,
    textTransform: 'uppercase' as const,
    marginBottom: 6,
    marginTop: 12,
    fontFamily,
  };

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={S.section}>
        <BackButton />

        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, marginBottom: 16, fontFamily }}>
          Profile
        </Text>

        {/* Standalone Profile Card */}
        <View
          style={{
            backgroundColor: T.cardFill ?? T.accent,
            borderRadius: 20,
            padding: 20,
            alignItems: 'center',
            marginBottom: 16,
            shadowColor: T.accent,
            shadowOpacity: 0.35,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 4 },
            elevation: 6,
          }}
        >
          <Pressable onPress={pickPhoto} accessibilityRole="button" accessibilityLabel="Choose profile photo">
            <View
              style={{
                width: 88,
                height: 88,
                borderRadius: 44,
                backgroundColor: chipBg,
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {profile.photoUri ? (
                <Image source={{ uri: profile.photoUri }} style={{ width: 88, height: 88 }} />
              ) : (
                <Ionicons name="person" size={42} color={fg} />
              )}
            </View>
            <View
              style={{
                position: 'absolute',
                right: 0,
                bottom: 0,
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: '#FFFFFF',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="camera" size={15} color="#0F172A" />
            </View>
          </Pressable>

          <Text style={{ fontSize: 20, fontWeight: '800', color: fg, marginTop: 14, fontFamily }}>
            {profile.name || 'Your Name'}
          </Text>
          <Text style={{ fontSize: 13, color: subFg, marginTop: 3, fontFamily }}>
            {profile.email || 'Tap Edit Profile to add your details'}
          </Text>
          {profile.phone ? (
            <Text style={{ fontSize: 12, color: subFg, marginTop: 2, fontFamily }}>{profile.phone}</Text>
          ) : null}

          {/* Tags under the profile card: Title, Level/Year, School */}
          {tags.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 14 }}>
              {tags.map((tag, idx) => (
                <View key={`${tag}-${idx}`} style={{ backgroundColor: chipBg, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 }}>
                  <Text style={{ color: fg, fontSize: 12, fontWeight: '700', fontFamily }}>{tag}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Action buttons */}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 18, width: '100%' }}>
            <Pressable
              onPress={openEditModal}
              style={({ pressed }) => ({
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                backgroundColor: '#FFFFFF',
                borderRadius: 12,
                paddingVertical: 12,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Ionicons name="create-outline" size={16} color="#0F172A" />
              <Text style={{ color: '#0F172A', fontWeight: '800', fontSize: 13, fontFamily }}>
                Edit Profile
              </Text>
            </Pressable>

            {!isSignedIn && (
              <Pressable
                onPress={handleGoogleSignIn}
                style={({ pressed }) => ({
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  backgroundColor: chipBg,
                  borderRadius: 12,
                  paddingVertical: 12,
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <GoogleGIcon size={14} />
                <Text style={{ color: fg, fontWeight: '800', fontSize: 13, fontFamily }}>
                  Google Fill
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Edit Profile Popup Modal (Discard / Save) */}
      <Modal visible={editOpen} transparent statusBarTranslucent animationType="fade" onRequestClose={() => setEditOpen(false)}>
        <KeyboardAvoidingView
          behavior="padding"
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 }}
        >
          <View style={{ backgroundColor: T.card, borderRadius: 22, padding: 20, maxHeight: '82%', flexShrink: 1 }}>
            <Text style={{ fontSize: 19, fontWeight: '800', color: T.text, marginBottom: 4, fontFamily }}>
              Edit Profile
            </Text>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
              <Text style={labelStyle}>Full Name</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Enter your name"
                placeholderTextColor={T.muted}
                style={inputStyle}
              />

              <Text style={labelStyle}>Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={T.muted}
                keyboardType="email-address"
                autoCapitalize="none"
                style={inputStyle}
              />

              <Text style={labelStyle}>Phone Number</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="+123"
                placeholderTextColor={T.muted}
                keyboardType="phone-pad"
                style={inputStyle}
              />

              <Text style={labelStyle}>School</Text>
              <TextInput
                value={school}
                onChangeText={setSchool}
                placeholder="e.g. KNUST, Harvard, Oxford"
                placeholderTextColor={T.muted}
                style={inputStyle}
              />

              <Text style={labelStyle}>Level</Text>
              <TextInput
                value={level}
                onChangeText={setLevel}
                placeholder="Level 300 / Year 3"
                placeholderTextColor={T.muted}
                style={inputStyle}
              />

              <Text style={labelStyle}>Title</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Student, Doctor, Engineer"
                placeholderTextColor={T.muted}
                style={inputStyle}
              />
            </ScrollView>

            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
              <Pressable onPress={() => setEditOpen(false)} style={{ paddingVertical: 10, paddingHorizontal: 16 }}>
                <Text style={{ color: T.muted, fontWeight: '700', fontSize: 14, fontFamily }}>Discard</Text>
              </Pressable>
              <Pressable
                onPress={saveChanges}
                disabled={saving}
                style={{
                  backgroundColor: T.cardFill ?? T.accent,
                  borderRadius: 12,
                  paddingVertical: 10,
                  paddingHorizontal: 20,
                  opacity: saving ? 0.6 : 1,
                }}
              >
                <Text style={{ color: T.onAccent ?? '#FFFFFF', fontWeight: '800', fontSize: 14, fontFamily }}>
                  {saving ? 'Saving...' : 'Save'}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

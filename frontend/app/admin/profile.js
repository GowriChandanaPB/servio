
import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { useAuth } from '../../src/context/AuthContext';
import { Header, PrimaryButton, useUiStyles } from '../../src/components/AppUI';

export default function AdminProfileScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const { user, logout, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const saveProfile = async () => {
    const digits = phone.replace(/\D/g, '');
    if (fullName.trim().length < 2 || digits.length < 7 || digits.length > 15) {
      setError('Enter a full name and a phone number containing 7 to 15 digits.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await updateProfile({ full_name: fullName.trim(), phone: phone.trim() });
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
          'Your profile could not be updated. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const signOut = () => {
    Alert.alert('Sign out?', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/login');
        },
      },
    ]);
  };

  return (
    <View style={uiStyles.screen}>
      <Header title="Admin profile" />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <MaterialCommunityIcons name="account-tie-outline" size={37} color={colors.primary} />
          </View>
          <Text style={styles.name}>{user?.full_name || 'Administrator'}</Text>
          <Text style={styles.role}>SERVIO ADMINISTRATOR</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.label}>Full name</Text>
          <Text style={styles.value}>{user?.full_name || '—'}</Text>
          <View style={styles.divider} />
          <Text style={styles.label}>Email address</Text>
          <Text style={styles.value}>{user?.email || '—'}</Text>
          <View style={styles.divider} />
          <Text style={styles.label}>Phone number</Text>
          <Text style={styles.value}>{user?.phone || '—'}</Text>
          <View style={styles.divider} />
          <Text style={styles.label}>Account role</Text>
          <Text style={styles.value}>{user?.role || 'ADMIN'}</Text>
        </View>

        <View style={styles.editCard}>
          <Text style={styles.editHeading}>Edit profile</Text>
          <Text style={styles.label}>Full name</Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
            style={styles.input}
            accessibilityLabel="Admin full name"
          />
          <Text style={styles.label}>Phone number</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            style={styles.input}
            accessibilityLabel="Admin phone number"
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={styles.saveButton}>
            <PrimaryButton
              title="Save changes"
              onPress={saveProfile}
              disabled={saving}
              loading={saving}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.menu} onPress={() => router.replace('/admin')}>
          <MaterialCommunityIcons name="view-dashboard-outline" size={21} color={colors.primary} />
          <Text style={styles.menuText}>Back to dashboard</Text>
          <MaterialCommunityIcons name="chevron-right" size={20} color={colors.secondaryText} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menu} onPress={() => router.push('/settings')}>
          <MaterialCommunityIcons name="cog-outline" size={21} color={colors.primary} />
          <Text style={styles.menuText}>Settings and appearance</Text>
          <MaterialCommunityIcons name="chevron-right" size={20} color={colors.secondaryText} />
        </TouchableOpacity>

        <View style={styles.signOut}>
          <PrimaryButton title="Sign out" onPress={signOut} />
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  content: { padding: 20, paddingBottom: 36 },
  profileCard: { backgroundColor: colors.primaryLight, borderRadius: 17, padding: 22, alignItems: 'center' },
  avatar: { width: 75, height: 75, borderRadius: 24, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 19, fontWeight: '900', color: colors.text, marginTop: 12 },
  role: { fontSize: 9, fontWeight: '900', letterSpacing: 1, color: colors.primaryDark, marginTop: 6 },
  infoCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 15, padding: 15, marginTop: 16 },
  editCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 15, padding: 15, marginTop: 14 },
  editHeading: { fontSize: 14, color: colors.text, fontWeight: '800', marginBottom: 8 },
  label: { fontSize: 10, color: colors.secondaryText, fontWeight: '700' },
  value: { fontSize: 13, color: colors.text, fontWeight: '700', marginTop: 5 },
  input: { minHeight: 44, color: colors.text, backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1, borderRadius: 10, paddingHorizontal: 11, marginTop: 6, marginBottom: 13, fontSize: 12 },
  error: { color: colors.danger, fontSize: 11, marginTop: 4 },
  saveButton: { marginTop: 12 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 13 },
  menu: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 15, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 13, marginTop: 15 },
  menuText: { flex: 1, color: colors.text, fontWeight: '700', fontSize: 12 },
  signOut: { marginTop: 24 },
});

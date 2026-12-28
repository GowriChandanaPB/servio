import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { useAuth } from '../src/context/AuthContext';
import { Header, PrimaryButton, useUiStyles } from '../src/components/AppUI';
import BottomNavigation from '../src/components/BottomNavigation';

export default function ProfileScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const { user, updateProfile, logout } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const saveProfile = async () => {
    if (fullName.trim().length < 2) {
      setError('Enter your full name using at least 2 characters.');
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      setError('Enter a phone number containing 7 to 15 digits.');
      return;
    }

    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await updateProfile({ full_name: fullName.trim(), phone: phone.trim() });
      setSaved(true);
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
    Alert.alert('Sign out?', 'You will need to log in again to access your account.', [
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
      <Header title="My profile" back={false} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <MaterialCommunityIcons name="account-outline" size={34} color={colors.primary} />
          </View>
          <Text style={styles.name}>{user?.full_name || 'Your account'}</Text>
          <Text style={styles.email}>{user?.email || ''}</Text>
        </View>

        <TouchableOpacity style={styles.link} onPress={() => router.push('/bookings')}>
          <MaterialCommunityIcons name="calendar-month-outline" size={21} color={colors.primary} />
          <Text style={styles.linkText}>My bookings</Text>
          <MaterialCommunityIcons name="chevron-right" size={20} color={colors.secondaryText} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.link} onPress={() => router.push('/services')}>
          <MaterialCommunityIcons name="view-grid-outline" size={21} color={colors.primary} />
          <Text style={styles.linkText}>Browse services</Text>
          <MaterialCommunityIcons name="chevron-right" size={20} color={colors.secondaryText} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.link} onPress={() => router.push('/settings')}>
          <MaterialCommunityIcons name="cog-outline" size={21} color={colors.primary} />
          <Text style={styles.linkText}>Settings and appearance</Text>
          <MaterialCommunityIcons name="chevron-right" size={20} color={colors.secondaryText} />
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Personal information</Text>
        <Text style={styles.label}>Full name</Text>
        <TextInput
          value={fullName}
          onChangeText={value => { setFullName(value); setSaved(false); }}
          autoCapitalize="words"
          placeholder="Full name"
          placeholderTextColor={colors.secondaryText}
          style={uiStyles.input}
          accessibilityLabel="Full name"
        />
        <Text style={styles.label}>Phone number</Text>
        <TextInput
          value={phone}
          onChangeText={value => { setPhone(value); setSaved(false); }}
          keyboardType="phone-pad"
          placeholder="Phone number"
          placeholderTextColor={colors.secondaryText}
          style={uiStyles.input}
          accessibilityLabel="Phone number"
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {saved ? <Text style={styles.success}>Profile updated.</Text> : null}
        <View style={styles.saveButton}>
          <PrimaryButton
            title="Save changes"
            onPress={saveProfile}
            disabled={saving}
            loading={saving}
          />
        </View>
        <TouchableOpacity style={styles.signOut} onPress={signOut}>
          <Text style={styles.signOutText}>Sign out</Text>
        </TouchableOpacity>
      </ScrollView>
      <BottomNavigation activeTab="profile" />
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  content: { padding: 20, paddingBottom: 35 },
  identity: { alignItems: 'center', paddingVertical: 16, marginBottom: 14 },
  avatar: { width: 68, height: 68, borderRadius: 22, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  name: { color: colors.text, fontSize: 18, fontWeight: '900', marginTop: 10 },
  email: { color: colors.secondaryText, fontSize: 12, marginTop: 4 },
  link: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 13, marginBottom: 9, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12 },
  linkText: { flex: 1, color: colors.text, fontSize: 12, fontWeight: '700' },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: '800', marginTop: 20, marginBottom: 15 },
  label: { color: colors.text, fontSize: 11, fontWeight: '700', marginBottom: 7, marginTop: 13 },
  error: { color: colors.danger, fontSize: 12, marginTop: 12 },
  success: { color: colors.success, fontSize: 12, marginTop: 12 },
  saveButton: { marginTop: 20 },
  signOut: { alignItems: 'center', padding: 16, marginTop: 8 },
  signOutText: { color: colors.danger, fontSize: 13, fontWeight: '800' },
});
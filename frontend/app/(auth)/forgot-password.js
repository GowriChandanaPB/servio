import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';

export default function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const params = useLocalSearchParams();
  const initialEmail = Array.isArray(params.email) ? params.email[0] : params.email;
  const [email, setEmail] = useState(initialEmail || '');
  const [error, setError] = useState('');

  const requestReset = () => {
    setError('');
    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Enter a valid email address.');
      return;
    }

    Alert.alert(
      'Password reset unavailable',
      'This app’s backend does not provide password reset yet. No email was sent and your password has not changed.',
      [{ text: 'Back to login', onPress: () => router.replace('/login') }]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.safe}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <TouchableOpacity
              style={styles.back}
              onPress={() => router.replace('/login')}
              accessibilityLabel="Back to login"
            >
              <MaterialCommunityIcons name="arrow-left" size={21} color={colors.text} />
            </TouchableOpacity>

            <View style={styles.heroIcon}>
              <MaterialCommunityIcons name="lock-question" size={31} color={colors.primary} />
            </View>
            <Text style={styles.eyebrow}>ACCOUNT ACCESS</Text>
            <Text style={styles.title}>Forgot password?</Text>
            <Text style={styles.subtitle}>
              Enter the email address associated with your Servio account.
            </Text>

            <Text style={styles.label}>Email address</Text>
            <TextInput
              value={email}
              onChangeText={value => { setEmail(value); setError(''); }}
              placeholder="you@example.com"
              placeholderTextColor={colors.secondaryText}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              style={styles.input}
              accessibilityLabel="Email address"
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}

            <View style={styles.notice}>
              <MaterialCommunityIcons name="information-outline" size={19} color={colors.primaryDark} />
              <Text style={styles.noticeText}>
                Password reset is not available yet because the backend has no recovery endpoint.
              </Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.button} onPress={requestReset} activeOpacity={0.85}>
              <Text style={styles.buttonText}>Continue</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.loginLink} onPress={() => router.replace('/login')}>
              <Text style={styles.loginText}>Return to login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = colors => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, paddingHorizontal: 25 },
  content: { flexGrow: 1, paddingTop: 12, paddingBottom: 20 },
  back: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, marginBottom: 30 },
  heroIcon: { width: 62, height: 62, alignItems: 'center', justifyContent: 'center', borderRadius: 19, backgroundColor: colors.primaryLight, marginBottom: 22 },
  eyebrow: { color: colors.primaryDark, fontSize: 10, fontWeight: '800', marginBottom: 8 },
  title: { color: colors.text, fontSize: 28, fontWeight: '900' },
  subtitle: { color: colors.secondaryText, fontSize: 13, lineHeight: 19, marginTop: 8, marginBottom: 27 },
  label: { color: colors.text, fontSize: 12, fontWeight: '700', marginBottom: 8 },
  input: { height: 48, borderRadius: 11, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: 14, fontSize: 13, color: colors.text },
  error: { color: colors.danger, fontSize: 11, marginTop: 8 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderRadius: 12, backgroundColor: colors.primaryLight, padding: 13, marginTop: 20 },
  noticeText: { flex: 1, color: colors.primaryDark, fontSize: 11, lineHeight: 16 },
  footer: { paddingTop: 10, paddingBottom: 8 },
  button: { minHeight: 49, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  loginLink: { alignItems: 'center', padding: 14 },
  loginText: { color: colors.primaryDark, fontSize: 12, fontWeight: '700' },
});

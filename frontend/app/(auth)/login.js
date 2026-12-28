
import { useState } from 'react';
import {
  ActivityIndicator,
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
import { router } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';

export default function LoginScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);
      const user = await login(email.trim().toLowerCase(), password);
      router.replace(user.role === 'ADMIN' ? '/admin' : '/home');
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to log in. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView edges={['bottom']} style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.safe}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scroll}
          >
            <TouchableOpacity
              style={styles.back}
              onPress={() => router.replace('/')}
            >
              <Text style={styles.backIcon}>‹</Text>
            </TouchableOpacity>

            <Text style={styles.eyebrow}>YOUR SERVIO ACCOUNT</Text>
            <Text style={styles.heading}>Welcome back</Text>
            <Text style={styles.subtitle}>
              Log in to manage your home services.
            </Text>

            <Text style={styles.label}>Email address</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor={colors.secondaryText}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <View style={styles.passwordGroup}>
              <Text style={styles.passwordLabel}>Password</Text>
              <View style={styles.passwordInputWrap}>
                <Text style={styles.lockIcon}>♙</Text>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter your password"
                  placeholderTextColor={colors.secondaryText}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Text style={styles.eye}>
                    {showPassword ? '◉' : '◎'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={styles.forgot}
              onPress={() => router.push({ pathname: '/forgot-password', params: { email } })}
            >
              <Text style={styles.link}>Forgot password?</Text>
            </TouchableOpacity>

            {!!error && <Text style={styles.error}>{error}</Text>}

            <View style={styles.securityBanner}>
              <Text style={styles.securityIcon}>♢</Text>
              <Text style={styles.securityText}>
                Your information stays private and secure.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.registerLink}
              onPress={() => router.push('/register')}
            >
              <Text style={styles.link}>
                New here? Create an account
              </Text>
            </TouchableOpacity>
          </ScrollView>

          <View style={styles.bottom}>
            <TouchableOpacity
              style={[styles.button, loading && styles.disabled]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Log in</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = colors => StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: 25,
  },
  scroll: {
    paddingTop: 12,
    paddingBottom: 15,
    flexGrow: 1,
  },
  back: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    paddingLeft: 12,
    marginBottom: 22,
  },
  backIcon: {
    fontSize: 28,
    lineHeight: 31,
    color: colors.primaryDark,
  },
  eyebrow: {
    color: colors.primaryDark,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.2,
    marginBottom: 8,
  },
  heading: {
    color: colors.text,
    fontSize: 29,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  subtitle: {
    color: colors.secondaryText,
    fontSize: 13,
    marginTop: 7,
    marginBottom: 13,
  },
  label: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 7,
  },
  input: {
    height: 45,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    fontSize: 13,
    color: colors.text,
  },
  passwordGroup: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10,
    marginTop: 13,
  },
  passwordLabel: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  passwordInputWrap: {
    height: 43,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
  },
  lockIcon: {
    fontSize: 18,
    color: colors.text,
    marginRight: 8,
  },
  passwordInput: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
  },
  eye: {
    fontSize: 21,
    color: colors.text,
    paddingHorizontal: 3,
  },
  forgot: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  link: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: '700',
  },
  securityBanner: {
    minHeight: 40,
    backgroundColor: colors.primaryLight,
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 1,
  },
  securityIcon: {
    color: colors.primaryDark,
    fontSize: 19,
    marginRight: 10,
  },
  securityText: {
    color: colors.primaryDark,
    fontSize: 11,
  },
  registerLink: {
    alignItems: 'center',
    marginTop: 15,
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    marginBottom: 10,
  },
  bottom: {
    paddingTop: 9,
    paddingBottom: 8,
  },
  button: {
    height: 49,
    backgroundColor: colors.primary,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.65,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});

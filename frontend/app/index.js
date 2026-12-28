
import { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { useTheme } from '../src/context/ThemeContext';

export default function Index() {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    const timer = setTimeout(async () => {
      try {
        if (user) {
          router.replace(user.role === 'ADMIN' ? '/admin' : '/home');
          return;
        }

        const completed = await AsyncStorage.getItem(
          'servio_onboarding_completed'
        );

        router.replace(
          completed === 'true' ? '/login' : '/onboarding'
        );
      } catch {
        router.replace('/onboarding');
      }
    }, 1700);

    return () => clearTimeout(timer);
  }, [loading, user]);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.container}>
        <View style={styles.logoContainer}>
          <MaterialCommunityIcons
            name="home-outline"
            size={53}
            color={colors.primary}
          />
        </View>

        <Text style={styles.brand}>Servio</Text>
        <Text style={styles.tagline}>
          Your home services, simplified.
        </Text>

        <Text style={styles.footer}>
          TRUSTED HELP FOR YOUR HOME
        </Text>
      </View>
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
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
  },
  logoContainer: {
    height: 98,
    width: 98,
    borderRadius: 24,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 17,
  },
  brand: {
    color: colors.text,
    fontSize: 56,
    fontWeight: '800',
    letterSpacing: -1.5,
  },
  tagline: {
    color: colors.secondaryText,
    fontSize: 13,
    marginTop: 10,
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    color: colors.secondaryText,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});

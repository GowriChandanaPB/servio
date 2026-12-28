
import { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useTheme } from '../src/context/ThemeContext';

const slides = [
  {
    image: require('../assets/Photo · onboard1.png'),
    eyebrow: '01 / 03',
    title: 'A little help goes a long way.',
    description:
      'Find trusted local professionals for the jobs that make home feel like home.',
    button: 'Get started',
  },
  {
    image: require('../assets/Photo · onboard2.png'),
    eyebrow: '02 / 03',
    title: 'Book on your terms.',
    description:
      'Pick a time that works for you. See the full price before you confirm.',
    button: 'Continue',
  },
  {
    image: require('../assets/Photo · onboard3.png'),
    eyebrow: '03 / 03',
    title: 'A home well cared for.',
    description:
      "Follow your booking, contact your pro, and know when they'll arrive.",
    button: 'Create an account',
  },
];

export default function OnboardingScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [current, setCurrent] = useState(0);
  const { width, height } = useWindowDimensions();

  const slide = slides[current];

  const imageSize = Math.min(width - 44, height * 0.39, 360);

  const finishOnboarding = async (destination) => {
    try {
      await AsyncStorage.setItem(
        'servio_onboarding_completed',
        'true'
      );

      router.replace(destination);
    } catch (error) {
      console.error('Unable to save onboarding status:', error);
      router.replace(destination);
    }
  };

  const handleContinue = () => {
    if (current < slides.length - 1) {
      setCurrent((previous) => previous + 1);
    } else {
      finishOnboarding('/register');
    }
  };

  const handleSkip = () => {
    finishOnboarding('/register');
  };

  return (
    <SafeAreaView
      style={styles.safe}
      edges={['bottom']}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.brand}>Servio</Text>

          <TouchableOpacity
            onPress={handleSkip}
            hitSlop={12}
          >
            <Text style={styles.skip}>Skip</Text>
          </TouchableOpacity>
        </View>

        {/* Onboarding content */}
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Illustration */}
          <Image
            source={slide.image}
            style={[
              styles.illustration,
              {
                width: imageSize,
                height: imageSize,
              },
            ]}
            resizeMode="cover"
          />

          {/* Progress indicator */}
          <View style={styles.progressContainer}>
            {slides.map((item, index) => (
              <View
                key={item.eyebrow}
                style={[
                  styles.progressDot,
                  index === current && styles.progressActive,
                ]}
              />
            ))}
          </View>

          {/* Step number */}
          <Text style={styles.eyebrow}>
            {slide.eyebrow}
          </Text>

          {/* Heading */}
          <Text style={styles.title}>
            {slide.title}
          </Text>

          {/* Description */}
          <Text style={styles.description}>
            {slide.description}
          </Text>

          {/* Login link - only third screen */}
          {current === 2 && (
            <TouchableOpacity
              style={styles.loginLink}
              onPress={() => finishOnboarding('/login')}
              activeOpacity={0.7}
            >
              <Text style={styles.loginText}>
                Already have an account? Log in
              </Text>
            </TouchableOpacity>
          )}
        </ScrollView>

        {/* Bottom action */}
        <View style={styles.bottom}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleContinue}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonText}>
              {slide.button}
            </Text>
          </TouchableOpacity>
        </View>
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
    paddingHorizontal: 22,
  },

  header: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  brand: {
    color: colors.primaryDark,
    fontSize: 20,
    fontWeight: '800',
  },

  skip: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: '700',
  },

  content: {
    flex: 1,
  },

  scrollContent: {
    paddingBottom: 12,
  },

  illustration: {
    borderRadius: 23,
    alignSelf: 'center',
    marginTop: 9,
    backgroundColor: colors.muted,
  },

  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 14,
    marginBottom: 12,
  },

  progressDot: {
    width: 8,
    height: 4,
    borderRadius: 4,
    backgroundColor: colors.border,
  },

  progressActive: {
    width: 24,
    backgroundColor: colors.primary,
  },

  eyebrow: {
    color: colors.primaryDark,
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 7,
  },

  title: {
    color: colors.text,
    fontSize: 29,
    fontWeight: '800',
    lineHeight: 36,
    letterSpacing: -0.7,
  },

  description: {
    color: colors.secondaryText,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 7,
  },

  loginLink: {
    alignItems: 'center',
    marginTop: 14,
  },

  loginText: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: '700',
  },

  bottom: {
    paddingTop: 10,
    paddingBottom: 4,
  },

  primaryButton: {
    height: 50,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});

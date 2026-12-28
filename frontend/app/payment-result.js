
import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { useBooking } from '../src/context/BookingContext';
import { PrimaryButton, useUiStyles } from '../src/components/AppUI';

export default function PaymentResultScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const { result } = useLocalSearchParams();
  const { draft, resetDraft } = useBooking();
  const success = result !== 'failed';
  const booking = draft.booking;

  useEffect(() => {
    if (success && !booking) {
      router.replace('/bookings');
    }
  }, [success, booking]);

  const goToBookings = () => {
    resetDraft();
    router.replace('/bookings');
  };

  const goHome = () => {
    resetDraft();
    router.replace('/home');
  };

  if (!success) {
    return (
      <View style={[uiStyles.screen, styles.center]}>
        <View style={[styles.resultIcon, styles.failedIcon]}>
          <MaterialCommunityIcons name="alert-outline" size={34} color={colors.danger} />
        </View>
        <Text style={styles.eyebrow}>BOOKING NOT COMPLETED</Text>
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.description}>
          Your booking was not confirmed. Please return to your bookings or try again.
        </Text>
        <View style={styles.button}>
          <PrimaryButton title="Back to bookings" onPress={goToBookings} />
        </View>
      </View>
    );
  }

  return (
    <View style={[uiStyles.screen, styles.center]}>
      <View style={styles.resultIcon}>
        <MaterialCommunityIcons name="check" size={34} color={colors.success} />
      </View>
      <Text style={styles.eyebrow}>BOOKING CONFIRMED</Text>
      <Text style={styles.title}>You're booked!</Text>
      <Text style={styles.description}>
        Your booking has been submitted successfully.
      </Text>

      <View style={styles.bookingCard}>
        <Text style={styles.bookingNumber}>
          Booking #{String(booking?.id || '').slice(0, 8).toUpperCase()}
        </Text>
        <Text style={styles.service}>{draft.service?.name}</Text>
        <Text style={styles.detail}>{draft.bookingDate} · {draft.timeSlot}</Text>
        <Text style={styles.detail}>{draft.address}</Text>
        <Text style={styles.status}>Status: {booking?.status || 'PENDING'}</Text>
      </View>

      <View style={styles.button}>
        <PrimaryButton title="View my booking" onPress={goToBookings} />
      </View>
      <View style={styles.secondaryButton}>
        <PrimaryButton title="Back to home" onPress={goHome} />
      </View>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  center: { justifyContent: 'center', padding: 24 },
  resultIcon: { width: 76, height: 76, borderRadius: 24, backgroundColor: colors.muted, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 20 },
  failedIcon: { backgroundColor: colors.muted },
  eyebrow: { textAlign: 'center', fontSize: 9, color: colors.primaryDark, fontWeight: '800', marginBottom: 9 },
  title: { textAlign: 'center', fontSize: 27, fontWeight: '900', color: colors.text },
  description: { textAlign: 'center', color: colors.secondaryText, fontSize: 12, lineHeight: 19, marginTop: 9 },
  bookingCard: { borderWidth: 1, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.surface, padding: 17, marginTop: 25 },
  bookingNumber: { fontSize: 13, fontWeight: '800', color: colors.text, marginBottom: 13 },
  service: { fontSize: 14, fontWeight: '800', color: colors.text },
  detail: { fontSize: 11, color: colors.secondaryText, marginTop: 8 },
  status: { fontSize: 11, color: colors.success, fontWeight: '800', marginTop: 13 },
  button: { marginTop: 25 },
  secondaryButton: { marginTop: 10 },
});

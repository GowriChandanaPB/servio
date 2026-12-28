
import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import api from '../src/api/client';
import { useTheme } from '../src/context/ThemeContext';
import { Header, PrimaryButton, useUiStyles } from '../src/components/AppUI';

const reasons = [
  'My plans have changed',
  'I selected the wrong date',
  'I no longer need this service',
  'I want to reschedule',
  'Other',
];

export default function CancelBookingScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const { id } = useLocalSearchParams();
  const [reason, setReason] = useState(reasons[0]);
  const [loading, setLoading] = useState(false);

  const cancel = async () => {
    setLoading(true);
    try {
      await api.patch(`/bookings/${id}/cancel`);
      Alert.alert('Booking cancelled', 'Your booking has been cancelled.', [
        { text: 'OK', onPress: () => router.replace('/bookings') },
      ]);
    } catch (error) {
      Alert.alert(
        'Unable to cancel',
        error.response?.data?.detail || 'Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={uiStyles.screen}>
      <Header title="Booking details" />
      <View style={styles.content}>
        <Text style={styles.eyebrow}>BOOKING #{String(id).slice(0, 8).toUpperCase()}</Text>
        <Text style={uiStyles.title}>Cancel this booking?</Text>
        <Text style={uiStyles.subtitle}>You can't undo this once it's cancelled.</Text>

        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            Your cancellation will be processed according to the booking policy.
          </Text>
        </View>

        <Text style={styles.heading}>Reason for cancellation</Text>
        {reasons.map(item => (
          <TouchableOpacity
            key={item}
            style={styles.option}
            onPress={() => setReason(item)}
          >
            <View style={[styles.radio, reason === item && styles.radioSelected]} />
            <Text style={styles.optionText}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          title={loading ? 'Cancelling...' : 'Confirm cancellation'}
          onPress={cancel}
          loading={loading}
          disabled={loading}
        />
        <TouchableOpacity style={styles.keep} onPress={() => router.back()}>
          <Text style={styles.keepText}>Keep my booking</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  content: { padding: 20 },
  eyebrow: { color: colors.primaryDark, fontSize: 9, fontWeight: '800', marginBottom: 9 },
  notice: { backgroundColor: colors.primaryLight, borderRadius: 12, padding: 13, marginTop: 19 },
  noticeText: { color: colors.primaryDark, fontSize: 11, lineHeight: 17 },
  heading: { fontSize: 14, fontWeight: '800', color: colors.text, marginTop: 24, marginBottom: 12 },
  option: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: 1, borderColor: colors.border, gap: 12 },
  radio: { height: 19, width: 19, borderRadius: 10, borderWidth: 1.5, borderColor: colors.secondaryText },
  radioSelected: { borderWidth: 6, borderColor: colors.primary },
  optionText: { fontSize: 12, color: colors.text },
  footer: { marginTop: 'auto', padding: 16, borderTopWidth: 1, borderColor: colors.border },
  keep: { alignItems: 'center', padding: 15 },
  keepText: { color: colors.primaryDark, fontSize: 12, fontWeight: '700' },
});

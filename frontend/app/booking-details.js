
import { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../src/api/client';
import { useTheme } from '../src/context/ThemeContext';
import { Header, PrimaryButton, EmptyState, useUiStyles } from '../src/components/AppUI';

export default function BookingDetailsScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const { id } = useLocalSearchParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const response = await api.get(`/bookings/${id}`);
      setBooking(response.data);
    } catch (error) {
      console.log('Booking details:', error.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) {
    return <View style={[uiStyles.screen, styles.center]}><ActivityIndicator color={colors.primary} /></View>;
  }

  if (!booking) {
    return (
      <View style={uiStyles.screen}>
        <Header title="Booking details" />
        <View style={uiStyles.content}>
          <EmptyState title="Booking not found" description="We couldn't load this booking." />
        </View>
      </View>
    );
  }

  const status = String(booking.status || '').toUpperCase();
  const steps = [
    { title: 'Booking submitted', detail: 'Your booking request was received.', icon: 'check-circle-outline', done: true },
    { title: 'Booking confirmed', detail: 'Waiting for the service team to confirm.', icon: 'calendar-check-outline', done: ['CONFIRMED', 'COMPLETED'].includes(status) },
    { title: 'Service in progress', detail: 'Your scheduled service will take place.', icon: 'progress-clock', done: status === 'COMPLETED' },
    { title: 'Service completed', detail: 'Your service has been completed.', icon: 'check-all', done: status === 'COMPLETED' },
  ];

  return (
    <View style={uiStyles.screen}>
      <Header title="Booking details" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>BOOKING #{String(booking.id).slice(0, 8).toUpperCase()}</Text>
        <Text style={uiStyles.title}>Your appointment</Text>
        <Text style={styles.status}>{status}</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Booking information</Text>
          {booking.service?.name ? (
            <>
              <Text style={styles.value}>Service</Text>
              <Text style={styles.muted}>{booking.service.name}</Text>
              <View style={styles.divider} />
            </>
          ) : null}
          <Text style={styles.value}>Booking ID</Text>
          <Text style={styles.muted}>{booking.id}</Text>
          <View style={styles.divider} />
          <Text style={styles.value}>Date and time</Text>
          <Text style={styles.muted}>{booking.booking_date} · {booking.time_slot}</Text>
          <View style={styles.divider} />
          <Text style={styles.value}>Service address</Text>
          <Text style={styles.muted}>{booking.address}</Text>
          <View style={styles.divider} />
          <Text style={styles.value}>Total amount</Text>
          <Text style={styles.amount}>${Number(booking.total_amount).toFixed(2)}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Booking status</Text>
          {steps.map((step, index) => (
            <View key={step.title} style={styles.timelineRow}>
              <View style={styles.timelineIcon}>
                <MaterialCommunityIcons
                  name={step.icon}
                  size={19}
                  color={step.done ? colors.success : colors.secondaryText}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.value, !step.done && { color: colors.secondaryText }]}>{step.title}</Text>
                <Text style={styles.muted}>{step.detail}</Text>
              </View>
            </View>
          ))}
        </View>

        {booking.history?.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Booking history</Text>
            {booking.history.map(item => (
              <View key={item.id} style={styles.historyRow}>
                <Text style={styles.value}>{item.new_status}</Text>
                <Text style={styles.muted}>{item.remarks || 'Status updated'}</Text>
                <Text style={styles.muted}>{new Date(item.created_at).toLocaleString()}</Text>
              </View>
            ))}
          </View>
        )}

        {status === 'COMPLETED' && (
          <PrimaryButton title="Rate your service" onPress={() => router.push({ pathname: '/review', params: { id: booking.id } })} />
        )}

        {['PENDING', 'CONFIRMED'].includes(status) && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.push({ pathname: '/cancel-booking', params: { id: booking.id } })}
          >
            <Text style={styles.cancelText}>Cancel booking</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  center: { justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20, paddingBottom: 35 },
  eyebrow: { color: colors.primaryDark, fontSize: 9, fontWeight: '800', marginBottom: 8 },
  status: { alignSelf: 'flex-start', backgroundColor: colors.primaryLight, color: colors.primaryDark, fontWeight: '800', fontSize: 10, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 8, marginTop: 12 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 15, padding: 15, marginTop: 16 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: colors.text, marginBottom: 13 },
  value: { fontSize: 12, color: colors.text, fontWeight: '700' },
  muted: { fontSize: 11, color: colors.secondaryText, marginTop: 4, lineHeight: 17 },
  amount: { fontSize: 20, fontWeight: '900', color: colors.text, marginTop: 5 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 12 },
  timelineRow: { flexDirection: 'row', gap: 11, marginBottom: 17 },
  timelineIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  historyRow: { borderBottomWidth: 1, borderColor: colors.border, paddingVertical: 10 },
  cancelButton: { alignItems: 'center', padding: 16 },
  cancelText: { color: colors.danger, fontWeight: '800', fontSize: 12 },
});

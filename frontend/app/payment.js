
import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../src/api/client';
import { useTheme } from '../src/context/ThemeContext';
import { useBooking } from '../src/context/BookingContext';
import { Header, PrimaryButton, useUiStyles } from '../src/components/AppUI';

export default function PaymentScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const { draft, updateDraft } = useBooking();
  const [method, setMethod] = useState('card');
  const [submitting, setSubmitting] = useState(false);

  const subtotal = Number(draft.service?.price || 0);
  const total = subtotal;

  const pay = async () => {
    if (!draft.service || !draft.bookingDate || !draft.timeSlot || !draft.address) {
      Alert.alert('Booking details missing', 'Please complete your booking details first.');
      router.replace('/services');
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post('/bookings', {
        service_id: draft.service.id,
        booking_date: draft.bookingDate,
        time_slot: draft.timeSlot,
        address: draft.address,
        description: draft.description || null,
      });

      updateDraft({ booking: response.data });
      router.replace({ pathname: '/payment-result', params: { result: 'success' } });
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        'We could not create your booking. Please try again.';
      Alert.alert('Booking failed', String(message));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={uiStyles.screen}>
      <Header title="Checkout" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.step}>STEP 3 OF 3</Text>
        <Text style={uiStyles.title}>Payment</Text>
        <Text style={uiStyles.subtitle}>Choose how you'd like to continue.</Text>

        <View style={styles.card}>
          <Text style={styles.heading}>Payment method</Text>

          <TouchableOpacity style={styles.method} onPress={() => setMethod('card')}>
            <View style={styles.methodIcon}>
              <MaterialCommunityIcons name="credit-card-outline" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.methodTitle}>Demo card payment</Text>
              <Text style={styles.muted}>No card details required</Text>
            </View>
            <MaterialCommunityIcons
              name={method === 'card' ? 'check-circle' : 'circle-outline'}
              size={21}
              color={colors.primary}
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.method} onPress={() => setMethod('cash')}>
            <View style={styles.methodIcon}>
              <MaterialCommunityIcons name="cash" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.methodTitle}>Pay after service</Text>
              <Text style={styles.muted}>Payment handled outside this demo</Text>
            </View>
            <MaterialCommunityIcons
              name={method === 'cash' ? 'check-circle' : 'circle-outline'}
              size={21}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <View style={styles.totalRow}>
            <Text style={styles.heading}>Order total</Text>
            <Text style={styles.total}>${total.toFixed(2)}</Text>
          </View>
          <Text style={styles.muted}>{draft.service?.name || 'Selected service'}</Text>
          <Text style={styles.muted}>{draft.bookingDate} · {draft.timeSlot}</Text>
        </View>

        <View style={styles.notice}>
          <MaterialCommunityIcons name="lock-outline" size={19} color={colors.primaryDark} />
          <Text style={styles.noticeText}>
            Servio assessment demo: no payment will be collected. Confirming creates your booking.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title={submitting ? 'Creating booking...' : `Confirm booking · $${total.toFixed(2)}`}
          onPress={pay}
          loading={submitting}
          disabled={submitting}
        />
      </View>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  content: { padding: 20, paddingBottom: 30 },
  step: { fontSize: 10, fontWeight: '800', color: colors.primaryDark, marginBottom: 9 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 15, marginTop: 18 },
  heading: { fontSize: 14, fontWeight: '800', color: colors.text },
  method: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderColor: colors.border },
  methodIcon: { width: 39, height: 39, borderRadius: 12, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  methodTitle: { fontSize: 12, fontWeight: '700', color: colors.text },
  muted: { fontSize: 11, color: colors.secondaryText, marginTop: 4 },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 9 },
  total: { fontSize: 23, fontWeight: '900', color: colors.text },
  notice: { flexDirection: 'row', gap: 10, padding: 13, borderRadius: 12, backgroundColor: colors.primaryLight, marginTop: 16 },
  noticeText: { flex: 1, fontSize: 11, lineHeight: 17, color: colors.primaryDark },
  footer: { padding: 16, borderTopWidth: 1, borderColor: colors.border },
});

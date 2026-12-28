
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { useBooking } from '../src/context/BookingContext';
import { Header, PrimaryButton, useUiStyles } from '../src/components/AppUI';

export default function BookingSummaryScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const { draft } = useBooking();

  const service = draft.service;
  const subtotal = Number(service?.price || 0);
  const total = subtotal;

  const dateLabel = draft.bookingDate
    ? new Date(`${draft.bookingDate}T00:00:00`).toLocaleDateString('en-US', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

  const timeLabel = draft.timeSlot
    ? draft.timeSlot.replace('-', ' – ')
    : '';

  if (!service) {
    return (
      <View style={uiStyles.screen}>
        <Header title="Checkout" />
        <View style={uiStyles.content}>
          <Text style={uiStyles.title}>No service selected</Text>
          <PrimaryButton title="Explore services" onPress={() => router.replace('/services')} />
        </View>
      </View>
    );
  }

  return (
    <View style={uiStyles.screen}>
      <Header title="Checkout" />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.step}>STEP 2 OF 3</Text>
        <Text style={uiStyles.title}>Booking summary</Text>
        <Text style={uiStyles.subtitle}>Review your details before continuing.</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your appointment</Text>

          <View style={styles.row}>
            <View style={styles.icon}>
              <MaterialCommunityIcons name="home-outline" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.value}>{service.name}</Text>
              <Text style={styles.muted}>{service.duration_minutes} minutes</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.icon}>
              <MaterialCommunityIcons name="calendar-outline" size={21} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.value}>{dateLabel}</Text>
              <Text style={styles.muted}>{timeLabel}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.icon}>
              <MaterialCommunityIcons name="map-marker-outline" size={21} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.value}>Service address</Text>
              <Text style={styles.muted}>{draft.address}</Text>
            </View>
          </View>

          {draft.description ? (
            <View style={styles.note}>
              <Text style={styles.muted}>Instructions: {draft.description}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Price breakdown</Text>
          <View style={styles.priceRow}>
            <Text style={styles.muted}>Service subtotal</Text>
            <Text style={styles.value}>${subtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.totalLabel}>Booking total</Text>
            <Text style={styles.total}>${total.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.notice}>
          <MaterialCommunityIcons name="shield-check-outline" size={19} color={colors.primaryDark} />
          <Text style={styles.noticeText}>
            Your booking will be submitted to Servio when you confirm the next step.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title="Continue to payment"
          onPress={() => router.push('/payment')}
        />
      </View>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  content: { padding: 20, paddingBottom: 30 },
  step: { color: colors.primaryDark, fontWeight: '800', fontSize: 10, marginBottom: 9 },
  card: { backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 15, marginTop: 17 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: colors.text, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 14 },
  icon: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  value: { fontSize: 12, fontWeight: '700', color: colors.text },
  muted: { fontSize: 11, color: colors.secondaryText, lineHeight: 17 },
  note: { borderTopWidth: 1, borderColor: colors.border, paddingTop: 10 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  separator: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
  totalLabel: { fontSize: 14, fontWeight: '800', color: colors.text },
  total: { fontSize: 21, fontWeight: '900', color: colors.text },
  notice: { flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: colors.primaryLight, padding: 13, borderRadius: 12, marginTop: 15 },
  noticeText: { flex: 1, fontSize: 11, color: colors.primaryDark, lineHeight: 17 },
  footer: { padding: 16, borderTopWidth: 1, borderColor: colors.border },
});

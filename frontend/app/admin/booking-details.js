
import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useTheme } from '../../src/context/ThemeContext';
import { Header, PrimaryButton, EmptyState, useUiStyles } from '../../src/components/AppUI';

const statuses = ['CONFIRMED', 'REJECTED', 'COMPLETED'];

export default function AdminBookingDetailsScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const { id } = useLocalSearchParams();
  const [booking, setBooking] = useState(null);
  const [status, setStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await api.get(`/admin/bookings/${id}`);
      setBooking(response.data);
      setStatus(response.data.status);
    } catch (error) {
      Alert.alert('Unable to load booking', error.response?.data?.detail || error.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const saveStatus = async () => {
    if (!statuses.includes(status)) {
      Alert.alert('Choose a status', 'Select Confirmed, Rejected or Completed.');
      return;
    }

    setSaving(true);
    try {
      const response = await api.patch(`/admin/bookings/${id}`, {
        status,
        remarks: remarks.trim() || null,
      });
      setBooking(response.data);
      Alert.alert('Booking updated', `Booking status changed to ${status}.`, [
        { text: 'OK', onPress: () => router.replace('/admin/bookings') },
      ]);
    } catch (error) {
      const detail = error.response?.data?.detail;
      Alert.alert('Update failed', typeof detail === 'string' ? detail : JSON.stringify(detail || error.message));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <View style={[uiStyles.screen, styles.center]}><ActivityIndicator color={colors.primary} /></View>;
  }

  if (!booking) {
    return (
      <View style={uiStyles.screen}>
        <Header title="Booking details" />
        <View style={uiStyles.content}>
          <EmptyState title="Booking not found" description="This booking could not be loaded." />
        </View>
      </View>
    );
  }

  return (
    <View style={uiStyles.screen}>
      <Header title="Booking details" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>BOOKING MANAGEMENT</Text>
        <Text style={uiStyles.title}>Booking details</Text>
        <Text style={styles.bookingId}>#{String(booking.id).slice(0, 8).toUpperCase()}</Text>

        <View style={styles.card}>
          <Text style={styles.heading}>Customer information</Text>
          <Text style={styles.name}>{booking.user?.full_name}</Text>
          <Text style={styles.meta}>{booking.user?.email}</Text>
          <Text style={styles.meta}>{booking.user?.phone}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Service information</Text>
          <Text style={styles.name}>{booking.service?.name}</Text>
          <Text style={styles.meta}>Category: {booking.service?.category}</Text>
          <Text style={styles.meta}>Price: ${Number(booking.total_amount).toFixed(2)}</Text>
          <Text style={styles.meta}>Date: {booking.booking_date}</Text>
          <Text style={styles.meta}>Time: {booking.time_slot}</Text>
          <Text style={styles.meta}>Address: {booking.address}</Text>
          {booking.description ? <Text style={styles.meta}>Instructions: {booking.description}</Text> : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Update booking status</Text>
          <Text style={styles.meta}>Current status: {booking.status}</Text>

          {statuses.map(item => (
            <TouchableOpacity
              key={item}
              style={[styles.statusOption, status === item && styles.statusSelected]}
              onPress={() => setStatus(item)}
            >
              <View style={[styles.radio, status === item && styles.radioSelected]} />
              <Text style={[styles.statusText, status === item && styles.statusTextSelected]}>
                {item.charAt(0) + item.slice(1).toLowerCase()}
              </Text>
            </TouchableOpacity>
          ))}

          <Text style={styles.label}>Remarks (optional)</Text>
          <TextInput
            value={remarks}
            onChangeText={setRemarks}
            placeholder="Add a note about this status update"
            placeholderTextColor={colors.secondaryText}
            style={styles.input}
            multiline
          />

          <View style={{ marginTop: 16 }}>
            <PrimaryButton
              title={saving ? 'Updating...' : 'Save status'}
              onPress={saveStatus}
              loading={saving}
              disabled={saving}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  center: { justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20, paddingBottom: 35 },
  eyebrow: { color: colors.primaryDark, fontSize: 9, fontWeight: '800', marginBottom: 8 },
  bookingId: { color: colors.primaryDark, fontSize: 11, fontWeight: '800', marginTop: 8 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 15, padding: 15, marginTop: 15 },
  heading: { color: colors.text, fontSize: 13, fontWeight: '800', marginBottom: 12 },
  name: { color: colors.text, fontSize: 13, fontWeight: '800' },
  meta: { color: colors.secondaryText, fontSize: 11, marginTop: 6, lineHeight: 17 },
  statusOption: { flexDirection: 'row', alignItems: 'center', padding: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 10, marginTop: 8, gap: 10 },
  statusSelected: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  radio: { width: 17, height: 17, borderWidth: 1.5, borderColor: colors.secondaryText, borderRadius: 9 },
  radioSelected: { borderWidth: 5, borderColor: colors.primary },
  statusText: { fontSize: 11, color: colors.text },
  statusTextSelected: { color: colors.primaryDark, fontWeight: '800' },
  label: { color: colors.text, fontSize: 12, fontWeight: '800', marginTop: 17, marginBottom: 8 },
  input: { minHeight: 75, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, borderRadius: 11, padding: 12, textAlignVertical: 'top', color: colors.text, fontSize: 12 },
});

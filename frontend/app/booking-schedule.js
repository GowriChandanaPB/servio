
import { useEffect, useMemo, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { useLocations } from '../src/context/LocationContext';
import { useBooking } from '../src/context/BookingContext';
import { Header, PrimaryButton, useUiStyles } from '../src/components/AppUI';

const timeSlots = [
  { label: '10:00 AM', value: '10:00-12:00' },
  { label: '12:00 PM', value: '12:00-14:00' },
  { label: '2:00 PM', value: '14:00-16:00' },
  { label: '4:00 PM', value: '16:00-18:00' },
];

export default function BookingScheduleScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const { draft, updateDraft } = useBooking();
  const { selectedLocation } = useLocations();
  const [selectedDate, setSelectedDate] = useState(draft.bookingDate);
  const [selectedSlot, setSelectedSlot] = useState(draft.timeSlot);
  const [address, setAddress] = useState(draft.address);
  const [description, setDescription] = useState(draft.description);

  useEffect(() => {
    if (!draft.address && !address.trim() && selectedLocation?.address) {
      setAddress(selectedLocation.address);
    }
  }, [address, draft.address, selectedLocation]);

  const days = useMemo(() => {
    const result = [];
    for (let i = 1; i <= 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      result.push(date);
    }
    return result;
  }, []);

  const dateValue = date => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const continueToSummary = () => {
    if (!draft.service) {
      Alert.alert('Select a service', 'Please select a service before booking.');
      router.replace('/services');
      return;
    }
    if (!selectedDate || !selectedSlot || address.trim().length < 5) {
      Alert.alert('Missing details', 'Please select a date, time slot and enter a complete address.');
      return;
    }

    updateDraft({
      bookingDate: selectedDate,
      timeSlot: selectedSlot,
      address: address.trim(),
      description: description.trim(),
    });
    router.push('/booking-summary');
  };

  return (
    <View style={uiStyles.screen}>
      <Header title="Checkout" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.step}>STEP 1 OF 3</Text>
        <Text style={uiStyles.title}>Schedule your visit</Text>
        <Text style={uiStyles.subtitle}>
          {draft.service?.name || 'Choose your service'} appointment
        </Text>

        <Text style={styles.month}>
          {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {days.map(date => {
            const value = dateValue(date);
            const active = selectedDate === value;
            return (
              <TouchableOpacity
                key={value}
                onPress={() => setSelectedDate(value)}
                style={[styles.day, active && styles.dayActive]}
              >
                <Text style={[styles.dayName, active && styles.white]}>{date.toLocaleDateString('en-US', { weekday: 'short' })}</Text>
                <Text style={[styles.dayNumber, active && styles.white]}>{date.getDate()}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <Text style={styles.heading}>Available time slots</Text>
        <View style={styles.slots}>
          {timeSlots.map(slot => (
            <TouchableOpacity
              key={slot.value}
              onPress={() => setSelectedSlot(slot.value)}
              style={[styles.slot, selectedSlot === slot.value && styles.slotActive]}
            >
              <Text style={[styles.slotText, selectedSlot === slot.value && styles.white]}>{slot.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.addressCard}>
          <Text style={styles.heading}>Service address</Text>
          <View style={styles.addressRow}>
            <MaterialCommunityIcons name="map-marker-outline" size={21} color={colors.primary} />
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Enter your complete service address"
              placeholderTextColor={colors.secondaryText}
              multiline
              style={styles.addressInput}
            />
          </View>
        </View>

        <Text style={styles.heading}>Instructions (optional)</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Gate code, parking or areas to focus on"
          placeholderTextColor={colors.secondaryText}
          style={styles.instructions}
          multiline
        />
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton title="Review booking" onPress={continueToSummary} />
      </View>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  content: { padding: 20, paddingBottom: 30 },
  step: { color: colors.primaryDark, fontWeight: '800', fontSize: 10, marginBottom: 9 },
  month: { fontSize: 14, fontWeight: '800', color: colors.text, marginTop: 23, marginBottom: 12 },
  day: { width: 48, height: 65, borderRadius: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', marginRight: 7 },
  dayActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  dayName: { fontSize: 10, color: colors.secondaryText },
  dayNumber: { fontSize: 17, fontWeight: '800', color: colors.text, marginTop: 5 },
  white: { color: '#FFFFFF' },
  heading: { fontSize: 13, fontWeight: '800', color: colors.text, marginTop: 22, marginBottom: 11 },
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: 10, paddingVertical: 11, paddingHorizontal: 12 },
  slotActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  slotText: { fontSize: 11, color: colors.text },
  addressCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 13, marginTop: 20 },
  addressRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  addressInput: { flex: 1, color: colors.text, fontSize: 12, minHeight: 48 },
  instructions: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, minHeight: 75, padding: 13, textAlignVertical: 'top', fontSize: 12, color: colors.text },
  footer: { padding: 16, borderTopWidth: 1, borderColor: colors.border },
});

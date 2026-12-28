
import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../src/api/client';
import { useTheme } from '../src/context/ThemeContext';
import { Header, EmptyState, ErrorState, useUiStyles } from '../src/components/AppUI';
import BottomNavigation from '../src/components/BottomNavigation';

const tabs = ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'];

function getTab(status) {
  const value = String(status || '').toUpperCase();
  if (value === 'COMPLETED') return 'Completed';
  if (value === 'CANCELLED' || value === 'REJECTED') return 'Cancelled';
  if (value === 'CONFIRMED') return 'Ongoing';
  return 'Upcoming';
}

function statusColor(status, colors) {
  const value = String(status || '').toUpperCase();
  if (value === 'COMPLETED') return colors.success;
  if (value === 'CANCELLED' || value === 'REJECTED') return colors.danger;
  return colors.primaryDark;
}

export default function BookingsScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const [activeTab, setActiveTab] = useState('Upcoming');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');

  const load = useCallback(async () => {
    setLoadError('');
    try {
      const response = await api.get('/bookings/my', {
        params: { page: 1, page_size: 100 },
      });
      setBookings(response.data?.items || []);
    } catch (error) {
      console.log('Bookings loading:', error.message);
      setBookings([]);
      setLoadError(
        error.response?.data?.detail ||
          'Bookings could not be loaded. Check your connection and try again.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = bookings.filter(item => getTab(item.status) === activeTab);

  return (
    <View style={uiStyles.screen}>
      <Header title="Your appointments" back={false} />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
      >
        <Text style={styles.eyebrow}>YOUR APPOINTMENTS</Text>
        <Text style={uiStyles.title}>My bookings</Text>
        <Text style={uiStyles.subtitle}>Keep track of all your home services.</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs}>
          {tabs.map(tab => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 45 }} />
        ) : loadError ? (
          <ErrorState
            title="Bookings unavailable"
            description={loadError}
            onRetry={load}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="calendar-blank-outline"
            title={`No ${activeTab.toLowerCase()} bookings`}
            description="Your bookings will appear here when you schedule a service."
          />
        ) : filtered.map(item => (
          <TouchableOpacity
            key={item.id}
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => router.push({ pathname: '/booking-details', params: { id: item.id } })}
          >
            <View style={styles.cardTop}>
              <Text style={[styles.status, { color: statusColor(item.status, colors) }]}>
                {item.status}
              </Text>
              <Text style={styles.amount}>${Number(item.total_amount).toFixed(2)}</Text>
            </View>
            <Text style={styles.service}>{item.service?.name || 'Service booking'}</Text>
            <Text style={styles.bookingReference}>Booking #{String(item.id).slice(0, 8).toUpperCase()}</Text>
            <Text style={styles.meta}>
              {item.booking_date} · {item.time_slot}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>{item.address}</Text>
            <View style={styles.viewRow}>
              <Text style={styles.viewText}>
                {activeTab === 'Ongoing' ? 'Track booking' : 'View booking'}
              </Text>
              <MaterialCommunityIcons name="chevron-right" size={18} color={colors.primaryDark} />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <BottomNavigation activeTab="bookings" />
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  content: { padding: 20, paddingBottom: 25 },
  eyebrow: { color: colors.primaryDark, fontSize: 9, fontWeight: '800', marginBottom: 8 },
  tabs: { marginTop: 20, marginBottom: 15 },
  tab: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingVertical: 9, paddingHorizontal: 13, marginRight: 6, backgroundColor: colors.surface },
  activeTab: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { fontSize: 10, color: colors.text },
  activeTabText: { color: '#FFFFFF', fontWeight: '800' },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 15, padding: 14, marginBottom: 12 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  status: { fontSize: 10, fontWeight: '900' },
  amount: { fontSize: 13, fontWeight: '900', color: colors.text },
  service: { fontSize: 14, fontWeight: '800', color: colors.text, marginTop: 11 },
  bookingReference: { fontSize: 9, color: colors.secondaryText, marginTop: 4 },
  meta: { fontSize: 10, color: colors.secondaryText, marginTop: 6 },
  viewRow: { borderTopWidth: 1, borderColor: colors.border, marginTop: 12, paddingTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  viewText: { color: colors.primaryDark, fontWeight: '700', fontSize: 11 },
});

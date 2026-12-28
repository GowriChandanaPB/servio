
import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import api from '../../src/api/client';
import { useTheme } from '../../src/context/ThemeContext';
import { Header, EmptyState, useUiStyles } from '../../src/components/AppUI';

const tabs = ['All', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

export default function AdminBookingsScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const [bookings, setBookings] = useState([]);
  const [active, setActive] = useState('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await api.get('/admin/bookings', {
        params: { page: 1, page_size: 100 },
      });
      setBookings(response.data?.items || []);
    } catch (error) {
      console.log('Admin bookings:', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = active === 'All'
    ? bookings
    : bookings.filter(item => item.status === active);

  return (
    <View style={uiStyles.screen}>
      <Header title="Manage bookings" />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
      >
        <Text style={styles.eyebrow}>CUSTOMER APPOINTMENTS</Text>
        <Text style={uiStyles.title}>Bookings</Text>
        <Text style={uiStyles.subtitle}>{bookings.length} booking records</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs}>
          {tabs.map(tab => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActive(tab)}
              style={[styles.tab, active === tab && styles.activeTab]}
            >
              <Text style={[styles.tabText, active === tab && styles.activeTabText]}>
                {tab === 'All' ? 'All' : tab.charAt(0) + tab.slice(1).toLowerCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
        ) : filtered.length === 0 ? (
          <EmptyState icon="calendar-blank-outline" title="No bookings found" description="New customer bookings will appear here." />
        ) : filtered.map(item => (
          <TouchableOpacity
            key={item.id}
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => router.push({ pathname: '/admin/booking-details', params: { id: item.id } })}
          >
            <View style={styles.row}>
              <Text style={styles.status}>{item.status}</Text>
              <Text style={styles.amount}>${Number(item.total_amount).toFixed(2)}</Text>
            </View>
            <Text style={styles.service}>{item.service?.name || 'Service'}</Text>
            <Text style={styles.customer}>{item.user?.full_name || 'Customer'}</Text>
            <Text style={styles.meta}>{item.booking_date} · {item.time_slot}</Text>
            <Text style={styles.meta} numberOfLines={1}>{item.address}</Text>
            <View style={styles.bottomRow}>
              <Text style={styles.view}>View and manage</Text>
              <Text style={styles.arrow}>›</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  content: { padding: 20, paddingBottom: 35 },
  eyebrow: { fontSize: 9, fontWeight: '800', color: colors.primaryDark, marginBottom: 8 },
  tabs: { marginTop: 18, marginBottom: 15 },
  tab: { paddingHorizontal: 13, paddingVertical: 9, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10, marginRight: 6 },
  activeTab: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { color: colors.text, fontSize: 10 },
  activeTabText: { color: '#FFFFFF', fontWeight: '800' },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 15, padding: 14, marginBottom: 11 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  status: { color: colors.primaryDark, fontSize: 10, fontWeight: '900' },
  amount: { color: colors.text, fontSize: 13, fontWeight: '900' },
  service: { color: colors.text, fontSize: 14, fontWeight: '800', marginTop: 11 },
  customer: { color: colors.primaryDark, fontSize: 11, fontWeight: '700', marginTop: 5 },
  meta: { color: colors.secondaryText, fontSize: 10, marginTop: 5 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderColor: colors.border, paddingTop: 10, marginTop: 12 },
  view: { color: colors.primaryDark, fontSize: 11, fontWeight: '800' },
  arrow: { color: colors.primaryDark, fontSize: 19, lineHeight: 19 },
});

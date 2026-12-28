
import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useTheme } from '../../src/context/ThemeContext';
import { useAuth } from '../../src/context/AuthContext';
import { Header, useUiStyles } from '../../src/components/AppUI';

function StatCard({ title, value, icon, color, styles }) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: color + '18' }]}>
        <MaterialCommunityIcons name={icon} size={22} color={color} />
      </View>
      <Text style={styles.statValue}>{value ?? 0}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );
}

function MenuItem({ title, subtitle, icon, onPress, styles, colors }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuIcon}>
        <MaterialCommunityIcons name={icon} size={22} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={20} color={colors.secondaryText} />
    </TouchableOpacity>
  );
}

export default function AdminDashboard() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await api.get('/admin/dashboard');
      setData(response.data);
    } catch (error) {
      console.log('Admin dashboard:', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <View style={uiStyles.screen}>
      <Header title="Admin workspace" back={false} />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); load(); }}
          />
        }
      >
        <Text style={styles.eyebrow}>SERVIO MANAGEMENT</Text>
        <Text style={uiStyles.title}>Dashboard</Text>
        <Text style={uiStyles.subtitle}>
          Welcome back, {user?.full_name?.split(' ')[0] || 'Admin'}.
        </Text>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 35 }} />
        ) : (
          <>
            <View style={styles.statsGrid}>
              <StatCard title="Total bookings" value={data?.total_bookings} icon="calendar-check-outline" color={colors.primary} styles={styles} />
              <StatCard title="Pending" value={data?.pending_bookings} icon="clock-outline" color={colors.warning} styles={styles} />
              <StatCard title="Customers" value={data?.total_customers} icon="account-group-outline" color="#3986C9" styles={styles} />
              <StatCard title="Services" value={data?.total_services} icon="tools" color={colors.success} styles={styles} />
            </View>

            <View style={styles.revenueCard}>
              <Text style={styles.revenueLabel}>TOTAL REVENUE</Text>
              <Text style={styles.revenueValue}>
                ${Number(data?.total_revenue || 0).toFixed(2)}
              </Text>
              <Text style={styles.revenueHint}>Based on completed bookings</Text>
            </View>

            <View style={styles.statusCard}>
              <Text style={styles.sectionTitle}>Booking overview</Text>
              {[
                ['Confirmed', data?.confirmed_bookings, colors.success],
                ['Completed', data?.completed_bookings, colors.primary],
                ['Rejected', data?.rejected_bookings, colors.danger],
                ['Cancelled', data?.cancelled_bookings, colors.secondaryText],
              ].map(([label, value, color]) => (
                <View key={label} style={styles.statusRow}>
                  <View style={[styles.dot, { backgroundColor: color }]} />
                  <Text style={styles.statusLabel}>{label}</Text>
                  <Text style={styles.statusValue}>{value ?? 0}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        <Text style={styles.sectionTitle}>Manage your business</Text>
        <MenuItem
          title="Manage services"
          subtitle="Add, edit and manage your service catalogue"
          icon="tools"
          onPress={() => router.push('/admin/services')}
          styles={styles}
          colors={colors}
        />
        <MenuItem
          title="Manage bookings"
          subtitle="Review requests and update booking statuses"
          icon="calendar-month-outline"
          onPress={() => router.push('/admin/bookings')}
          styles={styles}
          colors={colors}
        />
        <MenuItem
          title="Admin profile"
          subtitle="View your account details"
          icon="account-outline"
          onPress={() => router.push('/admin/profile')}
          styles={styles}
          colors={colors}
        />
      </ScrollView>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  content: { padding: 20, paddingBottom: 35 },
  eyebrow: { color: colors.primaryDark, fontSize: 9, fontWeight: '800', marginBottom: 8 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 22 },
  statCard: { width: '48%', backgroundColor: colors.surface, borderRadius: 15, borderWidth: 1, borderColor: colors.border, padding: 13 },
  statIcon: { width: 39, height: 39, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  statValue: { color: colors.text, fontSize: 24, fontWeight: '900', marginTop: 10 },
  statTitle: { color: colors.secondaryText, fontSize: 11, marginTop: 3 },
  revenueCard: { backgroundColor: colors.primary, borderRadius: 16, padding: 18, marginTop: 14 },
  revenueLabel: { color: '#D9CCFF', fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  revenueValue: { color: '#FFFFFF', fontSize: 27, fontWeight: '900', marginTop: 6 },
  revenueHint: { color: '#E7DEFF', fontSize: 10, marginTop: 4 },
  statusCard: { backgroundColor: colors.surface, borderRadius: 15, borderWidth: 1, borderColor: colors.border, padding: 15, marginTop: 14, marginBottom: 24 },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: colors.text, marginTop: 17, marginBottom: 12 },
  statusRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9 },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
  statusLabel: { flex: 1, color: colors.secondaryText, fontSize: 12 },
  statusValue: { color: colors.text, fontWeight: '800', fontSize: 12 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 13, marginBottom: 10 },
  menuIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  menuTitle: { fontSize: 12, color: colors.text, fontWeight: '800' },
  menuSubtitle: { fontSize: 10, color: colors.secondaryText, marginTop: 4 },
});

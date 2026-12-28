
import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../../src/api/client';
import { useTheme } from '../../src/context/ThemeContext';
import { Header, EmptyState, useUiStyles } from '../../src/components/AppUI';

export default function AdminServicesScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await api.get('/services', {
        params: { page: 1, page_size: 100 },
      });
      setServices(response.data?.items || []);
    } catch (error) {
      Alert.alert('Unable to load services', error.response?.data?.detail || error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const removeService = (service) => {
    Alert.alert(
      'Delete service?',
      `Are you sure you want to delete ${service.name}?`,
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/services/${service.id}`);
              setServices(previous => previous.filter(item => item.id !== service.id));
              Alert.alert('Deleted', 'Service deleted successfully.');
            } catch (error) {
              Alert.alert('Delete failed', error.response?.data?.detail || error.message);
            }
          },
        },
      ],
    );
  };

  return (
    <View style={uiStyles.screen}>
      <Header title="Manage services" onBackPress={() => router.replace('/admin')} />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />
        }
      >
        <Text style={styles.eyebrow}>SERVICE CATALOGUE</Text>
        <Text style={uiStyles.title}>Your services</Text>
        <Text style={uiStyles.subtitle}>Create and manage what customers can book.</Text>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/admin/service-form')}
        >
          <MaterialCommunityIcons name="plus" size={19} color="#FFFFFF" />
          <Text style={styles.addText}>Add new service</Text>
        </TouchableOpacity>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 35 }} />
        ) : services.length === 0 ? (
          <EmptyState
            icon="tools"
            title="No services created yet"
            description="Add your first service. It will become available in the customer app."
          />
        ) : services.map(service => (
          <View key={service.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.serviceIcon}>
                <MaterialCommunityIcons name="home-outline" size={23} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{service.name}</Text>
                <Text style={styles.meta}>{service.category} · {service.duration_minutes} min</Text>
              </View>
              <View style={[styles.status, service.is_available ? styles.available : styles.unavailable]}>
                <Text style={[styles.statusText, { color: service.is_available ? colors.success : colors.danger }]}>
                  {service.is_available ? 'Available' : 'Hidden'}
                </Text>
              </View>
            </View>
            <Text style={styles.price}>${Number(service.price).toFixed(2)}</Text>
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => router.push({ pathname: '/admin/service-form', params: { id: service.id } })}
              >
                <MaterialCommunityIcons name="pencil-outline" size={16} color={colors.primaryDark} />
                <Text style={styles.editText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteButton} onPress={() => removeService(service)}>
                <MaterialCommunityIcons name="trash-can-outline" size={16} color={colors.danger} />
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  content: { padding: 20, paddingBottom: 35 },
  eyebrow: { color: colors.primaryDark, fontSize: 9, fontWeight: '800', marginBottom: 8 },
  addButton: { backgroundColor: colors.primary, height: 48, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 20, marginBottom: 16 },
  addText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
  card: { backgroundColor: colors.surface, borderRadius: 15, borderWidth: 1, borderColor: colors.border, padding: 13, marginBottom: 12 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  serviceIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 13, fontWeight: '800', color: colors.text },
  meta: { fontSize: 10, color: colors.secondaryText, marginTop: 4 },
  status: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5 },
  available: { backgroundColor: colors.muted },
  unavailable: { backgroundColor: colors.muted },
  statusText: { fontSize: 9, fontWeight: '800' },
  price: { color: colors.primaryDark, fontWeight: '900', fontSize: 15, marginTop: 12 },
  actions: { flexDirection: 'row', borderTopWidth: 1, borderColor: colors.border, marginTop: 12, paddingTop: 10, gap: 20 },
  editButton: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  editText: { color: colors.primaryDark, fontWeight: '700', fontSize: 11 },
  deleteButton: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  deleteText: { color: colors.danger, fontWeight: '700', fontSize: 11 },
});

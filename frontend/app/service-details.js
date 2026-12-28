import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../src/api/client';
import { useTheme } from '../src/context/ThemeContext';
import { useBooking } from '../src/context/BookingContext';
import { Header, PrimaryButton, useUiStyles } from '../src/components/AppUI';

export default function ServiceDetailsScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const { id } = useLocalSearchParams();
  const serviceId = Array.isArray(id) ? id[0] : id;
  const { resetDraft, updateDraft } = useBooking();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadService = useCallback(async () => {
    if (!serviceId) {
      setError('This service link is missing its service ID.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/services/${encodeURIComponent(serviceId)}`);
      setService(response.data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
          'We could not load this service. Check your connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [serviceId]);

  useEffect(() => {
    loadService();
  }, [loadService]);

  const startBooking = () => {
    if (!service?.is_available) return;
    resetDraft();
    updateDraft({ service });
    router.push('/booking-schedule');
  };

  return (
    <SafeAreaView style={uiStyles.screen} edges={['bottom']}>
      <Header title="Service details" />
      {loading ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : error ? (
        <View style={styles.messageState}>
          <MaterialCommunityIcons name="wifi-alert" size={34} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={loadService} accessibilityRole="button">
            <Text style={styles.retry}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : service ? (
        <>
          <ScrollView contentContainerStyle={styles.content}>
            {service.image_url ? (
              <Image source={{ uri: service.image_url }} style={styles.image} />
            ) : (
              <View style={[styles.image, styles.imageFallback]}>
                <MaterialCommunityIcons name="home-outline" size={48} color={colors.primary} />
              </View>
            )}
            <Text style={styles.category}>{service.category}</Text>
            <Text style={styles.name}>{service.name}</Text>
            <View style={styles.facts}>
              <View style={styles.fact}>
                <MaterialCommunityIcons name="clock-outline" size={17} color={colors.primary} />
                <Text style={styles.factText}>{service.duration_minutes} min</Text>
              </View>
              <View style={styles.fact}>
                <MaterialCommunityIcons name="tag-outline" size={17} color={colors.primary} />
                <Text style={styles.factText}>From ${Number(service.price).toFixed(2)}</Text>
              </View>
            </View>
            <Text style={styles.sectionTitle}>About this service</Text>
            <Text style={styles.description}>{service.description}</Text>
            {!service.is_available ? (
              <View style={styles.unavailable}>
                <MaterialCommunityIcons name="information-outline" size={18} color={colors.warning} />
                <Text style={styles.unavailableText}>This service is currently unavailable.</Text>
              </View>
            ) : null}
          </ScrollView>
          <View style={styles.footer}>
            <PrimaryButton
              title={service.is_available ? 'Schedule this service' : 'Currently unavailable'}
              onPress={startBooking}
              disabled={!service.is_available}
            />
          </View>
        </>
      ) : null}
    </SafeAreaView>
  );
}

const createStyles = colors => StyleSheet.create({
  loader: { flex: 1 },
  content: { padding: 20, paddingBottom: 28 },
  image: { width: '100%', height: 230, borderRadius: 16, backgroundColor: colors.muted },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  category: { color: colors.primaryDark, fontSize: 11, fontWeight: '800', marginTop: 21, textTransform: 'uppercase' },
  name: { color: colors.text, fontSize: 25, fontWeight: '900', marginTop: 6 },
  facts: { flexDirection: 'row', gap: 18, marginTop: 15 },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  factText: { color: colors.secondaryText, fontSize: 12, fontWeight: '600' },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: '800', marginTop: 25, marginBottom: 8 },
  description: { color: colors.secondaryText, fontSize: 13, lineHeight: 21 },
  unavailable: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: colors.muted, padding: 12, borderRadius: 10, marginTop: 20 },
  unavailableText: { color: colors.text, fontSize: 12, flex: 1 },
  messageState: { flex: 1, padding: 28, alignItems: 'center', justifyContent: 'center', gap: 12 },
  errorText: { color: colors.text, textAlign: 'center', fontSize: 13, lineHeight: 20 },
  retry: { color: colors.primaryDark, fontWeight: '800', padding: 8 },
  footer: { padding: 16, borderTopWidth: 1, borderColor: colors.border, backgroundColor: colors.background },
});
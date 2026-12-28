
import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image, TextInput,
  StyleSheet, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../src/api/client';
import { useTheme } from '../src/context/ThemeContext';
import { Header, EmptyState, ErrorState, useUiStyles } from '../src/components/AppUI';

const categories = ['All cleaning', 'Home', 'Kitchen', 'Move-out'];

export default function ServicesScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const params = useLocalSearchParams();
  const getParam = value => Array.isArray(value) ? value[0] : value;
  const [services, setServices] = useState([]);
  const [category, setCategory] = useState(getParam(params.category) || 'All cleaning');
  const [query, setQuery] = useState(getParam(params.query) || '');
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setLoadError('');
    try {
      const response = await api.get('/services', {
        params: { page: 1, page_size: 100 },
      });
      setServices((response.data?.items || []).filter(s => s.is_available));
    } catch (error) {
      console.log('Services API:', error.message);
      setServices([]);
      setLoadError(
        error.response?.data?.detail ||
          'Services could not be loaded. Check your connection and try again.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const priceFilter = getParam(params.price) || 'Any price';
  const sort = getParam(params.sort) || 'Recommended';
  const visibleServices = services.filter(service => {
    const categoryMatches = !category || category === 'All cleaning' ||
      service.category?.toLowerCase().includes(category.toLowerCase());
    const searchText = `${service.name || ''} ${service.category || ''} ${service.description || ''}`.toLowerCase();
    const queryMatches = searchText.includes(query.trim().toLowerCase());
    const price = Number(service.price);
    const priceMatches = priceFilter === 'Under $75' ? price < 75
      : priceFilter === '$75–$125' ? price >= 75 && price <= 125
        : priceFilter === '$125+' ? price > 125
          : true;
    return categoryMatches && queryMatches && priceMatches;
  });
  const sortedServices = [...visibleServices];
  if (sort === 'Price: low to high') {
    sortedServices.sort((first, second) => Number(first.price) - Number(second.price));
  }

  const openService = (service) => {
    router.push({ pathname: '/service-details', params: { id: service.id } });
  };

  return (
    <View style={uiStyles.screen}>
      <Header title="Explore" />
      <ScrollView
        contentContainerStyle={uiStyles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
      >
        <Text style={styles.eyebrow}>EXPLORE SERVICES</Text>
        <Text style={uiStyles.title}>Cleaning services</Text>
        <Text style={uiStyles.subtitle}>Find the right clean for your space.</Text>

        <View style={styles.searchBox}>
          <MaterialCommunityIcons name="magnify" size={19} color={colors.secondaryText} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search services"
            placeholderTextColor={colors.secondaryText}
            style={styles.searchInput}
            returnKeyType="search"
            accessibilityLabel="Search services"
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs}>
          {categories.map(item => (
            <TouchableOpacity
              key={item}
              onPress={() => setCategory(item)}
              style={[styles.tab, category === item && styles.activeTab]}
            >
              <Text style={[styles.tabText, category === item && styles.activeTabText]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.filterRow}>
          <TouchableOpacity style={styles.filterButton} onPress={() => router.push('/filters')}>
            <MaterialCommunityIcons name="tune-variant" size={17} color={colors.primaryDark} />
            <Text style={styles.filterText}>Filters</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/filters')}>
            <Text style={styles.sortText}>Sort: {sort}⌄</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
        ) : loadError ? (
          <ErrorState
            title="Services unavailable"
            description={loadError}
            onRetry={load}
          />
        ) : sortedServices.length === 0 ? (
          <EmptyState
            title="No matching services"
            description="Try another search or adjust your filters."
          />
        ) : sortedServices.map(service => (
          <TouchableOpacity
            key={service.id}
            style={styles.serviceCard}
            activeOpacity={0.85}
            onPress={() => openService(service)}
          >
            {service.image_url ? (
              <Image source={{ uri: service.image_url }} style={styles.image} />
            ) : (
              <View style={[styles.image, styles.imageFallback]}>
                <MaterialCommunityIcons name="home-outline" size={27} color={colors.primary} />
              </View>
            )}
            <View style={styles.details}>
              <Text style={styles.name}>{service.name}</Text>
              <Text style={styles.meta}>{service.duration_minutes} min · {service.category}</Text>
              <Text style={styles.price}>From ${Number(service.price).toFixed(0)}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={20} color={colors.secondaryText} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  eyebrow: { color: colors.primaryDark, fontSize: 9, fontWeight: '800', marginBottom: 8 },
  tabs: { marginTop: 20, marginBottom: 14 },
  tab: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 18, marginRight: 7, backgroundColor: colors.surface },
  activeTab: { backgroundColor: colors.primaryLight },
  tabText: { fontSize: 11, color: colors.text },
  activeTabText: { color: colors.primaryDark, fontWeight: '700' },
  filterRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  searchBox: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 13, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, marginTop: 18, marginBottom: 16 },
  searchInput: { flex: 1, color: colors.text, fontSize: 12, paddingVertical: 9 },
  filterButton: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  filterText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  sortText: { color: colors.primaryDark, fontSize: 11, fontWeight: '600' },
  serviceCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 8, marginBottom: 11, gap: 11 },
  image: { width: 83, height: 76, borderRadius: 10, backgroundColor: colors.muted },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  details: { flex: 1 },
  name: { fontSize: 13, fontWeight: '800', color: colors.text },
  meta: { fontSize: 10, color: colors.secondaryText, marginTop: 4 },
  price: { fontSize: 12, color: colors.primaryDark, fontWeight: '700', marginTop: 5 },
});

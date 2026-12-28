
import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useTheme } from '../src/context/ThemeContext';
import client from '../src/api/client';
import { useAuth } from '../src/context/AuthContext';
import { useLocations } from '../src/context/LocationContext';
import { ErrorState } from '../src/components/AppUI';
import BottomNavigation from '../src/components/BottomNavigation';

const categories = [
  { name: 'Cleaning', icon: 'star-four-points-outline' },
  { name: 'Plumbing', icon: 'water-outline' },
  { name: 'Electrical', icon: 'lightning-bolt-outline' },
  { name: 'Handyman', icon: 'wrench-outline' },
  { name: 'More', icon: 'view-grid-outline' },
];

export default function HomeScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { user } = useAuth();
  const { locations, selectedLocation, addLocation, selectLocation, ready: locationsReady } = useLocations();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [loadError, setLoadError] = useState('');
  const [locationPickerVisible, setLocationPickerVisible] = useState(false);
  const [locationLabel, setLocationLabel] = useState('Home');
  const [locationAddress, setLocationAddress] = useState('');
  const [locationError, setLocationError] = useState('');
  const [savingLocation, setSavingLocation] = useState(false);

  const loadServices = useCallback(async () => {
    setLoadError('');
    try {
      const response = await client.get('/services', {
        params: { page: 1, page_size: 20 },
      });

      const items = response.data?.items || [];
      setServices(items.filter(item => item.is_available));
    } catch (error) {
      console.log('Services loading error:', error.message);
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

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const onRefresh = () => {
    setRefreshing(true);
    loadServices();
  };

  const saveLocation = async () => {
    if (!locationsReady || savingLocation) return;
    if (locationAddress.trim().length < 5) {
      setLocationError('Enter a complete address of at least 5 characters.');
      return;
    }

    setSavingLocation(true);
    setLocationError('');
    try {
      await addLocation(locationLabel, locationAddress);
      setLocationAddress('');
      setLocationPickerVisible(false);
    } catch {
      setLocationError('This address could not be saved on this device.');
    } finally {
      setSavingLocation(false);
    }
  };

  const firstName = user?.full_name?.trim()?.split(' ')[0] || 'there';

  const openServices = (category = '', query = '') => {
    const params = {};
    if (category) params.category = category;
    if (query.trim()) params.query = query.trim();
    router.push({
      pathname: '/services',
      params,
    });
  };

  const renderService = (service) => (
    <TouchableOpacity
      key={service.id}
      style={styles.serviceCard}
      activeOpacity={0.85}
      onPress={() =>
        router.push({
          pathname: '/service-details',
          params: { id: service.id },
        })
      }
    >
      {service.image_url ? (
        <Image
          source={{ uri: service.image_url }}
          style={styles.serviceImage}
        />
      ) : (
        <View style={[styles.serviceImage, styles.imagePlaceholder]}>
          <MaterialCommunityIcons
            name="home-outline"
            size={34}
            color={colors.primary}
          />
        </View>
      )}

      <Text style={styles.serviceName} numberOfLines={1}>
        {service.name}
      </Text>
      <Text style={styles.servicePrice}>
        From ${Number(service.price).toFixed(0)}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
        >
          {/* Location and notifications */}
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.locationContainer}
              onPress={() => setLocationPickerVisible(true)}
            >
              <View style={styles.locationIcon}>
                <MaterialCommunityIcons
                  name="map-marker-outline"
                  size={21}
                  color={colors.primary}
                />
              </View>

              <View>
                <Text style={styles.locationLabel}>
                  {selectedLocation ? selectedLocation.label.toUpperCase() : 'SERVICE LOCATION'}
                </Text>
                <Text style={styles.locationText} numberOfLines={1}>
                  {selectedLocation?.address || 'Add your service address'}
                  <MaterialCommunityIcons
                    name="chevron-down"
                    size={14}
                    color={colors.text}
                  />
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.notificationButton}
              onPress={() => router.push('/notifications')}
            >
              <MaterialCommunityIcons
                name="bell-outline"
                size={21}
                color={colors.text}
              />
            </TouchableOpacity>
          </View>

          {/* Greeting */}
          <View style={styles.greetingSection}>
            <Text style={styles.greeting}>Welcome, {firstName}</Text>
            <Text style={styles.subtitle}>
              What can we help you with today?
            </Text>
          </View>

          {/* Search */}
          <View style={styles.searchContainer}>
            <MaterialCommunityIcons
              name="magnify"
              size={22}
              color={colors.text}
            />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search for home services..."
              placeholderTextColor={colors.secondaryText}
              style={styles.searchInput}
              returnKeyType="search"
              onSubmitEditing={() => openServices('', search)}
              editable
            />
          </View>

          {/* Offer banner */}
          <TouchableOpacity
            style={styles.offerBanner}
            activeOpacity={0.9}
            onPress={() =>
              Alert.alert('Welcome offer', 'Use WELCOME12 at checkout.')
            }
          >
            <View style={styles.offerContent}>
              <Text style={styles.offerEyebrow}>NEW CUSTOMER OFFER</Text>
              <Text style={styles.offerTitle}>12% off your first clean</Text>
              <Text style={styles.offerDescription}>
                Use WELCOME12 at checkout
              </Text>
            </View>

            <View style={styles.offerIcon}>
              <MaterialCommunityIcons
                name="tag-outline"
                size={24}
                color="#FFFFFF"
              />
            </View>
          </TouchableOpacity>

          {/* Explore services */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Explore services</Text>
            <TouchableOpacity onPress={() => openServices()}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.categoriesContainer}>
            {categories.map(category => (
              <TouchableOpacity
                key={category.name}
                style={styles.categoryItem}
                activeOpacity={0.8}
                onPress={() =>
                  openServices(category.name === 'More' ? '' : category.name)
                }
              >
                <View style={styles.categoryIcon}>
                  <MaterialCommunityIcons
                    name={category.icon}
                    size={23}
                    color={colors.primary}
                  />
                </View>
                <Text style={styles.categoryName}>{category.name}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Popular services */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Popular near you</Text>
            <TouchableOpacity onPress={() => openServices()}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator
              size="small"
              color={colors.primary}
              style={styles.loader}
            />
          ) : loadError ? (
            <ErrorState
              title="Services unavailable"
              description={loadError}
              onRetry={loadServices}
            />
          ) : services.length > 0 ? (
            <View style={styles.servicesGrid}>
              {services.slice(0, 4).map(renderService)}
            </View>
          ) : (
            <View style={styles.emptyServices}>
              <View style={styles.emptyIcon}>
                <MaterialCommunityIcons
                  name="home-search-outline"
                  size={27}
                  color={colors.primary}
                />
              </View>
              <View style={styles.emptyTextContainer}>
                <Text style={styles.emptyTitle}>Services coming soon</Text>
                <Text style={styles.emptyDescription}>
                  We're getting trusted home professionals ready for you.
                  Please check back soon.
                </Text>
              </View>
            </View>
          )}

          {/* Recommended professionals */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recommended pros</Text>
          </View>

          <View style={styles.emptyProfessional}>
            <View style={styles.professionalIcon}>
              <MaterialCommunityIcons
                name="account-hard-hat-outline"
                size={24}
                color={colors.primary}
              />
            </View>
            <View style={styles.professionalText}>
              <Text style={styles.emptyTitle}>Professionals coming soon</Text>
              <Text style={styles.emptyDescription}>
                Our service providers will appear here.
              </Text>
            </View>
          </View>

          <View style={{ height: 24 }} />
        </ScrollView>

        <BottomNavigation activeTab="home" />
      </View>

      <Modal
        visible={locationPickerVisible}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setLocationPickerVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <TouchableOpacity
            style={styles.modalDismissArea}
            activeOpacity={1}
            onPress={() => setLocationPickerVisible(false)}
            accessibilityLabel="Close location picker"
          />
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.modalDock}
          >
            <View style={styles.locationModal}>
              <View style={styles.modalHeader}>
                <View style={styles.modalHeadingGroup}>
                  <Text style={styles.modalTitle}>Service location</Text>
                  <Text style={styles.modalSubtitle}>Choose a saved address or add one.</Text>
                </View>
                <TouchableOpacity
                  style={styles.modalClose}
                  onPress={() => setLocationPickerVisible(false)}
                  accessibilityLabel="Close location picker"
                >
                  <MaterialCommunityIcons name="close" size={21} color={colors.text} />
                </TouchableOpacity>
              </View>

              <Text style={styles.modalSectionTitle}>Saved locations</Text>
              {!locationsReady ? (
                <ActivityIndicator color={colors.primary} style={styles.locationLoading} />
              ) : locations.length === 0 ? (
                <Text style={styles.noLocations}>No saved addresses yet. Add one below.</Text>
              ) : (
                <ScrollView style={styles.locationList} showsVerticalScrollIndicator={false}>
                  {locations.map(location => {
                    const selected = selectedLocation?.id === location.id;
                    return (
                      <TouchableOpacity
                        key={location.id}
                        style={[styles.locationOption, selected && styles.locationOptionSelected]}
                        onPress={async () => {
                          await selectLocation(location.id);
                          setLocationPickerVisible(false);
                        }}
                      >
                        <View style={[styles.savedLocationIcon, selected && styles.savedLocationIconSelected]}>
                          <MaterialCommunityIcons
                            name={location.label === 'Work' ? 'briefcase-outline' : 'map-marker-outline'}
                            size={18}
                            color={colors.primary}
                          />
                        </View>
                        <View style={styles.locationOptionText}>
                          <Text style={styles.savedLocationLabel}>{location.label}</Text>
                          <Text style={styles.savedLocationAddress} numberOfLines={2}>{location.address}</Text>
                        </View>
                        {selected ? (
                          <MaterialCommunityIcons name="check-circle" size={20} color={colors.primary} />
                        ) : null}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}

              <Text style={styles.modalSectionTitle}>Add a location</Text>
              <View style={styles.locationTypeRow}>
                {['Home', 'Work', 'Other'].map(label => (
                  <TouchableOpacity
                    key={label}
                    style={[styles.locationType, locationLabel === label && styles.locationTypeSelected]}
                    onPress={() => setLocationLabel(label)}
                  >
                    <Text style={[styles.locationTypeText, locationLabel === label && styles.locationTypeTextSelected]}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput
                value={locationAddress}
                onChangeText={value => { setLocationAddress(value); setLocationError(''); }}
                placeholder="Street, city, and ZIP code"
                placeholderTextColor={colors.secondaryText}
                style={styles.locationInput}
                returnKeyType="done"
                onSubmitEditing={saveLocation}
                accessibilityLabel="Service address"
              />
              {locationError ? <Text style={styles.locationError}>{locationError}</Text> : null}
              <TouchableOpacity
                style={[styles.saveLocationButton, savingLocation && styles.saveLocationButtonDisabled]}
                onPress={saveLocation}
                disabled={savingLocation || !locationsReady}
              >
                {savingLocation ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveLocationText}>Save and select</Text>
                )}
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  locationIcon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 0.3,
  },
  locationText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
    marginTop: 2,
  },
  notificationButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greetingSection: {
    marginBottom: 14,
  },
  greeting: {
    fontSize: 27,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.8,
    color: colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: colors.secondaryText,
    marginTop: 3,
  },
  searchContainer: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 15,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: colors.text,
    paddingVertical: 0,
  },
  offerBanner: {
    minHeight: 86,
    backgroundColor: colors.primary,
    borderRadius: 17,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  offerContent: {
    flex: 1,
  },
  offerEyebrow: {
    fontSize: 9,
    fontWeight: '800',
    color: '#D7C9FF',
    letterSpacing: 0.5,
  },
  offerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 3,
  },
  offerDescription: {
    fontSize: 12,
    color: '#FFFFFF',
    marginTop: 4,
  },
  offerIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 11,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
  seeAll: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  categoriesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 19,
  },
  categoryItem: {
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  categoryName: {
    fontSize: 10,
    color: colors.text,
    fontWeight: '500',
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 19,
  },
  serviceCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 7,
  },
  serviceImage: {
    width: '100%',
    height: 78,
    borderRadius: 10,
    backgroundColor: colors.muted,
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceName: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
    marginTop: 6,
  },
  servicePrice: {
    fontSize: 11,
    color: colors.primaryDark,
    fontWeight: '700',
    marginTop: 3,
    marginBottom: 3,
  },
  loader: {
    marginVertical: 25,
  },
  emptyServices: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    padding: 13,
    marginBottom: 19,
    gap: 12,
  },
  emptyIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTextContainer: {
    flex: 1,
  },
  emptyTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.text,
  },
  emptyDescription: {
    fontSize: 10,
    lineHeight: 15,
    color: colors.secondaryText,
    marginTop: 3,
  },
  emptyProfessional: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    backgroundColor: colors.surface,
  },
  professionalIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  professionalText: {
    flex: 1,
  },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.42)' },
  modalDismissArea: { ...StyleSheet.absoluteFillObject },
  modalDock: { justifyContent: 'flex-end' },
  locationModal: { backgroundColor: colors.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 24 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  modalHeadingGroup: { flex: 1 },
  modalTitle: { color: colors.text, fontSize: 18, fontWeight: '900' },
  modalSubtitle: { color: colors.secondaryText, fontSize: 11, marginTop: 4 },
  modalClose: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.muted },
  modalSectionTitle: { color: colors.text, fontSize: 12, fontWeight: '800', marginBottom: 9, marginTop: 2 },
  locationLoading: { marginVertical: 18 },
  noLocations: { color: colors.secondaryText, fontSize: 11, paddingVertical: 12 },
  locationList: { maxHeight: 170, marginBottom: 12 },
  locationOption: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 12, marginBottom: 7 },
  locationOptionSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  savedLocationIcon: { width: 35, height: 35, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.muted },
  savedLocationIconSelected: { backgroundColor: colors.surface },
  locationOptionText: { flex: 1 },
  savedLocationLabel: { color: colors.text, fontSize: 11, fontWeight: '800' },
  savedLocationAddress: { color: colors.secondaryText, fontSize: 10, lineHeight: 14, marginTop: 3 },
  locationTypeRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  locationType: { paddingVertical: 8, paddingHorizontal: 13, borderRadius: 9, backgroundColor: colors.muted },
  locationTypeSelected: { backgroundColor: colors.primaryLight },
  locationTypeText: { color: colors.secondaryText, fontSize: 11, fontWeight: '700' },
  locationTypeTextSelected: { color: colors.primaryDark },
  locationInput: { minHeight: 46, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, borderRadius: 11, paddingHorizontal: 12, color: colors.text, fontSize: 12 },
  locationError: { color: colors.danger, fontSize: 11, marginTop: 7 },
  saveLocationButton: { height: 48, borderRadius: 11, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  saveLocationButtonDisabled: { opacity: 0.6 },
  saveLocationText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
});

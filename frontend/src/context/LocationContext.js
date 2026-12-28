import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LocationContext = createContext(null);
const STORAGE_KEY = 'servio_saved_service_locations';

export function LocationProvider({ children }) {
  const [locations, setLocations] = useState([]);
  const [selectedLocationId, setSelectedLocationId] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then(value => {
        if (!active || !value) return;
        const saved = JSON.parse(value);
        if (!Array.isArray(saved.locations)) return;
        const validLocations = saved.locations.filter(
          location => location?.id && location?.label && location?.address
        );
        setLocations(validLocations);
        setSelectedLocationId(
          validLocations.some(location => location.id === saved.selectedLocationId)
            ? saved.selectedLocationId
            : validLocations[0]?.id || null
        );
      })
      .catch(() => {})
      .finally(() => {
        if (active) setReady(true);
      });
    return () => { active = false; };
  }, []);

  const persist = useCallback(async (nextLocations, nextSelectedId) => {
    setLocations(nextLocations);
    setSelectedLocationId(nextSelectedId);
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ locations: nextLocations, selectedLocationId: nextSelectedId })
      );
    } catch {
      // Keep the address available for the current session if storage is unavailable.
    }
  }, []);

  const addLocation = useCallback(async (label, address) => {
    const normalizedAddress = address.trim();
    const duplicate = locations.find(
      location => location.address.toLowerCase() === normalizedAddress.toLowerCase()
    );
    if (duplicate) {
      await persist(locations, duplicate.id);
      return duplicate;
    }

    const location = {
      id: `${Date.now()}`,
      label: label.trim() || 'Other',
      address: normalizedAddress,
    };
    const nextLocations = [...locations, location];
    await persist(nextLocations, location.id);
    return location;
  }, [locations, persist]);

  const selectLocation = useCallback(async locationId => {
    if (!locations.some(location => location.id === locationId)) return;
    await persist(locations, locationId);
  }, [locations, persist]);

  const selectedLocation = useMemo(
    () => locations.find(location => location.id === selectedLocationId) || null,
    [locations, selectedLocationId]
  );

  return (
    <LocationContext.Provider
      value={{ locations, selectedLocation, addLocation, selectLocation, ready }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocations() {
  const context = useContext(LocationContext);
  if (!context) throw new Error('useLocations must be used inside LocationProvider');
  return context;
}

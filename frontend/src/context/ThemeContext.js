import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { themes } from '../theme/colors';

const ThemeContext = createContext(null);
const THEME_STORAGE_KEY = 'servio_theme_preference';

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState('light');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then(savedTheme => {
        if (active && savedTheme && themes[savedTheme]) setThemeState(savedTheme);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setReady(true);
      });
    return () => { active = false; };
  }, []);

  const setTheme = useCallback(async nextTheme => {
    if (!themes[nextTheme]) return;
    setThemeState(nextTheme);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // The selected theme remains active for the current app session.
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, colors: themes[theme], setTheme, ready }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside ThemeProvider');
  return context;
}
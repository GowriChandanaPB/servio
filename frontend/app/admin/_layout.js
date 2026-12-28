import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';

export default function AdminLayout() {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { user, loading } = useAuth();
  const isAdmin = String(user?.role || '').toUpperCase() === 'ADMIN';

  useEffect(() => {
    if (loading || isAdmin) return;
    router.replace(user ? '/home' : '/login');
  }, [isAdmin, loading, user]);

  if (loading || !isAdmin) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

const createStyles = colors => StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
});
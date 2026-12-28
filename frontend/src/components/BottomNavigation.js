import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

const tabs = [
  { key: 'home', label: 'Home', icon: 'home-outline', route: '/home' },
  { key: 'bookings', label: 'Bookings', icon: 'calendar-month-outline', route: '/bookings' },
  { key: 'notifications', label: 'Notifications', icon: 'bell-outline', route: '/notifications' },
  { key: 'profile', label: 'Profile', icon: 'account-outline', route: '/profile' },
];

export default function BottomNavigation({ activeTab }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(colors, insets.bottom);

  return (
    <View style={styles.navigation}>
      {tabs.map(tab => {
        const active = tab.key === activeTab;
        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.item}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={tab.label}
            onPress={() => router.replace(tab.route)}
          >
            <View style={[styles.iconWrap, active && styles.activeIcon]}>
              <MaterialCommunityIcons
                name={tab.icon}
                size={21}
                color={active ? colors.primary : colors.secondaryText}
              />
            </View>
            <Text style={[styles.label, active && styles.activeLabel]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const createStyles = (colors, bottomInset) => StyleSheet.create({
  navigation: {
    height: 70 + bottomInset,
    paddingBottom: bottomInset,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconWrap: {
    width: 52,
    height: 32,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIcon: { backgroundColor: colors.primaryLight },
  label: { fontSize: 10, color: colors.secondaryText },
  activeLabel: { color: colors.primary, fontWeight: '800' },
});

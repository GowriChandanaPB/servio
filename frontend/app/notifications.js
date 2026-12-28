import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Header } from '../src/components/AppUI';
import { useTheme } from '../src/context/ThemeContext';
import BottomNavigation from '../src/components/BottomNavigation';

const demoNotifications = [
  {
    id: 'booking-request',
    icon: 'calendar-clock-outline',
    title: 'Booking request received',
    description: 'A new service request is waiting for confirmation.',
    time: 'Just now',
  },
  {
    id: 'appointment-confirmed',
    icon: 'calendar-check-outline',
    title: 'Appointment confirmed',
    description: 'Your service provider has confirmed the scheduled visit.',
    time: 'Yesterday',
  },
  {
    id: 'service-reminder',
    icon: 'clock-check-outline',
    title: 'Upcoming service reminder',
    description: 'Your next appointment is coming up soon.',
    time: '2 days ago',
  },
  {
    id: 'review-reminder',
    icon: 'star-outline',
    title: 'Share your experience',
    description: 'Reviews help other customers choose a service.',
    time: '3 days ago',
  },
];

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Header title="Notifications" back={false} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.previewNotice}>
          <MaterialCommunityIcons name="information-outline" size={17} color={colors.primaryDark} />
          <Text style={styles.previewText}>Sample notifications for preview. Live notification data is not connected.</Text>
        </View>

        {demoNotifications.map(notification => (
          <View key={notification.id} style={styles.notification}>
            <View style={styles.icon}>
              <MaterialCommunityIcons name={notification.icon} size={20} color={colors.primary} />
            </View>
            <View style={styles.notificationContent}>
              <View style={styles.titleRow}>
                <Text style={styles.title}>{notification.title}</Text>
                <Text style={styles.demoBadge}>DEMO</Text>
              </View>
              <Text style={styles.description}>{notification.description}</Text>
              <Text style={styles.time}>{notification.time}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
      <BottomNavigation activeTab="notifications" />
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, padding: 20, paddingBottom: 24 },
  previewNotice: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: colors.primaryLight, borderRadius: 11, padding: 12, marginBottom: 14 },
  previewText: { flex: 1, color: colors.primaryDark, fontSize: 11, lineHeight: 16 },
  notification: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 14, marginBottom: 10, borderRadius: 13, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  icon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.primaryLight },
  notificationContent: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  title: { flex: 1, color: colors.text, fontSize: 12, fontWeight: '800' },
  demoBadge: { color: colors.primaryDark, backgroundColor: colors.primaryLight, overflow: 'hidden', borderRadius: 5, paddingHorizontal: 5, paddingVertical: 3, fontSize: 8, fontWeight: '900' },
  description: { color: colors.secondaryText, fontSize: 11, lineHeight: 16, marginTop: 5 },
  time: { color: colors.secondaryText, fontSize: 9, marginTop: 7 },
});
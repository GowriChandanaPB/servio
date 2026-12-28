
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { Header, EmptyState, useUiStyles } from '../src/components/AppUI';

export default function ProviderScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  return (
    <View style={uiStyles.screen}>
      <Header title="Professional details" />
      <View style={styles.content}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <MaterialCommunityIcons name="account-hard-hat-outline" size={38} color={colors.primary} />
          </View>
          <Text style={styles.name}>Your home professional</Text>
          <Text style={styles.verified}>Provider assignment pending</Text>
          <Text style={styles.description}>
            Your service professional's profile and experience will appear here once a booking is assigned.
          </Text>
        </View>
        <EmptyState
          icon="account-search-outline"
          title="No professional assigned yet"
          description="You can view provider details after your booking has been assigned."
        />
      </View>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  content: { padding: 20 },
  profileCard: { backgroundColor: colors.primaryLight, borderRadius: 17, padding: 20, alignItems: 'center' },
  avatar: { width: 76, height: 76, borderRadius: 24, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  name: { fontSize: 18, fontWeight: '800', color: colors.text },
  verified: { color: colors.primaryDark, fontSize: 11, fontWeight: '700', marginTop: 5 },
  description: { fontSize: 12, lineHeight: 18, color: colors.secondaryText, textAlign: 'center', marginTop: 12 },
});

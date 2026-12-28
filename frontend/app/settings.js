import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Header, useUiStyles } from '../src/components/AppUI';
import { useTheme } from '../src/context/ThemeContext';

const modes = [
  { value: 'light', label: 'Light', icon: 'white-balance-sunny' },
  { value: 'dark', label: 'Dark', icon: 'moon-waning-crescent' },
];

export default function SettingsScreen() {
  const uiStyles = useUiStyles();
  const { theme, colors, setTheme } = useTheme();

  return (
    <SafeAreaView style={[uiStyles.screen, { backgroundColor: colors.background }]} edges={['bottom']}>
      <Header title="Settings" />
      <View style={styles.content}>
        <Text style={[styles.heading, { color: colors.text }]}>Appearance</Text>
        <Text style={[styles.description, { color: colors.secondaryText }]}>Choose the app color theme.</Text>
        <View style={[styles.segment, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          {modes.map(mode => {
            const selected = theme === mode.value;
            return (
              <TouchableOpacity
                key={mode.value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setTheme(mode.value)}
                style={[
                  styles.option,
                  selected && { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <MaterialCommunityIcons
                  name={mode.icon}
                  size={18}
                  color={selected ? colors.primary : colors.secondaryText}
                />
                <Text style={[styles.optionText, { color: selected ? colors.text : colors.secondaryText }]}>
                  {mode.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20 },
  heading: { fontSize: 16, fontWeight: '800' },
  description: { fontSize: 12, marginTop: 6 },
  segment: { flexDirection: 'row', borderWidth: 1, borderRadius: 12, padding: 4, marginTop: 18 },
  option: { flex: 1, minHeight: 44, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'transparent', borderRadius: 9 },
  optionText: { fontSize: 12, fontWeight: '700' },
});
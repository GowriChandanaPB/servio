
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import colors from '../theme/colors';
import { useTheme } from '../context/ThemeContext';

export function Header({ title, back = true, right, onBackPress }) {
  const { colors: palette } = useTheme();
  return (
    <View style={[styles.header, { backgroundColor: palette.background }]}>
      {back ? (
        <TouchableOpacity onPress={onBackPress || (() => router.back())} style={styles.back}>
          <MaterialCommunityIcons name="arrow-left" size={22} color={palette.text} />
        </TouchableOpacity>
      ) : <View style={styles.back} />}
      <Text style={[styles.headerTitle, { color: palette.text }]}>{title}</Text>
      {right || <View style={styles.back} />}
    </View>
  );
}

export function PrimaryButton({ title, onPress, disabled = false, loading = false }) {
  const { colors: palette } = useTheme();
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled || loading}
      onPress={onPress}
      style={[styles.button, { backgroundColor: palette.primary }, (disabled || loading) && styles.buttonDisabled]}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <Text style={styles.buttonText}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

export function SectionTitle({ title, action, onPress }) {
  const { colors: palette } = useTheme();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: palette.text }]}>{title}</Text>
      {action ? (
        <TouchableOpacity onPress={onPress}>
          <Text style={[styles.action, { color: palette.primaryDark }]}>{action}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function EmptyState({ title, description, icon = 'home-search-outline' }) {
  const { colors: palette } = useTheme();
  return (
    <View style={[styles.empty, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <View style={[styles.emptyIcon, { backgroundColor: palette.primaryLight }]}>
        <MaterialCommunityIcons name={icon} size={30} color={palette.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: palette.text }]}>{title}</Text>
      <Text style={[styles.emptyDescription, { color: palette.secondaryText }]}>{description}</Text>
    </View>
  );
}

export function ErrorState({ title = 'Something went wrong', description, onRetry }) {
  const { colors: palette } = useTheme();
  return (
    <View style={[styles.empty, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <View style={[styles.errorIcon, { backgroundColor: palette.muted }]}>
        <MaterialCommunityIcons name="alert-circle-outline" size={28} color={palette.danger} />
      </View>
      <Text style={[styles.emptyTitle, { color: palette.text }]}>{title}</Text>
      <Text style={[styles.emptyDescription, { color: palette.secondaryText }]}>{description}</Text>
      {onRetry ? (
        <TouchableOpacity onPress={onRetry} style={styles.retry} accessibilityRole="button">
          <Text style={[styles.retryText, { color: palette.primaryDark }]}>Try again</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function useUiStyles() {
  const { colors: palette } = useTheme();
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: palette.background },
    content: { padding: 20, paddingBottom: 35 },
    card: {
      backgroundColor: palette.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 14,
      marginBottom: 12,
    },
    title: { fontSize: 27, fontWeight: '800', color: palette.text },
    subtitle: { fontSize: 13, color: palette.secondaryText, marginTop: 5, lineHeight: 19 },
    label: { fontSize: 13, fontWeight: '700', color: palette.text },
    muted: { color: palette.secondaryText, fontSize: 12 },
    input: {
      minHeight: 48,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
      borderRadius: 12,
      paddingHorizontal: 14,
      color: palette.text,
      fontSize: 13,
    },
  });
}

const styles = StyleSheet.create({
  header: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  back: { width: 38, height: 38, justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 13, color: colors.text, marginLeft: 5 },
  button: {
    height: 52,
    backgroundColor: colors.primary,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: { color: colors.text, fontWeight: '800', fontSize: 15 },
  action: { color: colors.primaryDark, fontWeight: '700', fontSize: 12 },
  empty: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    marginTop: 10,
  },
  emptyIcon: {
    height: 54,
    width: 54,
    borderRadius: 17,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  errorIcon: {
    height: 54,
    width: 54,
    borderRadius: 17,
    backgroundColor: '#FCEBED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  retry: { marginTop: 12, padding: 8 },
  retryText: { color: colors.primaryDark, fontSize: 12, fontWeight: '800' },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  emptyDescription: {
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
    color: colors.secondaryText,
    marginTop: 6,
  },
});

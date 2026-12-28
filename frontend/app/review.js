
import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { Header, PrimaryButton, useUiStyles } from '../src/components/AppUI';

export default function ReviewScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const { id } = useLocalSearchParams();
  const [rating, setRating] = useState(5);
  const [experience, setExperience] = useState('Thorough');
  const [comment, setComment] = useState('');

  const submit = () => {
    Alert.alert(
      'Review submitted',
      'Thank you for sharing your feedback. This demo review is not stored on the server.',
      [{ text: 'Done', onPress: () => router.replace('/bookings') }],
    );
  };

  return (
    <View style={uiStyles.screen}>
      <Header title="Completed booking" />
      <View style={styles.content}>
        <Text style={styles.eyebrow}>RATE YOUR VISIT</Text>
        <Text style={uiStyles.title}>How was your service?</Text>
        <Text style={uiStyles.subtitle}>Your feedback helps people choose a professional.</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your appointment</Text>
          <Text style={styles.detail}>Booking #{String(id).slice(0, 8).toUpperCase()}</Text>
        </View>

        <View style={styles.ratingCard}>
          <Text style={styles.cardTitle}>Overall experience</Text>
          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map(value => (
              <TouchableOpacity key={value} onPress={() => setRating(value)}>
                <MaterialCommunityIcons
                  name={value <= rating ? 'star' : 'star-outline'}
                  size={34}
                  color="#B58A38"
                />
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.ratingText}>{rating} out of 5</Text>
        </View>

        <Text style={styles.cardTitle}>What stood out?</Text>
        <View style={styles.experiences}>
          {['Punctual', 'Thorough', 'Friendly'].map(item => (
            <TouchableOpacity
              key={item}
              onPress={() => setExperience(item)}
              style={[styles.experience, experience === item && styles.experienceActive]}
            >
              <Text style={[styles.experienceText, experience === item && styles.experienceTextActive]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.cardTitle}>Share your experience (optional)</Text>
        <TextInput
          value={comment}
          onChangeText={setComment}
          placeholder="What went well?"
          placeholderTextColor={colors.secondaryText}
          multiline
          style={styles.input}
        />
      </View>

      <View style={styles.footer}>
        <PrimaryButton title="Submit review" onPress={submit} />
      </View>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  content: { padding: 20 },
  eyebrow: { color: colors.primaryDark, fontSize: 9, fontWeight: '800', marginBottom: 9 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 15, padding: 15, marginTop: 18, marginBottom: 14 },
  cardTitle: { fontSize: 13, fontWeight: '800', color: colors.text, marginBottom: 10 },
  detail: { fontSize: 11, color: colors.secondaryText },
  ratingCard: { backgroundColor: colors.muted, borderRadius: 15, padding: 15, marginBottom: 20 },
  stars: { flexDirection: 'row', gap: 9, marginTop: 5 },
  ratingText: { color: colors.primaryDark, fontWeight: '700', fontSize: 11, marginTop: 8 },
  experiences: { flexDirection: 'row', gap: 7, marginBottom: 20 },
  experience: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 10, alignItems: 'center', backgroundColor: colors.surface },
  experienceActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  experienceText: { color: colors.text, fontSize: 10 },
  experienceTextActive: { color: '#FFFFFF', fontWeight: '700' },
  input: { minHeight: 85, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: 12, padding: 13, textAlignVertical: 'top', fontSize: 12, color: colors.text },
  footer: { marginTop: 'auto', padding: 16, borderTopWidth: 1, borderColor: colors.border },
});

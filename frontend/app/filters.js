
import { useState } from 'react';
import { Alert, View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../src/context/ThemeContext';
import { Header, PrimaryButton, useUiStyles } from '../src/components/AppUI';

const types = ['All cleaning', 'Home', 'Kitchen', 'Move-out'];
const prices = ['Any price', 'Under $75', '$75–$125', '$125+'];
const dates = ['Any date', 'Today', 'This week'];
const sorts = ['Recommended', 'Highest rated', 'Price: low to high'];

function ChoiceRow({ values, selected, onSelect, styles }) {
  return (
    <View style={styles.choices}>
      {values.map(value => (
        <TouchableOpacity
          key={value}
          onPress={() => onSelect(value)}
          style={[styles.choice, selected === value && styles.choiceActive]}
        >
          <Text style={[styles.choiceText, selected === value && styles.choiceTextActive]}>{value}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function FiltersScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const [sort, setSort] = useState('Recommended');
  const [type, setType] = useState('All cleaning');
  const [price, setPrice] = useState('Any price');
  const [availability, setAvailability] = useState('Any date');

  const reset = () => {
    setSort('Recommended');
    setType('All cleaning');
    setPrice('Any price');
    setAvailability('Any date');
  };

  const chooseSort = value => {
    if (value === 'Highest rated') {
      Alert.alert(
        'Rating sort unavailable',
        'The current services API does not include rating data.'
      );
      return;
    }
    setSort(value);
  };

  const chooseAvailability = value => {
    if (value !== 'Any date') {
      Alert.alert(
        'Availability filter unavailable',
        'The current API does not expose service availability by date.'
      );
      return;
    }
    setAvailability(value);
  };

  const apply = () => {
    router.replace({
      pathname: '/services',
      params: { category: type, sort, price, availability },
    });
  };

  return (
    <View style={uiStyles.screen}>
      <Header title="Cleaning services" />
      <ScrollView contentContainerStyle={uiStyles.content}>
        <Text style={styles.eyebrow}>REFINE YOUR SEARCH</Text>
        <Text style={uiStyles.title}>Filters & sort</Text>
        <Text style={uiStyles.subtitle}>Refine what appears in your results.</Text>

        <View style={styles.card}>
          <Text style={styles.heading}>Sort by</Text>
          <ChoiceRow values={sorts} selected={sort} onSelect={chooseSort} styles={styles} />
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Service type</Text>
          <ChoiceRow values={types} selected={type} onSelect={setType} styles={styles} />
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Price range</Text>
          <ChoiceRow values={prices} selected={price} onSelect={setPrice} styles={styles} />
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Availability</Text>
          <ChoiceRow values={dates} selected={availability} onSelect={chooseAvailability} styles={styles} />
        </View>

        <TouchableOpacity onPress={reset} style={styles.reset}>
          <Text style={styles.resetText}>Reset filters</Text>
        </TouchableOpacity>
      </ScrollView>
      <View style={styles.footer}>
        <PrimaryButton title="Show services" onPress={apply} />
      </View>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  eyebrow: { fontSize: 9, color: colors.primaryDark, fontWeight: '800', marginBottom: 8 },
  card: { backgroundColor: colors.surface, borderRadius: 15, borderWidth: 1, borderColor: colors.border, padding: 13, marginTop: 14 },
  heading: { color: colors.text, fontWeight: '800', fontSize: 13, marginBottom: 11 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  choice: { backgroundColor: colors.background, borderRadius: 9, paddingVertical: 9, paddingHorizontal: 10 },
  choiceActive: { backgroundColor: colors.primaryLight },
  choiceText: { fontSize: 10, color: colors.text },
  choiceTextActive: { color: colors.primaryDark, fontWeight: '800' },
  reset: { alignItems: 'center', padding: 17 },
  resetText: { color: colors.primaryDark, fontSize: 12, fontWeight: '700' },
  footer: { padding: 16, backgroundColor: colors.background },
});

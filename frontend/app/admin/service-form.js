import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Switch,
  Alert,
  Image,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, router } from 'expo-router';

import api from '../../src/api/client';
import { useTheme } from '../../src/context/ThemeContext';
import { Header, PrimaryButton, useUiStyles } from '../../src/components/AppUI';

const initialForm = {
  name: '',
  category: '',
  description: '',
  price: '',
  duration_minutes: '60',
  image_url: '',
  is_available: true,
};

export default function AdminServiceFormScreen() {
  const { colors } = useTheme();
  const uiStyles = useUiStyles();
  const styles = createStyles(colors);
  const { id } = useLocalSearchParams();
  const editing = Boolean(id);

  const [form, setForm] = useState(initialForm);
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fetching, setFetching] = useState(editing);

  useEffect(() => {
    if (!editing) return;

    api.get(`/services/${id}`)
      .then(response => {
        const item = response.data;

        setForm({
          name: item.name || '',
          category: item.category || '',
          description: item.description || '',
          price: String(item.price ?? ''),
          duration_minutes: String(item.duration_minutes ?? 60),
          image_url: item.image_url || '',
          is_available: Boolean(item.is_available),
        });
      })
      .catch(error => {
        Alert.alert(
          'Unable to load service',
          error.response?.data?.detail || error.message,
        );
      })
      .finally(() => setFetching(false));
  }, [id, editing]);

  const change = (key, value) => {
    setForm(previous => ({ ...previous, [key]: value }));
  };

  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission required',
          'Please allow gallery access to select a service image.',
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.85,
      });

      if (result.canceled || !result.assets?.length) return;

      setSelectedImage(result.assets[0]);
    } catch (error) {
      Alert.alert('Image selection failed', error.message);
    }
  };

  const uploadImage = async () => {
    if (!selectedImage) return form.image_url || null;

    const asset = selectedImage;
    const filename = asset.fileName || `service-${Date.now()}.jpg`;
    const mimeType = asset.mimeType || 'image/jpeg';

    const data = new FormData();

    data.append('file', {
      uri: asset.uri,
      name: filename,
      type: mimeType,
    });

    setUploading(true);

    try {
      const response = await api.post('/services/upload-image', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data.image_url;
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (
      form.name.trim().length < 2 ||
      form.category.trim().length < 2 ||
      form.description.trim().length < 5 ||
      !form.price ||
      Number(form.price) <= 0 ||
      !Number.isInteger(Number(form.duration_minutes)) ||
      Number(form.duration_minutes) <= 0
    ) {
      Alert.alert(
        'Check the form',
        'Enter a valid name, category, description, price and duration.',
      );
      return;
    }

    setLoading(true);

    try {
      const imageUrl = await uploadImage();

      const payload = {
        name: form.name.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        duration_minutes: Number(form.duration_minutes),
        image_url: imageUrl,
      };

      if (editing) {
        payload.is_available = form.is_available;
        await api.patch(`/services/${id}`, payload);
      } else {
        await api.post('/services', payload);
      }

      Alert.alert(
        'Success',
        editing
          ? 'Service updated successfully.'
          : 'Service created successfully.',
        [
          {
            text: 'OK',
            onPress: () => router.replace('/admin/services'),
          },
        ],
      );
    } catch (error) {
      const detail = error.response?.data?.detail;

      Alert.alert(
        'Could not save service',
        typeof detail === 'string'
          ? detail
          : JSON.stringify(detail || error.message),
      );
    } finally {
      setLoading(false);
    }
  };

  const field = (label, key, placeholder, options = {}) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        value={form[key]}
        onChangeText={value => change(key, value)}
        placeholder={placeholder}
        placeholderTextColor={colors.secondaryText}
        style={[
          styles.input,
          options.multiline && styles.multiline,
        ]}
        keyboardType={options.keyboardType || 'default'}
        multiline={options.multiline || false}
        autoCapitalize={options.autoCapitalize || 'sentences'}
      />
    </View>
  );

  if (fetching) {
    return (
      <View style={[uiStyles.screen, styles.center]}>
        <ActivityIndicator color={colors.primary} />
        <Text style={styles.hint}>Loading service...</Text>
      </View>
    );
  }

  const imageUri = selectedImage?.uri || form.image_url;

  return (
    <View style={uiStyles.screen}>
      <Header
        title={editing ? 'Edit service' : 'Add service'}
        onBackPress={() => router.replace('/admin/services')}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>SERVICE INFORMATION</Text>

        <Text style={uiStyles.title}>
          {editing ? 'Update service' : 'Create a service'}
        </Text>

        <Text style={uiStyles.subtitle}>
          Customers will see available services in the app.
        </Text>

        <View style={styles.imageSection}>
          <Text style={styles.label}>Service image</Text>

          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              style={styles.preview}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.imageIcon}>＋</Text>
              <Text style={styles.hint}>No image selected</Text>
            </View>
          )}

          <Pressable
            style={styles.uploadButton}
            onPress={pickImage}
            disabled={loading}
          >
            <Text style={styles.uploadButtonText}>
              {imageUri ? 'Change image' : 'Choose from device'}
            </Text>
          </Pressable>

          <Text style={styles.hint}>
            JPG, PNG, WEBP or GIF. Maximum size: 5 MB.
          </Text>
        </View>

        {field('Service name *', 'name', 'e.g. Deep home cleaning')}
        {field('Category *', 'category', 'e.g. Cleaning')}
        {field(
          'Description *',
          'description',
          'Describe what this service includes',
          { multiline: true },
        )}
        {field('Price *', 'price', 'Enter price', {
          keyboardType: 'decimal-pad',
        })}
        {field('Duration (minutes) *', 'duration_minutes', 'e.g. 60', {
          keyboardType: 'number-pad',
        })}

        {editing && (
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Service available</Text>
              <Text style={styles.hint}>
                Customers can book this service when enabled.
              </Text>
            </View>

            <Switch
              value={form.is_available}
              onValueChange={value => change('is_available', value)}
              trackColor={{ true: colors.primary }}
            />
          </View>
        )}

        <View style={styles.footer}>
          <PrimaryButton
            title={
              uploading
                ? 'Uploading image...'
                : loading
                  ? 'Saving...'
                  : editing
                    ? 'Save changes'
                    : 'Create service'
            }
            onPress={save}
            loading={loading || uploading}
            disabled={loading || uploading}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = colors => StyleSheet.create({
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  eyebrow: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.primaryDark,
    marginBottom: 8,
  },
  field: {
    marginTop: 17,
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 13,
    color: colors.text,
    fontSize: 12,
  },
  multiline: {
    minHeight: 95,
    textAlignVertical: 'top',
    paddingTop: 13,
  },
  imageSection: {
    marginTop: 22,
  },
  preview: {
    width: '100%',
    height: 190,
    borderRadius: 14,
    backgroundColor: colors.muted,
  },
  imagePlaceholder: {
    height: 150,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  imageIcon: {
    fontSize: 35,
    color: colors.primary,
    marginBottom: 5,
  },
  uploadButton: {
    marginTop: 12,
    backgroundColor: colors.primaryLight,
    borderRadius: 11,
    paddingVertical: 13,
    alignItems: 'center',
  },
  uploadButtonText: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: '800',
  },
  hint: {
    fontSize: 10,
    color: colors.secondaryText,
    marginTop: 7,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    backgroundColor: colors.surface,
    borderRadius: 13,
    padding: 13,
    borderWidth: 1,
    borderColor: colors.border,
  },
  footer: {
    marginTop: 25,
  },
});
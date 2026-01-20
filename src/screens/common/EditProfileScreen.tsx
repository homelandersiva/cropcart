/**
 * Edit Profile Screen
 * Clean implementation using controlled form state
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import * as Location from 'expo-location';
import { useAppDispatch, useAppSelector } from '../../store';
import { updateUserProfile } from '../../store/slices/authSlice';
import { Header, Button, Card, Loading } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';

interface FormData {
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  farmName: string;
  farmDescription: string;
}

interface FormErrors {
  name?: string;
  phone?: string;
  street?: string;
  city?: string;
  state?: string;
  pincode?: string;
  farmName?: string;
}

const EditProfileScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();

  const { user, isLoading: updateLoading } = useAppSelector((state) => state.auth);
  
  // Form state
  const [formData, setFormData] = useState<FormData>({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: 'Tamil Nadu',
    pincode: '',
    farmName: '',
    farmDescription: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isCapturingLocation, setIsCapturingLocation] = useState(false);
  const [capturedLocation, setCapturedLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const isFarmer = user?.role === 'farmer';

  // Initialize form with user data
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        street: user.address?.street || '',
        city: user.address?.city || '',
        state: user.address?.state || 'Tamil Nadu',
        pincode: user.address?.pincode || '',
        farmName: user.farmName || '',
        farmDescription: user.farmDescription || '',
      });

      if (user.location?.coordinates) {
        setCapturedLocation({
          longitude: user.location.coordinates[0],
          latitude: user.location.coordinates[1],
        });
      }
    }
  }, [user]);

  // Handle input change
  const handleChange = (field: keyof FormData) => (value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  // Capture GPS location
  const handleCaptureLocation = async () => {
    setIsCapturingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          t('location.enableTitle'),
          t('location.permissionDenied')
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setCapturedLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      Alert.alert(
        t('location.captured'),
        t('location.detected')
      );
    } catch (error) {
      Alert.alert(
        t('common.error'),
        t('location.failed')
      );
    } finally {
      setIsCapturingLocation(false);
    }
  };

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      newErrors.name = t('validation.minLength', { min: 2 });
    }

    if (!formData.phone.trim() || !/^[6-9]\d{9}$/.test(formData.phone.trim())) {
      newErrors.phone = t('validation.invalidPhone');
    }

    if (!formData.street.trim()) {
      newErrors.street = t('validation.required');
    }

    if (!formData.city.trim()) {
      newErrors.city = t('validation.required');
    }

    if (!formData.state.trim()) {
      newErrors.state = t('validation.required');
    }

    if (!formData.pincode.trim() || !/^\d{6}$/.test(formData.pincode.trim())) {
      newErrors.pincode = t('validation.invalidPincode');
    }

    if (isFarmer && !formData.farmName.trim()) {
      newErrors.farmName = t('validation.required');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const updateData: any = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        address: {
          street: formData.street.trim(),
          city: formData.city.trim(),
          state: formData.state.trim(),
          pincode: formData.pincode.trim(),
        },
      };

      if (isFarmer) {
        updateData.farmName = formData.farmName.trim();
        updateData.farmDescription = formData.farmDescription.trim();
      }

      if (capturedLocation) {
        updateData.location = {
          type: 'Point',
          coordinates: [capturedLocation.longitude, capturedLocation.latitude],
        };
      }

      await dispatch(updateUserProfile(updateData)).unwrap();

      Alert.alert(
        t('success.updated'),
        t('profile.profileUpdated'),
        [{ text: t('common.ok'), onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert(
        t('common.error'),
        error || t('errors.unknownError')
      );
    }
  };

  if (!user) {
    return <Loading fullScreen />;
  }

  return (
    <View style={styles.container}>
      <Header
        title={t('profile.editProfile')}
        showBack
        rightComponent={
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={updateLoading}
            style={[styles.saveButton, updateLoading && styles.saveButtonDisabled]}
          >
            <Text
              style={[
                styles.saveButtonText,
                updateLoading && styles.saveButtonTextDisabled,
              ]}
            >
              {t('common.save')}
            </Text>
          </TouchableOpacity>
        }
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Personal Information */}
          <Card style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="person-outline" size={20} color={Colors.primary[500]} />
              <Text style={styles.sectionTitle}>{t('profile.personalInfo')}</Text>
            </View>

            {/* Name Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>{t('auth.name')}</Text>
              <View style={[styles.inputWrapper, errors.name && styles.inputError]}>
                <Ionicons name="person-outline" size={20} color={Colors.neutral[400]} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={formData.name}
                  onChangeText={handleChange('name')}
                  placeholder={t('auth.name')}
                  placeholderTextColor={Colors.text.tertiary}
                  autoCapitalize="words"
                />
              </View>
              {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
            </View>

            {/* Phone Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>{t('auth.phone')}</Text>
              <View style={[styles.inputWrapper, errors.phone && styles.inputError]}>
                <Ionicons name="call-outline" size={20} color={Colors.neutral[400]} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={formData.phone}
                  onChangeText={handleChange('phone')}
                  placeholder="9876543210"
                  placeholderTextColor={Colors.text.tertiary}
                  keyboardType="phone-pad"
                  maxLength={10}
                />
              </View>
              {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
            </View>
          </Card>

          {/* Address Information */}
          <Card style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="location-outline" size={20} color={Colors.primary[500]} />
              <Text style={styles.sectionTitle}>{t('checkout.deliveryDetails')}</Text>
            </View>

            {/* Street Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>{t('checkout.street')}</Text>
              <View style={[styles.inputWrapper, errors.street && styles.inputError]}>
                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  value={formData.street}
                  onChangeText={handleChange('street')}
                  placeholder={t('checkout.street')}
                  placeholderTextColor={Colors.text.tertiary}
                  multiline
                  numberOfLines={2}
                  textAlignVertical="top"
                />
              </View>
              {errors.street && <Text style={styles.errorText}>{errors.street}</Text>}
            </View>

            <View style={styles.row}>
              {/* City Input */}
              <View style={styles.halfInput}>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>{t('checkout.city')}</Text>
                  <View style={[styles.inputWrapper, errors.city && styles.inputError]}>
                    <TextInput
                      style={styles.input}
                      value={formData.city}
                      onChangeText={handleChange('city')}
                      placeholder={t('checkout.city')}
                      placeholderTextColor={Colors.text.tertiary}
                    />
                  </View>
                  {errors.city && <Text style={styles.errorText}>{errors.city}</Text>}
                </View>
              </View>

              {/* Pincode Input */}
              <View style={styles.halfInput}>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>{t('checkout.pincode')}</Text>
                  <View style={[styles.inputWrapper, errors.pincode && styles.inputError]}>
                    <TextInput
                      style={styles.input}
                      value={formData.pincode}
                      onChangeText={handleChange('pincode')}
                      placeholder="600001"
                      placeholderTextColor={Colors.text.tertiary}
                      keyboardType="number-pad"
                      maxLength={6}
                    />
                  </View>
                  {errors.pincode && <Text style={styles.errorText}>{errors.pincode}</Text>}
                </View>
              </View>
            </View>

            {/* State Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>{t('checkout.state')}</Text>
              <View style={[styles.inputWrapper, errors.state && styles.inputError]}>
                <TextInput
                  style={styles.input}
                  value={formData.state}
                  onChangeText={handleChange('state')}
                  placeholder={t('checkout.state')}
                  placeholderTextColor={Colors.text.tertiary}
                />
              </View>
              {errors.state && <Text style={styles.errorText}>{errors.state}</Text>}
            </View>
          </Card>

          {/* GPS Location */}
          <Card style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="navigate-outline" size={20} color={Colors.primary[500]} />
              <Text style={styles.sectionTitle}>{t('location.gpsLocation')}</Text>
            </View>

            {capturedLocation ? (
              <View style={styles.locationCaptured}>
                <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
                <View style={styles.locationInfo}>
                  <Text style={styles.locationCapturedText}>{t('location.captured')}</Text>
                  <Text style={styles.locationCoords}>
                    {capturedLocation.latitude.toFixed(6)}, {capturedLocation.longitude.toFixed(6)}
                  </Text>
                </View>
              </View>
            ) : (
              <Text style={styles.noLocationText}>{t('location.notCaptured')}</Text>
            )}

            <Button
              title={
                isCapturingLocation
                  ? t('location.detecting')
                  : capturedLocation
                  ? t('location.updateLocation')
                  : t('location.useCurrentLocation')
              }
              onPress={handleCaptureLocation}
              loading={isCapturingLocation}
              variant="outline"
              leftIcon={<Ionicons name="locate-outline" size={20} color={Colors.primary[500]} />}
              style={styles.locationButton}
            />
          </Card>

          {/* Farm Information (Farmers only) */}
          {isFarmer && (
            <Card style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="leaf-outline" size={20} color={Colors.primary[500]} />
                <Text style={styles.sectionTitle}>{t('profile.farmInfo')}</Text>
              </View>

              {/* Farm Name Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>{t('profile.farmName')}</Text>
                <View style={[styles.inputWrapper, errors.farmName && styles.inputError]}>
                  <Ionicons name="business-outline" size={20} color={Colors.neutral[400]} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={formData.farmName}
                    onChangeText={handleChange('farmName')}
                    placeholder={t('profile.farmName')}
                    placeholderTextColor={Colors.text.tertiary}
                  />
                </View>
                {errors.farmName && <Text style={styles.errorText}>{errors.farmName}</Text>}
              </View>

              {/* Farm Description Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>{t('profile.farmDescription')}</Text>
                <View style={[styles.inputWrapper, styles.multilineWrapper]}>
                  <TextInput
                    style={[styles.input, styles.multilineInput]}
                    value={formData.farmDescription}
                    onChangeText={handleChange('farmDescription')}
                    placeholder={t('profile.farmDescription')}
                    placeholderTextColor={Colors.text.tertiary}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </View>
              </View>
            </Card>
          )}

          {/* Submit Button */}
          <Button
            title={t('common.save')}
            onPress={handleSubmit}
            loading={updateLoading}
            style={styles.submitButton}
          />

          <View style={styles.bottomPadding} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  saveButton: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.primary[50],
    borderRadius: BorderRadius.lg,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.primary[600],
  },
  saveButtonTextDisabled: {
    color: Colors.neutral[400],
  },
  section: {
    marginBottom: Spacing.base,
    padding: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.base,
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.text.primary,
    letterSpacing: -0.2,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.base,
  },
  halfInput: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: Spacing.base,
  },
  inputLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border.light,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.background.elevated,
    minHeight: 52,
    paddingHorizontal: Spacing.base,
  },
  inputError: {
    borderColor: Colors.error,
  },
  inputIcon: {
    marginRight: Spacing.md,
  },
  input: {
    flex: 1,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    paddingVertical: Spacing.md,
    fontWeight: '500',
  },
  multilineWrapper: {
    alignItems: 'flex-start',
    minHeight: 88,
  },
  multilineInput: {
    minHeight: 68,
    textAlignVertical: 'top',
  },
  errorText: {
    marginTop: Spacing.sm,
    fontSize: Typography.fontSize.sm,
    color: Colors.error,
    fontWeight: '500',
  },
  locationCaptured: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.base,
    padding: Spacing.base,
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.xl,
  },
  locationInfo: {
    flex: 1,
  },
  locationCapturedText: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.success,
  },
  locationCoords: {
    fontSize: Typography.fontSize.sm,
    color: Colors.success,
    marginTop: 4,
    fontWeight: '500',
  },
  noLocationText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginBottom: Spacing.base,
    fontWeight: '500',
  },
  locationButton: {
    marginTop: Spacing.sm,
  },
  textArea: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  submitButton: {
    marginTop: Spacing.lg,
  },
  bottomPadding: {
    height: Spacing.xl,
  },
});

export default EditProfileScreen;

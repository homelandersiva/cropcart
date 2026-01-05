/**
 * Register Screen
 * User registration with role selection (Farmer/Consumer only)
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useAppDispatch, useAppSelector } from '../../store';
import { registerUser, clearError } from '../../store/slices/authSlice';
import { Button, Input, LanguageSwitcher, Loading } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { AuthStackParamList } from '../../navigation/types';

type RegisterNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Register'>;

type UserRole = 'farmer' | 'consumer';

interface RegisterFormData {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  address: string;
}

const RegisterScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<RegisterNavigationProp>();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);

  const [selectedRole, setSelectedRole] = useState<UserRole>('consumer');
  const [location, setLocation] = useState<[number, number] | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      address: '',
    },
  });

  const password = watch('password');

  useEffect(() => {
    dispatch(clearError());
    requestLocation();
  }, [dispatch]);

  const requestLocation = async () => {
    setLocationLoading(true);
    setLocationError(null);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationError(t('location.permissionDenied'));
        setLocationLoading(false);
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setLocation([
        currentLocation.coords.longitude,
        currentLocation.coords.latitude,
      ]);
    } catch (err) {
      setLocationError(t('location.fetchError'));
    } finally {
      setLocationLoading(false);
    }
  };

  const onSubmit = async (data: RegisterFormData) => {
    if (!location) {
      setLocationError(t('location.required'));
      return;
    }

    dispatch(
      registerUser({
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        role: selectedRole,
        address: data.address,
        location: {
          type: 'Point',
          coordinates: location,
        },
      })
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <LanguageSwitcher compact />
        </View>

        {/* Title */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>{t('auth.registerTitle')}</Text>
          <Text style={styles.subtitle}>{t('auth.registerSubtitle')}</Text>
        </View>

        {/* Role Selection */}
        <View style={styles.roleSection}>
          <Text style={styles.roleLabel}>{t('auth.selectRole')}</Text>
          <View style={styles.roleContainer}>
            <TouchableOpacity
              style={[
                styles.roleCard,
                selectedRole === 'farmer' && styles.roleCardActive,
              ]}
              onPress={() => setSelectedRole('farmer')}
              accessibilityRole="radio"
              accessibilityState={{ selected: selectedRole === 'farmer' }}
            >
              <View style={[styles.roleIcon, selectedRole === 'farmer' && styles.roleIconActive]}>
                <Text style={styles.roleIconText}>🧑‍🌾</Text>
              </View>
              <Text style={[styles.roleText, selectedRole === 'farmer' && styles.roleTextActive]}>
                {t('auth.farmer')}
              </Text>
              {selectedRole === 'farmer' && (
                <View style={styles.roleCheck}>
                  <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.roleCard,
                selectedRole === 'consumer' && styles.roleCardActive,
              ]}
              onPress={() => setSelectedRole('consumer')}
              accessibilityRole="radio"
              accessibilityState={{ selected: selectedRole === 'consumer' }}
            >
              <View style={[styles.roleIcon, selectedRole === 'consumer' && styles.roleIconActive]}>
                <Text style={styles.roleIconText}>🛒</Text>
              </View>
              <Text style={[styles.roleText, selectedRole === 'consumer' && styles.roleTextActive]}>
                {t('auth.consumer')}
              </Text>
              {selectedRole === 'consumer' && (
                <View style={styles.roleCheck}>
                  <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Error Message */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Registration Form */}
        <View style={styles.formSection}>
          {/* Name */}
          <Controller
            control={control}
            name="name"
            rules={{
              required: t('validation.nameRequired'),
              minLength: {
                value: 2,
                message: t('validation.nameMinLength'),
              },
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={t('auth.name')}
                placeholder={t('auth.namePlaceholder')}
                leftIcon="person-outline"
                autoCapitalize="words"
                autoComplete="name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.name?.message}
                required
              />
            )}
          />

          {/* Email */}
          <Controller
            control={control}
            name="email"
            rules={{
              required: t('validation.emailRequired'),
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: t('validation.emailInvalid'),
              },
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={t('auth.email')}
                placeholder={t('auth.emailPlaceholder')}
                leftIcon="mail-outline"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
                required
              />
            )}
          />

          {/* Phone */}
          <Controller
            control={control}
            name="phone"
            rules={{
              required: t('validation.phoneRequired'),
              pattern: {
                value: /^[0-9]{10}$/,
                message: t('validation.phoneInvalid'),
              },
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={t('auth.phone')}
                placeholder={t('auth.phonePlaceholder')}
                leftIcon="call-outline"
                keyboardType="phone-pad"
                maxLength={10}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.phone?.message}
                required
              />
            )}
          />

          {/* Address */}
          <Controller
            control={control}
            name="address"
            rules={{
              required: t('validation.addressRequired'),
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={t('auth.address')}
                placeholder={t('auth.addressPlaceholder')}
                leftIcon="location-outline"
                multiline
                numberOfLines={2}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.address?.message}
                required
              />
            )}
          />

          {/* Location Status */}
          <View style={styles.locationSection}>
            <View style={styles.locationHeader}>
              <Ionicons
                name={location ? 'checkmark-circle' : 'location-outline'}
                size={20}
                color={location ? Colors.success : Colors.textMuted}
              />
              <Text style={styles.locationLabel}>{t('location.gpsLocation')}</Text>
            </View>
            {locationLoading ? (
              <Loading size="small" message={t('location.fetching')} />
            ) : location ? (
              <Text style={styles.locationSuccess}>{t('location.captured')}</Text>
            ) : (
              <View>
                {locationError && (
                  <Text style={styles.locationErrorText}>{locationError}</Text>
                )}
                <Button
                  title={t('location.enable')}
                  variant="outline"
                  size="small"
                  onPress={requestLocation}
                  style={styles.locationButton}
                />
              </View>
            )}
          </View>

          {/* Password */}
          <Controller
            control={control}
            name="password"
            rules={{
              required: t('validation.passwordRequired'),
              minLength: {
                value: 6,
                message: t('validation.passwordMinLength'),
              },
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={t('auth.password')}
                placeholder={t('auth.passwordPlaceholder')}
                leftIcon="lock-closed-outline"
                secureTextEntry
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                required
              />
            )}
          />

          {/* Confirm Password */}
          <Controller
            control={control}
            name="confirmPassword"
            rules={{
              required: t('validation.confirmPasswordRequired'),
              validate: (value) =>
                value === password || t('validation.passwordMismatch'),
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={t('auth.confirmPassword')}
                placeholder={t('auth.confirmPasswordPlaceholder')}
                leftIcon="lock-closed-outline"
                secureTextEntry
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.confirmPassword?.message}
                required
              />
            )}
          />

          {/* Register Button */}
          <Button
            title={t('auth.register')}
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            fullWidth
            style={styles.registerButton}
          />

          {/* Login Link */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>{t('auth.haveAccount')}</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              accessibilityRole="link"
            >
              <Text style={styles.loginLink}>{t('auth.login')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.small,
  },
  titleSection: {
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
  },
  roleSection: {
    marginBottom: Spacing.lg,
  },
  roleLabel: {
    fontSize: Typography.fontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  roleContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  roleCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.large,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    ...Shadows.small,
  },
  roleCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  roleIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  roleIconActive: {
    backgroundColor: Colors.white,
  },
  roleIconText: {
    fontSize: 28,
  },
  roleText: {
    fontSize: Typography.fontSize.md,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  roleTextActive: {
    color: Colors.primary,
  },
  roleCheck: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    borderRadius: BorderRadius.medium,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  errorText: {
    color: Colors.error,
    fontSize: Typography.fontSize.sm,
    textAlign: 'center',
  },
  formSection: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    ...Shadows.medium,
  },
  locationSection: {
    marginBottom: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.medium,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  locationLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '500',
    color: Colors.textSecondary,
    marginLeft: Spacing.xs,
  },
  locationSuccess: {
    fontSize: Typography.fontSize.sm,
    color: Colors.success,
  },
  locationErrorText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.error,
    marginBottom: Spacing.xs,
  },
  locationButton: {
    marginTop: Spacing.xs,
  },
  registerButton: {
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    color: Colors.textSecondary,
    fontSize: Typography.fontSize.md,
  },
  loginLink: {
    color: Colors.primary,
    fontSize: Typography.fontSize.md,
    fontWeight: '600',
    marginLeft: Spacing.xs,
  },
});

export default RegisterScreen;

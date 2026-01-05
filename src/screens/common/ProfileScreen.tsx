/**
 * Common Profile Screen
 * Shared between consumer/farmer
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import { useAppDispatch, useAppSelector } from '../../store';
import { logoutUser } from '../../store/slices/authSlice';
import { Button, Header } from '../../components/ui';
import { Colors, Spacing, Typography } from '../../theme';

const ProfileScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { user, isLoading } = useAppSelector((state) => state.auth);

  return (
    <View style={styles.container}>
      <Header title={t('nav.profile')} />

      <View style={styles.content}>
        <Text style={styles.name}>{user?.name || t('profile.guest', { defaultValue: 'User' })}</Text>
        <Text style={styles.meta}>{user?.email || ''}</Text>
        <Text style={styles.meta}>{user?.role ? String(user.role).toUpperCase() : ''}</Text>

        <View style={styles.actions}>
          <Button
            title={t('profile.editProfile', { defaultValue: 'Edit Profile' })}
            variant="outline"
            fullWidth
            onPress={() => navigation.navigate('EditProfile')}
          />
          <View style={styles.spacer} />
          <Button
            title={t('auth.logout', { defaultValue: 'Logout' })}
            variant="danger"
            fullWidth
            loading={isLoading}
            onPress={() => dispatch(logoutUser())}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
  },
  name: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  meta: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  actions: {
    marginTop: Spacing.lg,
  },
  spacer: {
    height: Spacing.sm,
  },
});

export default ProfileScreen;

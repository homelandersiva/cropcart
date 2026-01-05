/**
 * Common Edit Profile Screen
 * Minimal placeholder to unblock navigation
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Header } from '../../components/ui';
import { Colors, Spacing, Typography } from '../../theme';

const EditProfileScreen: React.FC = () => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Header title={t('profile.editProfile', { defaultValue: 'Edit Profile' })} showBack />

      <View style={styles.content}>
        <Text style={styles.text}>This screen is a placeholder for editing profile.</Text>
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
  text: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
  },
});

export default EditProfileScreen;

/**
 * Admin Edit User Screen
 * Minimal placeholder screen
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import { Header } from '../../components/ui';
import { Colors, Spacing, Typography } from '../../theme';

const EditUserScreen: React.FC = () => {
  const { t } = useTranslation();
  const route = useRoute<any>();
  const userId: string | undefined = route.params?.userId;

  return (
    <View style={styles.container}>
      <Header title={t('admin.editUser') || 'Edit User'} showBack />
      <View style={styles.content}>
        <Text style={styles.text}>User ID: {userId || 'N/A'}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: Colors.background.secondary,
  },
  content: { 
    padding: Spacing.lg,
  },
  text: { 
    fontSize: Typography.fontSize.lg, 
    color: Colors.text.secondary,
    fontWeight: '500',
    letterSpacing: -0.2,
  },
});

export default EditUserScreen;

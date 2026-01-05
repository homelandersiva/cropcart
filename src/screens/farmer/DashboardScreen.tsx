/**
 * Farmer Dashboard Screen
 * Minimal placeholder screen
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Header } from '../../components/ui';
import { Colors, Spacing, Typography } from '../../theme';

const DashboardScreen: React.FC = () => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Header title={t('nav.dashboard')} />
      <View style={styles.content}>
        <Text style={styles.text}>Farmer dashboard (placeholder)</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg },
  text: { fontSize: Typography.fontSize.md, color: Colors.textSecondary },
});

export default DashboardScreen;

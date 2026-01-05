/**
 * Farmer Add Product Screen
 * Minimal placeholder screen
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Header } from '../../components/ui';
import { Colors, Spacing, Typography } from '../../theme';

const AddProductScreen: React.FC = () => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Header title={t('products.addProduct') || 'Add Product'} showBack />
      <View style={styles.content}>
        <Text style={styles.text}>Add product form (placeholder)</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg },
  text: { fontSize: Typography.fontSize.md, color: Colors.textSecondary },
});

export default AddProductScreen;

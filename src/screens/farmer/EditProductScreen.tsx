/**
 * Farmer Edit Product Screen
 * Minimal placeholder screen
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import { Header } from '../../components/ui';
import { Colors, Spacing, Typography } from '../../theme';

const EditProductScreen: React.FC = () => {
  const { t } = useTranslation();
  const route = useRoute<any>();
  const productId: string | undefined = route.params?.productId;

  return (
    <View style={styles.container}>
      <Header title={t('products.editProduct') || 'Edit Product'} showBack />
      <View style={styles.content}>
        <Text style={styles.text}>Edit product (placeholder)</Text>
        <Text style={styles.text}>Product ID: {productId || 'N/A'}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg },
  text: { fontSize: Typography.fontSize.md, color: Colors.textSecondary, marginBottom: 6 },
});

export default EditProductScreen;

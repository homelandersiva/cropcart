/**
 * Farmer Products Screen
 * Minimal placeholder screen
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import { Button, Header } from '../../components/ui';
import { Colors, Spacing, Typography } from '../../theme';

const ProductsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();

  return (
    <View style={styles.container}>
      <Header title={t('nav.myProducts') || t('nav.products')} />

      <View style={styles.content}>
        <Text style={styles.text}>Farmer products list (placeholder)</Text>
        <View style={styles.spacer} />
        <Button
          title={t('products.addProduct') || 'Add Product'}
          fullWidth
          onPress={() => navigation.navigate('AddProduct')}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg },
  text: { fontSize: Typography.fontSize.md, color: Colors.textSecondary },
  spacer: { height: Spacing.md },
});

export default ProductsScreen;

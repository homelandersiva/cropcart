/**
 * Farmer Products Screen
 * List all farmer's products with management options
 */

import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Image,
  Alert,
  Switch,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../../store';
import { fetchFarmerProducts, deleteProduct, updateProduct } from '../../store/slices/productsSlice';
import { Header, Button, Card, Badge, EmptyState, Loading } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { FarmerStackParamList } from '../../navigation/types';
import { Product } from '../../api';

type ProductsNavigationProp = NativeStackNavigationProp<FarmerStackParamList>;

const ProductsScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<ProductsNavigationProp>();
  const dispatch = useAppDispatch();
  
  const { farmerProducts, farmerLoading, farmerError } = useAppSelector((state) => state.products);
  const isEnglish = i18n.language === 'en';

  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');

  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [])
  );

  const loadProducts = () => {
    dispatch(fetchFarmerProducts({ limit: 100 }));
  };

  const filteredProducts = farmerProducts.filter(product => {
    if (filter === 'active') return product.isActive;
    if (filter === 'inactive') return !product.isActive;
    return true;
  });

  const handleDeleteProduct = (product: Product) => {
    const productName = isEnglish ? product.name_en : product.name_ta;
    Alert.alert(
      t('common.confirm'),
      t('products.confirmDelete'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(deleteProduct(product._id)).unwrap();
              Alert.alert(t('success.deleted'), t('products.productDeleted'));
            } catch (error: any) {
              Alert.alert(t('common.error'), error || 'Failed to delete product');
            }
          },
        },
      ]
    );
  };

  const handleToggleActive = async (product: Product) => {
    try {
      await dispatch(updateProduct({
        id: product._id,
        data: { isActive: !product.isActive } as any,
      })).unwrap();
    } catch (error: any) {
      Alert.alert(t('common.error'), error || 'Failed to update product');
    }
  };

  const formatPrice = (price: number) => `₹${price.toFixed(0)}`;

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      vegetables: Colors.success,
      fruits: '#FF9800',
      grains: '#795548',
      dairy: '#2196F3',
      spices: '#E91E63',
      pulses: '#9C27B0',
      others: Colors.neutral[500],
    };
    return colors[category] || Colors.neutral[500];
  };

  const renderFilterTab = (value: 'all' | 'active' | 'inactive', label: string, count: number) => (
    <TouchableOpacity
      style={[styles.filterTab, filter === value && styles.filterTabActive]}
      onPress={() => setFilter(value)}
    >
      <Text style={[styles.filterTabText, filter === value && styles.filterTabTextActive]}>
        {label}
      </Text>
      <View style={[styles.filterBadge, filter === value && styles.filterBadgeActive]}>
        <Text style={[styles.filterBadgeText, filter === value && styles.filterBadgeTextActive]}>
          {count}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderProduct = ({ item }: { item: Product }) => {
    const productName = isEnglish ? item.name_en : item.name_ta;
    const description = isEnglish ? item.description_en : item.description_ta;

    return (
      <Card variant="elevated" padding="medium" style={styles.productCard}>
        <View style={styles.productRow}>
          <Image
            source={{ uri: item.imageUrl || 'https://via.placeholder.com/80' }}
            style={styles.productImage}
          />
          <View style={styles.productInfo}>
            <View style={styles.productHeader}>
              <Text style={styles.productName} numberOfLines={1}>{productName}</Text>
              <Switch
                value={item.isActive}
                onValueChange={() => handleToggleActive(item)}
                trackColor={{ false: Colors.neutral[300], true: Colors.primary[200] }}
                thumbColor={item.isActive ? Colors.primary[500] : Colors.neutral[400]}
              />
            </View>
            <Text style={styles.productDescription} numberOfLines={1}>
              {description || 'No description'}
            </Text>
            <View style={styles.productMeta}>
              <Badge 
                label={t(`products.categories.${item.category}`)} 
                variant="secondary"
                size="small"
              />
              <Text style={styles.productPrice}>
                {formatPrice(item.price)}/{item.unit}
              </Text>
            </View>
            <View style={styles.stockRow}>
              <View style={styles.stockInfo}>
                <Ionicons 
                  name="cube-outline" 
                  size={14} 
                  color={item.stock < 10 ? Colors.warning : Colors.text.tertiary} 
                />
                <Text style={[
                  styles.stockText,
                  item.stock < 10 && styles.lowStockText
                ]}>
                  {t('products.stock')}: {item.stock} {item.unit}
                </Text>
              </View>
              {item.isOrganic && (
                <Badge label={t('products.organic')} variant="success" size="small" />
              )}
            </View>
          </View>
        </View>
        
        <View style={styles.productActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.editButton]}
            onPress={() => navigation.navigate('EditProduct', { productId: item._id })}
          >
            <Ionicons name="pencil-outline" size={18} color={Colors.primary[600]} />
            <Text style={styles.editButtonText}>{t('common.edit')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDeleteProduct(item)}
          >
            <Ionicons name="trash-outline" size={18} color={Colors.error} />
            <Text style={styles.deleteButtonText}>{t('common.delete')}</Text>
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  const renderEmpty = () => (
    <EmptyState
      icon="leaf-outline"
      title={t('farmer.noProducts')}
      message={t('farmer.addFirstProduct')}
      actionLabel={t('products.addProduct')}
      onAction={() => navigation.navigate('AddProduct')}
    />
  );

  const allCount = farmerProducts.length;
  const activeCount = farmerProducts.filter(p => p.isActive).length;
  const inactiveCount = farmerProducts.filter(p => !p.isActive).length;

  return (
    <View style={styles.container}>
      <Header 
        title={t('nav.myProducts')} 
        rightComponent={
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => navigation.navigate('AddProduct')}
          >
            <Ionicons name="add" size={24} color={Colors.primary[500]} />
          </TouchableOpacity>
        }
      />

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {renderFilterTab('all', t('common.all') || 'All', allCount)}
        {renderFilterTab('active', t('products.available'), activeCount)}
        {renderFilterTab('inactive', t('products.inactive') || 'Inactive', inactiveCount)}
      </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item._id}
        renderItem={renderProduct}
        ListEmptyComponent={!farmerLoading ? renderEmpty : null}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={farmerLoading}
            onRefresh={loadProducts}
            colors={[Colors.primary[500]]}
            tintColor={Colors.primary[500]}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Add Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddProduct')}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color={Colors.text.inverse} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  addButton: {
    padding: Spacing.sm,
    backgroundColor: Colors.background.elevated,
    borderRadius: BorderRadius.lg,
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.background.elevated,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    marginRight: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.neutral[100],
  },
  filterTabActive: {
    backgroundColor: Colors.primary[50],
  },
  filterTabText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
  filterTabTextActive: {
    color: Colors.primary[600],
  },
  filterBadge: {
    backgroundColor: Colors.neutral[300],
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    marginLeft: Spacing.sm,
  },
  filterBadgeActive: {
    backgroundColor: Colors.primary[500],
  },
  filterBadgeText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.primary,
    fontWeight: '700',
  },
  filterBadgeTextActive: {
    color: Colors.text.inverse,
  },
  listContent: {
    flexGrow: 1,
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  productCard: {
    marginBottom: Spacing.base,
  },
  productRow: {
    flexDirection: 'row',
  },
  productImage: {
    width: 88,
    height: 88,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.neutral[100],
  },
  productInfo: {
    flex: 1,
    marginLeft: Spacing.base,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productName: {
    flex: 1,
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.text.primary,
    marginRight: Spacing.sm,
    letterSpacing: -0.2,
  },
  productDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginTop: 4,
    fontWeight: '500',
  },
  productMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
    gap: Spacing.sm,
  },
  productPrice: {
    fontSize: Typography.fontSize.base,
    fontWeight: '800',
    color: Colors.primary[600],
    letterSpacing: -0.2,
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
  },
  stockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stockText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    fontWeight: '500',
  },
  lowStockText: {
    color: Colors.warning,
    fontWeight: '600',
  },
  productActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: Spacing.base,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    gap: Spacing.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    borderRadius: BorderRadius.lg,
    gap: 6,
  },
  editButton: {
    backgroundColor: Colors.primary[50],
  },
  editButtonText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[600],
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: Colors.errorLight,
  },
  deleteButtonText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.error,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: Spacing.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.lg,
  },
});

export default ProductsScreen;

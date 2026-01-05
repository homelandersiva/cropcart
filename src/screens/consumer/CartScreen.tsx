/**
 * Consumer Cart Screen
 * Shopping cart with quantity controls
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  removeFromCart,
  incrementQuantity,
  decrementQuantity,
  clearCart,
} from '../../store/slices/cartSlice';
import { Header, Button, Card, EmptyState } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { ConsumerStackParamList } from '../../navigation/types';

type CartNavigationProp = NativeStackNavigationProp<ConsumerStackParamList>;

const CartScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<CartNavigationProp>();
  const dispatch = useAppDispatch();
  
  const { items, totalItems, totalAmount } = useAppSelector((state) => state.cart);
  const isEnglish = i18n.language === 'en';

  const handleCheckout = () => {
    navigation.navigate('Checkout');
  };

  const formatPrice = (price: number) => {
    return `₹${price.toFixed(0)}`;
  };

  const renderCartItem = ({ item }: { item: typeof items[0] }) => {
    const productName = isEnglish ? item.product.name_en : item.product.name_ta;

    return (
      <Card variant="elevated" padding="medium" style={styles.cartItem}>
        <View style={styles.itemRow}>
          <Image
            source={{ uri: item.product.image }}
            style={styles.itemImage}
          />
          <View style={styles.itemDetails}>
            <Text style={styles.itemName} numberOfLines={2}>
              {productName}
            </Text>
            <Text style={styles.itemPrice}>
              {formatPrice(item.product.price)}/{item.product.unit}
            </Text>
            {item.product.farmer && (
              <Text style={styles.farmerName}>{item.product.farmer.name}</Text>
            )}
          </View>
        </View>
        
        <View style={styles.itemFooter}>
          <View style={styles.quantityControls}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => dispatch(decrementQuantity(item.product._id))}
              accessibilityLabel="Decrease quantity"
            >
              <Ionicons name="remove" size={18} color={Colors.primary} />
            </TouchableOpacity>
            <Text style={styles.quantity}>{item.quantity}</Text>
            <TouchableOpacity
              style={[
                styles.quantityButton,
                item.quantity >= item.product.stock && styles.quantityButtonDisabled,
              ]}
              onPress={() => dispatch(incrementQuantity(item.product._id))}
              disabled={item.quantity >= item.product.stock}
              accessibilityLabel="Increase quantity"
            >
              <Ionicons
                name="add"
                size={18}
                color={item.quantity >= item.product.stock ? Colors.disabled : Colors.primary}
              />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.itemTotal}>
            {formatPrice(item.product.price * item.quantity)}
          </Text>
          
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => dispatch(removeFromCart(item.product._id))}
            accessibilityLabel="Remove from cart"
          >
            <Ionicons name="trash-outline" size={20} color={Colors.error} />
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  const renderEmpty = () => (
    <EmptyState
      icon="cart-outline"
      title={t('cart.emptyTitle')}
      message={t('cart.emptyMessage')}
      actionLabel={t('cart.browseCta')}
      onAction={() => navigation.navigate('ConsumerTabs', { screen: 'Home' })}
    />
  );

  const renderFooter = () => {
    if (items.length === 0) return null;

    return (
      <View style={styles.footer}>
        {/* Clear Cart Button */}
        <TouchableOpacity
          style={styles.clearButton}
          onPress={() => dispatch(clearCart())}
        >
          <Ionicons name="trash-outline" size={16} color={Colors.error} />
          <Text style={styles.clearButtonText}>{t('cart.clear')}</Text>
        </TouchableOpacity>

        {/* Summary Card */}
        <Card variant="elevated" padding="medium" style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>{t('cart.subtotal')}</Text>
            <Text style={styles.summaryValue}>{formatPrice(totalAmount)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>{t('cart.delivery')}</Text>
            <Text style={styles.deliveryFree}>{t('cart.free')}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>{t('cart.total')}</Text>
            <Text style={styles.totalValue}>{formatPrice(totalAmount)}</Text>
          </View>
        </Card>

        {/* Checkout Button */}
        <Button
          title={t('cart.checkout')}
          onPress={handleCheckout}
          fullWidth
          style={styles.checkoutButton}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header title={t('cart.title')} />
      
      <FlatList
        data={items}
        keyExtractor={(item) => item.product._id}
        renderItem={renderCartItem}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  listContent: {
    flexGrow: 1,
    padding: Spacing.md,
  },
  cartItem: {
    marginBottom: Spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.medium,
    backgroundColor: Colors.backgroundSecondary,
  },
  itemDetails: {
    flex: 1,
    marginLeft: Spacing.md,
    justifyContent: 'center',
  },
  itemName: {
    fontSize: Typography.fontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary,
    fontWeight: '600',
  },
  farmerName: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textMuted,
    marginTop: 4,
  },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
    marginTop: Spacing.xs,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.medium,
    padding: 4,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.small,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonDisabled: {
    backgroundColor: Colors.backgroundSecondary,
  },
  quantity: {
    fontSize: Typography.fontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    minWidth: 32,
    textAlign: 'center',
  },
  itemTotal: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  removeButton: {
    padding: Spacing.xs,
  },
  footer: {
    marginTop: Spacing.md,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.sm,
    marginBottom: Spacing.md,
  },
  clearButtonText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.error,
    marginLeft: Spacing.xs,
    fontWeight: '500',
  },
  summaryCard: {
    marginBottom: Spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  summaryLabel: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  deliveryFree: {
    fontSize: Typography.fontSize.md,
    color: Colors.success,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },
  totalLabel: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  totalValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '700',
    color: Colors.primary,
  },
  checkoutButton: {
    marginBottom: Spacing.lg,
  },
});

export default CartScreen;

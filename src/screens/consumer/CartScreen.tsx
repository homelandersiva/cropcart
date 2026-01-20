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
            source={{ uri: item.product.imageUrl || 'https://via.placeholder.com/100?text=No+Image' }}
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
              <Ionicons name="remove" size={18} color={Colors.primary[500]} />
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
    backgroundColor: Colors.background.secondary,
  },
  listContent: {
    flexGrow: 1,
    padding: Spacing.lg,
  },
  cartItem: {
    marginBottom: Spacing.base,
  },
  itemRow: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  itemImage: {
    width: 88,
    height: 88,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.neutral[100],
  },
  itemDetails: {
    flex: 1,
    marginLeft: Spacing.base,
    justifyContent: 'center',
  },
  itemName: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
    letterSpacing: -0.2,
  },
  itemPrice: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[600],
    fontWeight: '600',
  },
  farmerName: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginTop: Spacing.xs,
    fontWeight: '500',
  },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    paddingTop: Spacing.md,
    marginTop: Spacing.xs,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.xl,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.background.elevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonDisabled: {
    backgroundColor: Colors.neutral[100],
  },
  quantity: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.text.primary,
    minWidth: 36,
    textAlign: 'center',
  },
  itemTotal: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    letterSpacing: -0.3,
  },
  removeButton: {
    padding: Spacing.sm,
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.lg,
  },
  footer: {
    marginTop: Spacing.base,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    marginBottom: Spacing.base,
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.xl,
  },
  clearButtonText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.error,
    marginLeft: Spacing.sm,
    fontWeight: '600',
  },
  summaryCard: {
    marginBottom: Spacing.base,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  summaryLabel: {
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  deliveryFree: {
    fontSize: Typography.fontSize.base,
    color: Colors.success,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border.light,
    marginVertical: Spacing.md,
  },
  totalLabel: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  totalValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '800',
    color: Colors.primary[600],
    letterSpacing: -0.5,
  },
  checkoutButton: {
    marginBottom: Spacing.xl,
  },
});

export default CartScreen;

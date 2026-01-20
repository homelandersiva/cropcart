/**
 * Checkout Screen
 * Review order and place it with proper address form
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../../store';
import { createOrder, clearLastCreatedOrder } from '../../store/slices/ordersSlice';
import { clearCart } from '../../store/slices/cartSlice';
import { Header, Button, Card, Input, Loading } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';
import { ConsumerStackParamList } from '../../navigation/types';

type CheckoutNavigationProp = NativeStackNavigationProp<ConsumerStackParamList>;

interface CheckoutFormData {
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
}

const PAYMENT_METHODS = [
  { value: 'cod', label: 'Cash on Delivery', icon: 'cash-outline' },
  { value: 'upi', label: 'UPI Payment', icon: 'phone-portrait-outline' },
];

const CheckoutScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<CheckoutNavigationProp>();
  const dispatch = useAppDispatch();
  
  const { items, totalAmount } = useAppSelector((state) => state.cart);
  const { user } = useAppSelector((state) => state.auth);
  const { userLocation } = useAppSelector((state) => state.ui);
  const { createLoading } = useAppSelector((state) => state.orders);
  const isEnglish = i18n.language === 'en';

  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'upi'>('cod');

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      street: user?.address?.street || '',
      city: user?.address?.city || 'Chennai',
      state: user?.address?.state || 'Tamil Nadu',
      pincode: user?.address?.pincode || '',
      notes: '',
    },
  });

  const formatPrice = (price: number) => {
    return `₹${price.toFixed(0)}`;
  };

  const deliveryCharges = 0; // Free delivery
  const grandTotal = totalAmount + deliveryCharges;

  const onSubmit = async (data: CheckoutFormData) => {
    const orderItems = items.map((item) => ({
      productId: item.product._id,
      quantity: item.quantity,
    }));

    try {
      await dispatch(
        createOrder({
          items: orderItems,
          deliveryAddress: {
            name: data.name.trim(),
            phone: data.phone.trim(),
            street: data.street.trim(),
            city: data.city.trim(),
            state: data.state.trim(),
            pincode: data.pincode.trim(),
            location: userLocation ? {
              type: 'Point',
              coordinates: [userLocation.longitude, userLocation.latitude],
            } : undefined,
          },
          paymentMethod,
          notes: data.notes.trim() || undefined,
        })
      ).unwrap();

      // Clear cart after successful order
      dispatch(clearCart());

      // Show success and navigate
      Alert.alert(
        t('checkout.successTitle') || 'Order Placed!',
        t('checkout.successMessage') || 'Your order has been placed successfully.',
        [
          {
            text: t('common.ok'),
            onPress: () => {
              dispatch(clearLastCreatedOrder());
              navigation.navigate('ConsumerTabs', { screen: 'Orders' });
            },
          },
        ]
      );
    } catch (error: any) {
      Alert.alert(
        t('checkout.errorTitle') || 'Order Failed',
        error || t('checkout.errorMessage') || 'Failed to place order. Please try again.'
      );
    }
  };

  if (items.length === 0) {
    return (
      <View style={styles.container}>
        <Header title={t('checkout.title')} showBack />
        <View style={styles.emptyContainer}>
          <Ionicons name="cart-outline" size={64} color={Colors.neutral[300]} />
          <Text style={styles.emptyText}>{t('checkout.emptyCart') || 'Your cart is empty'}</Text>
          <Button
            title={t('cart.browseCta') || 'Browse Products'}
            onPress={() => navigation.navigate('ConsumerTabs', { screen: 'Home' })}
            style={styles.browseButton}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title={t('checkout.title')} showBack />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Order Summary */}
          <Card variant="elevated" padding="medium" style={styles.section}>
            <Text style={styles.sectionTitle}>{t('checkout.orderSummary')}</Text>
            
            {items.map((item) => (
              <View key={item.product._id} style={styles.orderItem}>
                <View style={styles.orderItemInfo}>
                  <Text style={styles.orderItemName} numberOfLines={1}>
                    {isEnglish ? item.product.name_en : item.product.name_ta}
                  </Text>
                  <Text style={styles.orderItemQty}>
                    x{item.quantity} {item.product.unit}
                  </Text>
                </View>
                <Text style={styles.orderItemPrice}>
                  {formatPrice(item.product.price * item.quantity)}
                </Text>
              </View>
            ))}
            
            <View style={styles.divider} />
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('cart.subtotal')}</Text>
              <Text style={styles.summaryValue}>{formatPrice(totalAmount)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('cart.delivery') || 'Delivery'}</Text>
              <Text style={styles.deliveryFree}>{t('cart.free') || 'FREE'}</Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>{t('cart.total')}</Text>
              <Text style={styles.totalValue}>{formatPrice(grandTotal)}</Text>
            </View>
          </Card>

          {/* Delivery Address */}
          <Card variant="elevated" padding="medium" style={styles.section}>
            <Text style={styles.sectionTitle}>{t('checkout.deliveryDetails')}</Text>
            
            <Controller
              control={control}
              name="name"
              rules={{ required: t('validation.required') }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={t('checkout.name')}
                  placeholder="Full Name"
                  leftIcon="person-outline"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.name?.message}
                />
              )}
            />
            
            <Controller
              control={control}
              name="phone"
              rules={{ 
                required: t('validation.required'),
                pattern: { value: /^[6-9]\d{9}$/, message: t('validation.invalidPhone') }
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={t('checkout.phone')}
                  placeholder="10-digit mobile number"
                  leftIcon="call-outline"
                  keyboardType="phone-pad"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.phone?.message}
                  containerStyle={styles.inputMargin}
                />
              )}
            />
            
            <Controller
              control={control}
              name="street"
              rules={{ required: t('validation.required') }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={t('checkout.street')}
                  placeholder="House No, Street, Landmark"
                  leftIcon="location-outline"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  multiline
                  numberOfLines={2}
                  error={errors.street?.message}
                  containerStyle={styles.inputMargin}
                />
              )}
            />
            
            <View style={styles.rowInputs}>
              <View style={styles.halfInput}>
                <Controller
                  control={control}
                  name="city"
                  rules={{ required: t('validation.required') }}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label={t('checkout.city')}
                      placeholder="City"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.city?.message}
                    />
                  )}
                />
              </View>
              <View style={styles.halfInput}>
                <Controller
                  control={control}
                  name="pincode"
                  rules={{ 
                    required: t('validation.required'),
                    pattern: { value: /^\d{6}$/, message: t('validation.invalidPincode') }
                  }}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label={t('checkout.pincode')}
                      placeholder="6-digit"
                      keyboardType="number-pad"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.pincode?.message}
                    />
                  )}
                />
              </View>
            </View>
            
            <Controller
              control={control}
              name="state"
              rules={{ required: t('validation.required') }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={t('checkout.state')}
                  placeholder="State"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.state?.message}
                  containerStyle={styles.inputMargin}
                />
              )}
            />
          </Card>

          {/* Payment Method */}
          <Card variant="elevated" padding="medium" style={styles.section}>
            <Text style={styles.sectionTitle}>{t('checkout.selectPayment')}</Text>
            
            {PAYMENT_METHODS.map((method) => (
              <TouchableOpacity
                key={method.value}
                style={[
                  styles.paymentOption,
                  paymentMethod === method.value && styles.paymentOptionActive,
                ]}
                onPress={() => setPaymentMethod(method.value as 'cod' | 'upi')}
              >
                <View style={styles.paymentOptionLeft}>
                  <View style={[
                    styles.radioCircle,
                    paymentMethod === method.value && styles.radioCircleActive,
                  ]}>
                    {paymentMethod === method.value && (
                      <View style={styles.radioInner} />
                    )}
                  </View>
                  <Ionicons 
                    name={method.icon as any} 
                    size={24} 
                    color={paymentMethod === method.value ? Colors.primary[500] : Colors.text.tertiary} 
                  />
                  <Text style={[
                    styles.paymentLabel,
                    paymentMethod === method.value && styles.paymentLabelActive,
                  ]}>
                    {t(`orders.payment.${method.value}`) || method.label}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </Card>

          {/* Order Notes */}
          <Card variant="elevated" padding="medium" style={styles.section}>
            <Text style={styles.sectionTitle}>{t('checkout.notes')}</Text>
            
            <Controller
              control={control}
              name="notes"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder={t('checkout.notesPlaceholder')}
                  leftIcon="document-text-outline"
                  multiline
                  numberOfLines={3}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />
          </Card>

          {/* Place Order Button */}
          <Button
            title={`${t('checkout.placeOrder')} • ${formatPrice(grandTotal)}`}
            onPress={handleSubmit(onSubmit)}
            loading={createLoading}
            fullWidth
            style={styles.placeOrderButton}
          />

          <Text style={styles.disclaimer}>
            By placing this order, you agree to our Terms & Conditions
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>

      {createLoading && (
        <Loading overlay message={t('checkout.placing') || 'Placing your order...'} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyText: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.secondary,
    marginTop: Spacing.base,
    marginBottom: Spacing.lg,
    letterSpacing: -0.3,
  },
  browseButton: {
    minWidth: 200,
  },
  section: {
    marginBottom: Spacing.base,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.base,
    letterSpacing: -0.3,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  orderItemInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderItemName: {
    flex: 1,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    fontWeight: '500',
  },
  orderItemQty: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginLeft: Spacing.sm,
    fontWeight: '500',
  },
  orderItemPrice: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.text.primary,
    marginLeft: Spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border.light,
    marginVertical: Spacing.base,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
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
    fontWeight: '700',
    color: Colors.success,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
  },
  totalLabel: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    letterSpacing: -0.3,
  },
  totalValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '800',
    color: Colors.primary[600],
    letterSpacing: -0.5,
  },
  inputMargin: {
    marginTop: Spacing.base,
  },
  rowInputs: {
    flexDirection: 'row',
    marginTop: Spacing.base,
    marginHorizontal: -Spacing.xs,
  },
  halfInput: {
    flex: 1,
    paddingHorizontal: Spacing.xs,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.base,
    borderRadius: BorderRadius.xl,
    borderWidth: 2,
    borderColor: Colors.border.light,
    marginBottom: Spacing.md,
    backgroundColor: Colors.background.elevated,
  },
  paymentOptionActive: {
    borderColor: Colors.primary[500],
    backgroundColor: Colors.primary[50],
  },
  paymentOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
  },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border.medium,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCircleActive: {
    borderColor: Colors.primary[500],
  },
  radioInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.primary[500],
  },
  paymentLabel: {
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  paymentLabelActive: {
    color: Colors.primary[600],
    fontWeight: '700',
  },
  placeOrderButton: {
    marginTop: Spacing.lg,
  },
  disclaimer: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    textAlign: 'center',
    marginTop: Spacing.base,
    lineHeight: 20,
  },
});

export default CheckoutScreen;

/**
 * Checkout Screen
 * Review order and place it
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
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
  deliveryAddress: string;
  notes: string;
}

const CheckoutScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<CheckoutNavigationProp>();
  const dispatch = useAppDispatch();
  
  const { items, totalAmount } = useAppSelector((state) => state.cart);
  const { user } = useAppSelector((state) => state.auth);
  const { createLoading, lastCreatedOrder } = useAppSelector((state) => state.orders);
  const isEnglish = i18n.language === 'en';

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    defaultValues: {
      deliveryAddress: user?.address || '',
      notes: '',
    },
  });

  const formatPrice = (price: number) => {
    return `₹${price.toFixed(0)}`;
  };

  const onSubmit = async (data: CheckoutFormData) => {
    const orderItems = items.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
    }));

    try {
      await dispatch(
        createOrder({
          items: orderItems,
          deliveryAddress: data.deliveryAddress,
          notes: data.notes || undefined,
        })
      ).unwrap();

      // Clear cart after successful order
      dispatch(clearCart());

      // Show success and navigate
      Alert.alert(
        t('checkout.successTitle'),
        t('checkout.successMessage'),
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
      Alert.alert(t('checkout.errorTitle'), error || t('checkout.errorMessage'));
    }
  };

  if (items.length === 0) {
    return (
      <View style={styles.container}>
        <Header title={t('checkout.title')} showBack />
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t('checkout.emptyCart')}</Text>
          <Button
            title={t('cart.browseCta')}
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
      
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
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
                <Text style={styles.orderItemQty}>x{item.quantity}</Text>
              </View>
              <Text style={styles.orderItemPrice}>
                {formatPrice(item.product.price * item.quantity)}
              </Text>
            </View>
          ))}
          
          <View style={styles.divider} />
          
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>{t('checkout.total')}</Text>
            <Text style={styles.totalValue}>{formatPrice(totalAmount)}</Text>
          </View>
        </Card>

        {/* Delivery Address */}
        <Card variant="elevated" padding="medium" style={styles.section}>
          <Text style={styles.sectionTitle}>{t('checkout.deliveryAddress')}</Text>
          
          <Controller
            control={control}
            name="deliveryAddress"
            rules={{
              required: t('validation.addressRequired'),
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                placeholder={t('checkout.addressPlaceholder')}
                leftIcon="location-outline"
                multiline
                numberOfLines={3}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.deliveryAddress?.message}
                containerStyle={styles.inputContainer}
              />
            )}
          />
        </Card>

        {/* Notes */}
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
                numberOfLines={2}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                containerStyle={styles.inputContainer}
              />
            )}
          />
        </Card>

        {/* Payment Info */}
        <Card variant="outlined" padding="medium" style={styles.section}>
          <View style={styles.paymentInfo}>
            <Text style={styles.paymentLabel}>{t('checkout.payment')}</Text>
            <Text style={styles.paymentValue}>{t('checkout.cod')}</Text>
          </View>
        </Card>

        {/* Place Order Button */}
        <Button
          title={t('checkout.placeOrder')}
          onPress={handleSubmit(onSubmit)}
          loading={createLoading}
          fullWidth
          style={styles.placeOrderButton}
        />
      </ScrollView>

      {createLoading && (
        <Loading overlay message={t('checkout.placing')} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyText: {
    fontSize: Typography.fontSize.lg,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  browseButton: {
    minWidth: 200,
  },
  section: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  orderItemInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderItemName: {
    flex: 1,
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
  },
  orderItemQty: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textMuted,
    marginLeft: Spacing.sm,
  },
  orderItemPrice: {
    fontSize: Typography.fontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginLeft: Spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.md,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  inputContainer: {
    marginBottom: 0,
  },
  paymentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paymentLabel: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
  },
  paymentValue: {
    fontSize: Typography.fontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  placeOrderButton: {
    marginTop: Spacing.md,
  },
});

export default CheckoutScreen;

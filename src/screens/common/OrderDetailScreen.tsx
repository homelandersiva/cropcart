/**
 * Order Detail Screen
 * Full order details with status tracking
 */

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../store';
import { fetchOrderDetails, cancelOrder, clearSelectedOrder } from '../../store/slices/ordersSlice';
import { Header, Button, Badge, Loading, Card } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';

const OrderDetailScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  
  const orderId: string = route.params?.orderId;
  const { selectedOrder, selectedLoading, createLoading } = useAppSelector((state) => state.orders);
  const { user } = useAppSelector((state) => state.auth);
  
  const isEnglish = i18n.language === 'en';
  const isConsumer = user?.role === 'consumer';
  const updateLoading = createLoading; // Use createLoading as a proxy for update operations

  useEffect(() => {
    if (orderId) {
      dispatch(fetchOrderDetails(orderId));
    }
    return () => {
      dispatch(clearSelectedOrder());
    };
  }, [orderId, dispatch]);

  const order = selectedOrder;

  const handleCancelOrder = async () => {
    if (!order) return;
    
    Alert.alert(
      t('orders.cancelOrder'),
      t('orders.confirmCancel'),
      [
        { text: t('common.no'), style: 'cancel' },
        {
          text: t('common.yes'),
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(cancelOrder({ id: order._id })).unwrap();
              Alert.alert(
                t('common.success'),
                t('orders.cancelSuccess'),
                [{ text: t('common.ok'), onPress: () => navigation.goBack() }]
              );
            } catch (error: any) {
              Alert.alert(
                t('common.error'),
                error || t('orders.cancelError')
              );
            }
          },
        },
      ]
    );
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'confirmed': return 'info';
      case 'processing': return 'info';
      case 'shipped': return 'primary';
      case 'delivered': return 'success';
      case 'cancelled': return 'error';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return 'time-outline';
      case 'confirmed': return 'checkmark-circle-outline';
      case 'processing': return 'construct-outline';
      case 'shipped': return 'car-outline';
      case 'delivered': return 'checkmark-done-circle-outline';
      case 'cancelled': return 'close-circle-outline';
      default: return 'ellipse-outline';
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatPrice = (price: number) => `₹${price.toFixed(0)}`;

  if (selectedLoading) {
    return <Loading fullScreen message={t('common.loading')} />;
  }

  if (!order) {
    return (
      <View style={styles.container}>
        <Header title={t('orders.orderDetails')} showBack />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={Colors.error} />
          <Text style={styles.errorText}>{t('errors.notFound')}</Text>
          <Button
            title={t('common.back')}
            variant="primary"
            onPress={() => navigation.goBack()}
          />
        </View>
      </View>
    );
  }

  const canCancel = ['pending', 'confirmed'].includes(order.status);
  const statusSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
  const currentStepIndex = statusSteps.indexOf(order.status);

  return (
    <View style={styles.container}>
      <Header title={t('orders.orderDetails')} showBack />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Order Header */}
        <Card variant="elevated" padding="medium" style={styles.headerCard}>
          <View style={styles.orderHeaderRow}>
            <View>
              <Text style={styles.orderNumber}>{order.orderNumber}</Text>
              <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
            </View>
            <Badge
              label={t(`orders.status.${order.status}`)}
              variant={getStatusVariant(order.status)}
              size="large"
            />
          </View>
        </Card>

        {/* Status Timeline */}
        {order.status !== 'cancelled' && (
          <Card variant="flat" padding="medium" style={styles.timelineCard}>
            <Text style={styles.sectionTitle}>{t('orders.trackOrder')}</Text>
            <View style={styles.timeline}>
              {statusSteps.map((step, index) => {
                const isCompleted = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;
                return (
                  <View key={step} style={styles.timelineStep}>
                    <View style={styles.timelineIconContainer}>
                      <View style={[
                        styles.timelineIcon,
                        isCompleted && styles.timelineIconCompleted,
                        isCurrent && styles.timelineIconCurrent,
                      ]}>
                        <Ionicons
                          name={isCompleted ? 'checkmark' : getStatusIcon(step)}
                          size={16}
                          color={isCompleted ? '#FFFFFF' : Colors.neutral[400]}
                        />
                      </View>
                      {index < statusSteps.length - 1 && (
                        <View style={[
                          styles.timelineLine,
                          isCompleted && index < currentStepIndex && styles.timelineLineCompleted,
                        ]} />
                      )}
                    </View>
                    <Text style={[
                      styles.timelineLabel,
                      isCompleted && styles.timelineLabelCompleted,
                      isCurrent && styles.timelineLabelCurrent,
                    ]}>
                      {t(`orders.status.${step}`)}
                    </Text>
                  </View>
                );
              })}
            </View>
          </Card>
        )}

        {/* Order Items */}
        <Card variant="elevated" padding="medium" style={styles.itemsCard}>
          <Text style={styles.sectionTitle}>
            {t('orders.orderItems')} ({order.items.length})
          </Text>
          {order.items.map((item, index) => (
            <View key={index} style={[
              styles.orderItem,
              index < order.items.length - 1 && styles.orderItemBorder,
            ]}>
              <Image
                source={{ uri: item.imageUrl || 'https://via.placeholder.com/60' }}
                style={styles.itemImage}
              />
              <View style={styles.itemDetails}>
                <Text style={styles.itemName} numberOfLines={2}>
                  {isEnglish ? item.name_en : item.name_ta}
                </Text>
                <Text style={styles.itemMeta}>
                  {formatPrice(item.price)} × {item.quantity} {item.unit}
                </Text>
              </View>
              <Text style={styles.itemTotal}>{formatPrice(item.subtotal)}</Text>
            </View>
          ))}
        </Card>

        {/* Price Summary */}
        <Card variant="flat" padding="medium" style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>{t('checkout.orderSummary')}</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>{t('cart.subtotal')}</Text>
            <Text style={styles.summaryValue}>{formatPrice(order.totalAmount)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>{t('cart.deliveryCharges')}</Text>
            <Text style={styles.summaryValue}>
              {order.deliveryCharges > 0 ? formatPrice(order.deliveryCharges) : t('cart.free')}
            </Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>{t('cart.totalAmount')}</Text>
            <Text style={styles.totalValue}>{formatPrice(order.grandTotal)}</Text>
          </View>
        </Card>

        {/* Delivery Address */}
        <Card variant="elevated" padding="medium" style={styles.addressCard}>
          <Text style={styles.sectionTitle}>{t('orders.deliveryAddress')}</Text>
          <View style={styles.addressContent}>
            <Ionicons name="location-outline" size={20} color={Colors.primary[500]} />
            <View style={styles.addressDetails}>
              <Text style={styles.addressName}>{order.deliveryAddress?.name}</Text>
              <Text style={styles.addressText}>
                {order.deliveryAddress?.street}
              </Text>
              <Text style={styles.addressText}>
                {order.deliveryAddress?.city}, {order.deliveryAddress?.state} - {order.deliveryAddress?.pincode}
              </Text>
              <View style={styles.phoneRow}>
                <Ionicons name="call-outline" size={14} color={Colors.text.tertiary} />
                <Text style={styles.phoneText}>{order.deliveryAddress?.phone}</Text>
              </View>
            </View>
          </View>
        </Card>

        {/* Payment Info */}
        <Card variant="flat" padding="medium" style={styles.paymentCard}>
          <Text style={styles.sectionTitle}>{t('orders.paymentMethod')}</Text>
          <View style={styles.paymentRow}>
            <Ionicons
              name={order.paymentMethod === 'cod' ? 'cash-outline' : 'card-outline'}
              size={24}
              color={Colors.primary[500]}
            />
            <View style={styles.paymentDetails}>
              <Text style={styles.paymentMethod}>
                {t(`orders.payment.${order.paymentMethod}`)}
              </Text>
              <Badge
                label={order.paymentStatus === 'paid' ? t('common.paid') : t('common.pending')}
                variant={order.paymentStatus === 'paid' ? 'success' : 'warning'}
                size="small"
              />
            </View>
          </View>
        </Card>

        {/* Notes */}
        {order.notes && (
          <Card variant="flat" padding="medium" style={styles.notesCard}>
            <Text style={styles.sectionTitle}>{t('checkout.notes')}</Text>
            <Text style={styles.notesText}>{order.notes}</Text>
          </Card>
        )}
      </ScrollView>

      {/* Cancel Button */}
      {isConsumer && canCancel && (
        <View style={[styles.bottomBar, { paddingBottom: insets.bottom > 0 ? insets.bottom : Spacing.md }]}>
          <Button
            title={t('orders.cancelOrder')}
            variant="danger"
            fullWidth
            loading={updateLoading}
            onPress={handleCancelOrder}
            leftIcon={<Ionicons name="close-circle-outline" size={20} color="#FFFFFF" />}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  headerCard: {
    margin: Spacing.lg,
    marginBottom: Spacing.md,
  },
  orderHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNumber: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '800',
    color: Colors.text.primary,
    letterSpacing: -0.3,
  },
  orderDate: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginTop: 4,
    fontWeight: '500',
  },
  timelineCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.base,
    letterSpacing: -0.2,
  },
  timeline: {
    paddingLeft: Spacing.sm,
  },
  timelineStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  timelineIconContainer: {
    alignItems: 'center',
    marginRight: Spacing.base,
  },
  timelineIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.neutral[200],
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineIconCompleted: {
    backgroundColor: Colors.success,
  },
  timelineIconCurrent: {
    backgroundColor: Colors.primary[500],
  },
  timelineLine: {
    width: 2,
    height: 24,
    backgroundColor: Colors.neutral[200],
    marginTop: 6,
  },
  timelineLineCompleted: {
    backgroundColor: Colors.success,
  },
  timelineLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    paddingTop: 6,
    fontWeight: '500',
  },
  timelineLabelCompleted: {
    color: Colors.text.secondary,
  },
  timelineLabelCurrent: {
    color: Colors.primary[600],
    fontWeight: '700',
  },
  itemsCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  orderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  orderItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  itemImage: {
    width: 68,
    height: 68,
    borderRadius: BorderRadius.lg,
    marginRight: Spacing.base,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 6,
  },
  itemMeta: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    fontWeight: '500',
  },
  itemTotal: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  summaryCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    paddingTop: Spacing.md,
    marginTop: Spacing.sm,
  },
  totalLabel: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '800',
    color: Colors.text.primary,
  },
  totalValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '800',
    color: Colors.primary[600],
    letterSpacing: -0.3,
  },
  addressCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  addressContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  addressDetails: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  addressName: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 6,
  },
  addressText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: 4,
    fontWeight: '500',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  phoneText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginLeft: 6,
    fontWeight: '500',
  },
  paymentCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentDetails: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginLeft: Spacing.base,
  },
  paymentMethod: {
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  notesCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  notesText: {
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    fontStyle: 'italic',
    fontWeight: '500',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.base,
    backgroundColor: Colors.background.elevated,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    ...Shadows.lg,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  errorText: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.secondary,
    marginVertical: Spacing.xl,
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default OrderDetailScreen;

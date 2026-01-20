/**
 * Farmer Orders Screen
 * List orders with status management
 */

import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../../store';
import { fetchFarmerOrders, updateOrderStatus } from '../../store/slices/ordersSlice';
import { Header, Card, Badge, EmptyState, Loading, Button } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { FarmerStackParamList } from '../../navigation/types';
import { Order } from '../../api';

type OrdersNavigationProp = NativeStackNavigationProp<FarmerStackParamList>;

const STATUS_FILTERS = ['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as const;
type StatusFilter = typeof STATUS_FILTERS[number];

const OrdersScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<OrdersNavigationProp>();
  const dispatch = useAppDispatch();
  
  const { farmerOrders, farmerLoading } = useAppSelector((state) => state.orders);
  const isEnglish = i18n.language === 'en';

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showStatusModal, setShowStatusModal] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [])
  );

  const loadOrders = () => {
    dispatch(fetchFarmerOrders({ limit: 50 }));
  };

  const filteredOrders = farmerOrders.filter(order => {
    if (statusFilter === 'all') return true;
    return order.status === statusFilter;
  });

  const handleUpdateStatus = async (order: Order, newStatus: Order['status']) => {
    try {
      await dispatch(updateOrderStatus({
        id: order._id,
        status: newStatus,
      })).unwrap();
      
      setShowStatusModal(false);
      setSelectedOrder(null);
      Alert.alert(t('success.updated'), 'Order status updated successfully');
    } catch (error: any) {
      Alert.alert(t('common.error'), error || 'Failed to update order status');
    }
  };

  const getStatusVariant = (status: Order['status']): 'warning' | 'info' | 'primary' | 'success' | 'error' | 'secondary' => {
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

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending': return Colors.warning;
      case 'confirmed': return Colors.info;
      case 'processing': return '#9C27B0';
      case 'shipped': return '#00BCD4';
      case 'delivered': return Colors.success;
      case 'cancelled': return Colors.error;
      default: return Colors.neutral[500];
    }
  };

  const getNextStatuses = (currentStatus: Order['status']): Order['status'][] => {
    switch (currentStatus) {
      case 'pending': return ['confirmed', 'cancelled'];
      case 'confirmed': return ['processing', 'cancelled'];
      case 'processing': return ['shipped'];
      case 'shipped': return ['delivered'];
      default: return [];
    }
  };

  const formatPrice = (price: number) => `₹${price.toFixed(0)}`;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderFilterChip = (status: StatusFilter) => {
    const count = status === 'all' 
      ? farmerOrders.length 
      : farmerOrders.filter(o => o.status === status).length;
    
    return (
      <TouchableOpacity
        key={status}
        style={[
          styles.filterChip,
          statusFilter === status && styles.filterChipActive,
          status !== 'all' && { borderColor: getStatusColor(status as Order['status']) + '40' },
          statusFilter === status && status !== 'all' && { backgroundColor: getStatusColor(status as Order['status']) + '20' },
        ]}
        onPress={() => setStatusFilter(status)}
      >
        <Text style={[
          styles.filterChipText,
          statusFilter === status && styles.filterChipTextActive,
        ]}>
          {status === 'all' ? 'All' : t(`orders.status.${status}`)} ({count})
        </Text>
      </TouchableOpacity>
    );
  };

  const renderOrder = ({ item }: { item: Order }) => {
    const nextStatuses = getNextStatuses(item.status);
    
    return (
      <Card 
        variant="elevated" 
        padding="medium" 
        style={styles.orderCard}
        onPress={() => navigation.navigate('OrderDetail', { orderId: item._id })}
      >
        {/* Header */}
        <View style={styles.orderHeader}>
          <View style={styles.orderHeaderLeft}>
            <Text style={styles.orderNumber}>{item.orderNumber}</Text>
            <Text style={styles.orderDate}>{formatDate(item.createdAt)}</Text>
          </View>
          <Badge
            label={t(`orders.status.${item.status}`)}
            variant={getStatusVariant(item.status)}
          />
        </View>

        {/* Customer Info */}
        <View style={styles.customerRow}>
          <Ionicons name="person-outline" size={16} color={Colors.text.tertiary} />
          <Text style={styles.customerName}>
            {typeof item.consumerId === 'object' ? item.consumerId.name : item.consumerName || 'Customer'}
          </Text>
          {(typeof item.consumerId === 'object' ? item.consumerId.phone : item.consumerPhone) && (
            <TouchableOpacity style={styles.phoneButton}>
              <Ionicons name="call-outline" size={16} color={Colors.primary[500]} />
            </TouchableOpacity>
          )}
        </View>

        {/* Items */}
        <View style={styles.itemsContainer}>
          <Text style={styles.itemsLabel}>
            {t('orders.orderItems')}: {item.items.length} items
          </Text>
          {item.items.slice(0, 2).map((orderItem, index) => {
            const itemName = isEnglish ? orderItem.name_en : orderItem.name_ta;
            return (
              <Text key={index} style={styles.itemText} numberOfLines={1}>
                • {itemName} x{orderItem.quantity} = {formatPrice(orderItem.subtotal)}
              </Text>
            );
          })}
          {item.items.length > 2 && (
            <Text style={styles.moreItemsText}>
              +{item.items.length - 2} more items
            </Text>
          )}
        </View>

        {/* Footer */}
        <View style={styles.orderFooter}>
          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Your Earnings</Text>
            <Text style={styles.totalAmount}>{formatPrice(item.farmerTotal || 0)}</Text>
          </View>
          
          {nextStatuses.length > 0 && (
            <TouchableOpacity
              style={styles.updateButton}
              onPress={() => {
                setSelectedOrder(item);
                setShowStatusModal(true);
              }}
            >
              <Ionicons name="arrow-forward-circle-outline" size={18} color={Colors.primary[500]} />
              <Text style={styles.updateButtonText}>Update Status</Text>
            </TouchableOpacity>
          )}
        </View>
      </Card>
    );
  };

  const renderEmpty = () => (
    <EmptyState
      icon="receipt-outline"
      title={t('orders.noOrders')}
      message="Orders from customers will appear here"
    />
  );

  const renderStatusModal = () => {
    if (!selectedOrder) return null;
    const nextStatuses = getNextStatuses(selectedOrder.status);
    
    return (
      <Modal
        visible={showStatusModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowStatusModal(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowStatusModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Update Order Status</Text>
            <Text style={styles.modalSubtitle}>
              Order: {selectedOrder.orderNumber}
            </Text>
            
            <View style={styles.currentStatusRow}>
              <Text style={styles.currentStatusLabel}>Current:</Text>
              <Badge
                label={t(`orders.status.${selectedOrder.status}`)}
                variant={getStatusVariant(selectedOrder.status)}
              />
            </View>

            <View style={styles.statusOptions}>
              {nextStatuses.map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.statusOption,
                    { borderColor: getStatusColor(status) },
                  ]}
                  onPress={() => handleUpdateStatus(selectedOrder, status)}
                >
                  <Ionicons 
                    name={
                      status === 'confirmed' ? 'checkmark-circle-outline' :
                      status === 'processing' ? 'cog-outline' :
                      status === 'shipped' ? 'car-outline' :
                      status === 'delivered' ? 'checkmark-done-circle-outline' :
                      'close-circle-outline'
                    } 
                    size={24} 
                    color={getStatusColor(status)} 
                  />
                  <Text style={[styles.statusOptionText, { color: getStatusColor(status) }]}>
                    Mark as {t(`orders.status.${status}`)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.cancelModalButton}
              onPress={() => setShowStatusModal(false)}
            >
              <Text style={styles.cancelModalText}>{t('common.cancel')}</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <Header title={t('nav.orders')} />

      {/* Filter Chips */}
      <View style={styles.filtersContainer}>
        <FlatList
          horizontal
          data={STATUS_FILTERS}
          keyExtractor={(item) => item}
          renderItem={({ item }) => renderFilterChip(item)}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersList}
        />
      </View>

      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item._id}
        renderItem={renderOrder}
        ListEmptyComponent={!farmerLoading ? renderEmpty : null}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={farmerLoading}
            onRefresh={loadOrders}
            colors={[Colors.primary[500]]}
            tintColor={Colors.primary[500]}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {farmerLoading && farmerOrders.length === 0 && (
        <Loading fullScreen message="Loading orders..." />
      )}

      {renderStatusModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  filtersContainer: {
    backgroundColor: Colors.background.elevated,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  filtersList: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  filterChip: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.neutral[100],
    marginRight: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.border.light,
  },
  filterChipActive: {
    backgroundColor: Colors.primary[50],
    borderColor: Colors.primary[500],
  },
  filterChipText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: Colors.primary[600],
  },
  listContent: {
    flexGrow: 1,
    padding: Spacing.lg,
    paddingBottom: Spacing['2xl'],
  },
  orderCard: {
    marginBottom: Spacing.base,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  orderHeaderLeft: {},
  orderNumber: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.text.primary,
    letterSpacing: -0.2,
  },
  orderDate: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginTop: 4,
    fontWeight: '500',
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
    gap: Spacing.sm,
  },
  customerName: {
    flex: 1,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  phoneButton: {
    padding: Spacing.sm,
    backgroundColor: Colors.primary[50],
    borderRadius: BorderRadius.full,
  },
  itemsContainer: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  itemsLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '700',
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  itemText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: 4,
    fontWeight: '500',
  },
  moreItemsText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    fontStyle: 'italic',
    marginTop: Spacing.xs,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.md,
  },
  totalContainer: {},
  totalLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    fontWeight: '500',
  },
  totalAmount: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '800',
    color: Colors.primary[600],
    letterSpacing: -0.3,
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    backgroundColor: Colors.primary[50],
    borderRadius: BorderRadius.lg,
    gap: 6,
  },
  updateButtonText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[600],
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  modalContent: {
    backgroundColor: Colors.background.elevated,
    borderRadius: BorderRadius['2xl'],
    padding: Spacing.xl,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '800',
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
    letterSpacing: -0.3,
  },
  modalSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    textAlign: 'center',
    marginBottom: Spacing.base,
    fontWeight: '500',
  },
  currentStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  currentStatusLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  statusOptions: {
    gap: Spacing.md,
  },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    borderRadius: BorderRadius.xl,
    borderWidth: 2,
    gap: Spacing.sm,
  },
  statusOptionText: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
  },
  cancelModalButton: {
    marginTop: Spacing.xl,
    padding: Spacing.base,
    alignItems: 'center',
  },
  cancelModalText: {
    fontSize: Typography.fontSize.base,
    color: Colors.text.tertiary,
    fontWeight: '600',
  },
});

export default OrdersScreen;

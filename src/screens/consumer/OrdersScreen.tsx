/**
 * Consumer Orders Screen
 * View order history and track orders
 */

import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../../store';
import { fetchConsumerOrders } from '../../store/slices/ordersSlice';
import { Header, Card, Badge, Loading, EmptyState } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';
import { ConsumerStackParamList } from '../../navigation/types';
import { Order } from '../../api';

type OrdersNavigationProp = NativeStackNavigationProp<ConsumerStackParamList>;

const OrdersScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<OrdersNavigationProp>();
  const dispatch = useAppDispatch();
  
  const { consumerOrders, consumerLoading } = useAppSelector((state) => state.orders);

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchConsumerOrders());
    }, [dispatch])
  );

  const handleRefresh = () => {
    dispatch(fetchConsumerOrders());
  };

  const handleOrderPress = (order: Order) => {
    navigation.navigate('OrderDetail', { orderId: order._id });
  };

  const getStatusVariant = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'confirmed':
        return 'info';
      case 'processing':
        return 'info';
      case 'shipped':
        return 'primary';
      case 'delivered':
        return 'success';
      case 'cancelled':
        return 'error';
      default:
        return 'secondary';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatPrice = (price: number) => {
    return `₹${price.toFixed(0)}`;
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <Card
      variant="elevated"
      padding="medium"
      style={styles.orderCard}
      onPress={() => handleOrderPress(item)}
    >
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderNumber}>{item.orderNumber}</Text>
          <Text style={styles.orderDate}>{formatDate(item.createdAt)}</Text>
        </View>
        <Badge
          label={t(`orders.status.${item.status}`)}
          variant={getStatusVariant(item.status)}
        />
      </View>

      <View style={styles.orderItems}>
        <Text style={styles.itemsCount}>
          {t('orders.itemsCount', { count: item.items.length })}
        </Text>
        <View style={styles.itemsList}>
          {item.items.slice(0, 2).map((orderItem, index) => (
            <Text key={index} style={styles.itemName} numberOfLines={1}>
              • {orderItem.name_en} x{orderItem.quantity}
            </Text>
          ))}
          {item.items.length > 2 && (
            <Text style={styles.moreItems}>
              +{item.items.length - 2} {t('orders.moreItems')}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.orderFooter}>
        <Text style={styles.totalAmount}>{formatPrice(item.totalAmount)}</Text>
        <Ionicons name="chevron-forward" size={20} color={Colors.text.tertiary} />
      </View>
    </Card>
  );

  const renderEmpty = () => (
    <EmptyState
      icon="receipt-outline"
      title={t('orders.emptyTitle')}
      message={t('orders.emptyMessage')}
      actionLabel={t('orders.browseCta')}
      onAction={() => navigation.navigate('ConsumerTabs', { screen: 'Home' })}
    />
  );

  return (
    <View style={styles.container}>
      <Header title={t('orders.title')} />
      
      <FlatList
        data={consumerOrders}
        keyExtractor={(item) => item._id}
        renderItem={renderOrder}
        ListEmptyComponent={!consumerLoading ? renderEmpty : null}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={consumerLoading}
            onRefresh={handleRefresh}
            colors={[Colors.primary[500]]}
            tintColor={Colors.primary[500]}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {consumerLoading && consumerOrders.length === 0 && (
        <Loading fullScreen message={t('orders.loading')} />
      )}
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
  orderCard: {
    marginBottom: Spacing.base,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  orderNumber: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  orderDate: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    fontWeight: '500',
  },
  orderItems: {
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    paddingTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  itemsCount: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  itemsList: {},
  itemName: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: 4,
    fontWeight: '500',
  },
  moreItems: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[600],
    fontWeight: '600',
    marginTop: Spacing.xs,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    paddingTop: Spacing.md,
  },
  totalAmount: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '800',
    color: Colors.primary[600],
    letterSpacing: -0.3,
  },
});

export default OrdersScreen;

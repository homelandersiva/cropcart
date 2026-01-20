/**
 * Farmer Dashboard Screen
 * Shows overview stats, recent orders, and quick actions
 */

import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import * as Location from 'expo-location';
import { useAppDispatch, useAppSelector } from '../../store';
import { fetchFarmerProducts } from '../../store/slices/productsSlice';
import { fetchFarmerOrders } from '../../store/slices/ordersSlice';
import { updateUserLocation } from '../../store/slices/authSlice';
import { Header, Card, Badge, Loading } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { FarmerStackParamList } from '../../navigation/types';
import { Order } from '../../api';

type DashboardNavigationProp = NativeStackNavigationProp<FarmerStackParamList>;
const { width } = Dimensions.get('window');

const DashboardScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<DashboardNavigationProp>();
  const dispatch = useAppDispatch();
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const { user } = useAppSelector((state) => state.auth);
  const { farmerProducts, farmerLoading } = useAppSelector((state) => state.products);
  const { farmerOrders, farmerLoading: ordersLoading } = useAppSelector((state) => state.orders);

  const isLoading = farmerLoading || ordersLoading;

  // Function to update location to backend
  const updateLocationToBackend = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Location permission denied');
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { longitude, latitude } = location.coords;
      
      // Save location to backend - this is important for farmers
      // so their products can be found by nearby consumers
      await dispatch(updateUserLocation([longitude, latitude])).unwrap();
      console.log('Farmer location updated to backend');
    } catch (error) {
      console.error('Failed to update farmer location:', error);
    }
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = () => {
    dispatch(fetchFarmerProducts({ limit: 100 }));
    dispatch(fetchFarmerOrders({ limit: 10 }));
  };

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    
    // Update location first (important for farmers so products can be found)
    await updateLocationToBackend();
    
    // Then reload data
    loadData();
    
    setIsRefreshing(false);
  }, [updateLocationToBackend]);

  // Calculate stats
  const totalProducts = farmerProducts.length;
  const activeProducts = farmerProducts.filter(p => p.isActive).length;
  const pendingOrders = farmerOrders.filter(o => ['pending', 'confirmed'].includes(o.status)).length;
  const completedOrders = farmerOrders.filter(o => o.status === 'delivered').length;
  const totalRevenue = farmerOrders
    .filter(o => o.status === 'delivered')
    .reduce((sum, o) => sum + (o.farmerTotal || 0), 0);

  const getStatusVariant = (status: Order['status']) => {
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

  const formatPrice = (price: number) => `₹${price.toFixed(0)}`;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
  };

  const renderStatCard = (
    title: string,
    value: string | number,
    icon: keyof typeof Ionicons.glyphMap,
    color: string,
    onPress?: () => void
  ) => (
    <TouchableOpacity 
      style={[styles.statCard, { borderLeftColor: color }]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={[styles.statIconContainer, { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </TouchableOpacity>
  );

  const renderQuickAction = (
    title: string,
    icon: keyof typeof Ionicons.glyphMap,
    onPress: () => void,
    color: string = Colors.primary[500]
  ) => (
    <TouchableOpacity style={styles.quickAction} onPress={onPress}>
      <View style={[styles.quickActionIcon, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon} size={28} color={color} />
      </View>
      <Text style={styles.quickActionText}>{title}</Text>
    </TouchableOpacity>
  );

  const renderRecentOrder = (order: Order) => (
    <TouchableOpacity
      key={order._id}
      style={styles.orderItem}
      onPress={() => navigation.navigate('OrderDetail', { orderId: order._id })}
    >
      <View style={styles.orderInfo}>
        <Text style={styles.orderNumber}>{order.orderNumber}</Text>
        <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
        <Text style={styles.orderAmount}>{formatPrice(order.farmerTotal || 0)}</Text>
      </View>
      <Badge
        label={t(`orders.status.${order.status}`)}
        variant={getStatusVariant(order.status)}
        size="small"
      />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Header 
        title={t('farmer.dashboard')} 
        rightComponent={
          <TouchableOpacity style={styles.notificationBtn}>
            <Ionicons name="notifications-outline" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
        }
      />
      
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[Colors.primary[500]]}
            tintColor={Colors.primary[500]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>{t('home.greeting')},</Text>
          <Text style={styles.userName}>{user?.name || 'Farmer'} 👋</Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {renderStatCard(
            t('farmer.totalProducts'),
            totalProducts,
            'leaf-outline',
            Colors.primary[500],
            () => navigation.navigate('FarmerTabs', { screen: 'Products' })
          )}
          {renderStatCard(
            t('farmer.activeProducts'),
            activeProducts,
            'checkmark-circle-outline',
            Colors.success
          )}
          {renderStatCard(
            t('farmer.pendingOrders'),
            pendingOrders,
            'time-outline',
            Colors.warning,
            () => navigation.navigate('FarmerTabs', { screen: 'Orders' })
          )}
          {renderStatCard(
            t('farmer.revenue'),
            formatPrice(totalRevenue),
            'cash-outline',
            Colors.info
          )}
        </View>

        {/* Quick Actions */}
        <Card variant="elevated" padding="medium" style={styles.section}>
          <Text style={styles.sectionTitle}>{t('common.quickActions') || 'Quick Actions'}</Text>
          <View style={styles.quickActionsGrid}>
            {renderQuickAction(
              t('products.addProduct'),
              'add-circle-outline',
              () => navigation.navigate('AddProduct'),
              Colors.primary[500]
            )}
            {renderQuickAction(
              t('farmer.manageProducts'),
              'list-outline',
              () => navigation.navigate('FarmerTabs', { screen: 'Products' }),
              Colors.secondary[500]
            )}
            {renderQuickAction(
              t('farmer.viewOrders'),
              'receipt-outline',
              () => navigation.navigate('FarmerTabs', { screen: 'Orders' }),
              Colors.info
            )}
            {renderQuickAction(
              t('profile.editProfile'),
              'person-outline',
              () => navigation.navigate('EditProfile'),
              Colors.neutral[600]
            )}
          </View>
        </Card>

        {/* Recent Orders */}
        <Card variant="elevated" padding="medium" style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('farmer.recentOrders')}</Text>
            <TouchableOpacity onPress={() => navigation.navigate('FarmerTabs', { screen: 'Orders' })}>
              <Text style={styles.viewAllText}>{t('common.viewAll')}</Text>
            </TouchableOpacity>
          </View>
          
          {farmerOrders.length === 0 ? (
            <View style={styles.emptyOrders}>
              <Ionicons name="receipt-outline" size={48} color={Colors.neutral[300]} />
              <Text style={styles.emptyText}>{t('orders.noOrders')}</Text>
            </View>
          ) : (
            <View style={styles.ordersList}>
              {farmerOrders.slice(0, 5).map(renderRecentOrder)}
            </View>
          )}
        </Card>

        {/* Low Stock Alert */}
        {farmerProducts.filter(p => p.stock < 10 && p.isActive).length > 0 && (
          <Card variant="outlined" padding="medium" style={[styles.section, styles.alertCard]}>
            <View style={styles.alertHeader}>
              <Ionicons name="warning-outline" size={24} color={Colors.warning} />
              <Text style={styles.alertTitle}>Low Stock Alert</Text>
            </View>
            <Text style={styles.alertMessage}>
              {farmerProducts.filter(p => p.stock < 10 && p.isActive).length} products have low stock. 
              Update inventory to avoid missing sales.
            </Text>
            <TouchableOpacity 
              style={styles.alertButton}
              onPress={() => navigation.navigate('FarmerTabs', { screen: 'Products' })}
            >
              <Text style={styles.alertButtonText}>{t('farmer.updateStock')}</Text>
            </TouchableOpacity>
          </Card>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing['2xl'],
  },
  notificationBtn: {
    padding: Spacing.sm,
    backgroundColor: Colors.background.elevated,
    borderRadius: BorderRadius.lg,
  },
  welcomeSection: {
    marginBottom: Spacing.xl,
  },
  welcomeText: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  userName: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: '800',
    color: Colors.text.primary,
    letterSpacing: -0.5,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -Spacing.xs,
    marginBottom: Spacing.base,
  },
  statCard: {
    width: (width - Spacing.lg * 2 - Spacing.sm * 2) / 2,
    backgroundColor: Colors.background.elevated,
    borderRadius: BorderRadius['2xl'],
    padding: Spacing.base,
    margin: Spacing.xs,
    borderLeftWidth: 4,
    ...Shadows.md,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '800',
    color: Colors.text.primary,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  statTitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    fontWeight: '500',
  },
  section: {
    marginBottom: Spacing.base,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.base,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    letterSpacing: -0.3,
  },
  viewAllText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[600],
    fontWeight: '600',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: Spacing.sm,
    marginHorizontal: -Spacing.xs,
  },
  quickAction: {
    width: '25%',
    alignItems: 'center',
    padding: Spacing.sm,
  },
  quickActionIcon: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius['2xl'],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  quickActionText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  ordersList: {
    gap: Spacing.md,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  orderInfo: {
    flex: 1,
  },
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
  orderAmount: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '700',
    color: Colors.primary[600],
    marginTop: 4,
  },
  emptyOrders: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyText: {
    fontSize: Typography.fontSize.base,
    color: Colors.text.tertiary,
    marginTop: Spacing.md,
    fontWeight: '500',
  },
  alertCard: {
    borderColor: Colors.warning,
    backgroundColor: Colors.warningLight,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  alertTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.text.primary,
    marginLeft: Spacing.sm,
  },
  alertMessage: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    lineHeight: 22,
    marginBottom: Spacing.md,
    fontWeight: '500',
  },
  alertButton: {
    alignSelf: 'flex-start',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    backgroundColor: Colors.warning,
    borderRadius: BorderRadius.lg,
  },
  alertButtonText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '700',
    color: Colors.text.inverse,
  },
});

export default DashboardScreen;

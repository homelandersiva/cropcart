/**
 * Admin Dashboard Screen
 * Complete dashboard with stats, charts, and recent activity
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { Header, Loading, Card } from '../../components/ui';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../../theme';
import { AdminStackParamList } from '../../navigation/types';
import adminApi from '../../api/adminApi';

type NavigationProp = NativeStackNavigationProp<AdminStackParamList>;

interface DashboardData {
  stats: {
    users: { total: number; farmers: number; consumers: number; blocked: number };
    products: { total: number; active: number };
    orders: { total: number; pending: number; completed: number };
    revenue: number;
  };
  recentOrders: any[];
  recentUsers: any[];
}

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  value: number | string;
  subtitle?: string;
  color: string;
  onPress?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, value, subtitle, color, onPress }) => (
  <TouchableOpacity
    style={[styles.statCard, { borderLeftColor: color }]}
    onPress={onPress}
    disabled={!onPress}
    activeOpacity={onPress ? 0.7 : 1}
  >
    <View style={[styles.statIconContainer, { backgroundColor: `${color}15` }]}>
      <Ionicons name={icon} size={24} color={color} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statTitle}>{title}</Text>
    {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
  </TouchableOpacity>
);

const DashboardScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);

  const fetchDashboardData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const response = await adminApi.getDashboardStats();
      setDashboardData(response.data as any);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
      Alert.alert(t('common.error'), t('errors.serverError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleRefresh = () => {
    fetchDashboardData(true);
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return <Loading fullScreen message={t('common.loading')} />;
  }

  const stats = dashboardData?.stats;

  return (
    <View style={styles.container}>
      <Header 
        title={t('admin.dashboard')} 
        rightIcon="notifications-outline"
        onRightIconPress={() => {}}
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('PendingApprovals')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: Colors.warning + '20' }]}>
              <Ionicons name="time-outline" size={22} color={Colors.warning} />
            </View>
            <Text style={styles.quickActionText}>{t('admin.pendingApprovals.title')}</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />
          </TouchableOpacity>
        </View>

        {/* Stats Grid */}
        <Text style={styles.sectionTitle}>{t('admin.dashboard')}</Text>
        <View style={styles.statsGrid}>
          <StatCard
            icon="people"
            title={t('admin.totalUsers')}
            value={stats?.users.total || 0}
            subtitle={`${stats?.users.farmers || 0} farmers, ${stats?.users.consumers || 0} consumers`}
            color={Colors.info}
            onPress={() => navigation.navigate('AdminTabs', { screen: 'Users' })}
          />
          <StatCard
            icon="leaf"
            title={t('admin.totalProducts')}
            value={stats?.products.total || 0}
            subtitle={`${stats?.products.active || 0} active`}
            color={Colors.success}
          />
          <StatCard
            icon="cart"
            title={t('admin.totalOrders')}
            value={stats?.orders.total || 0}
            subtitle={`${stats?.orders.pending || 0} pending`}
            color={Colors.primary[500]}
          />
          <StatCard
            icon="wallet"
            title={t('admin.totalRevenue')}
            value={formatCurrency(stats?.revenue || 0)}
            color={Colors.secondary[500]}
          />
        </View>

        {/* Order Status Overview */}
        <Text style={styles.sectionTitle}>Order Status</Text>
        <Card style={styles.orderStatusCard}>
          <View style={styles.orderStatusRow}>
            <View style={styles.orderStatusItem}>
              <View style={[styles.statusDot, { backgroundColor: Colors.warning }]} />
              <Text style={styles.orderStatusLabel}>Pending</Text>
              <Text style={styles.orderStatusValue}>{stats?.orders.pending || 0}</Text>
            </View>
            <View style={styles.orderStatusItem}>
              <View style={[styles.statusDot, { backgroundColor: Colors.success }]} />
              <Text style={styles.orderStatusLabel}>Completed</Text>
              <Text style={styles.orderStatusValue}>{stats?.orders.completed || 0}</Text>
            </View>
            <View style={styles.orderStatusItem}>
              <View style={[styles.statusDot, { backgroundColor: Colors.error }]} />
              <Text style={styles.orderStatusLabel}>Blocked Users</Text>
              <Text style={styles.orderStatusValue}>{stats?.users.blocked || 0}</Text>
            </View>
          </View>
        </Card>

        {/* Recent Orders */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('admin.recentActivity')}</Text>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>{t('common.viewAll')}</Text>
          </TouchableOpacity>
        </View>
        <Card style={styles.recentCard}>
          {dashboardData?.recentOrders && dashboardData.recentOrders.length > 0 ? (
            dashboardData.recentOrders.slice(0, 5).map((order, index) => (
              <View key={order._id || index} style={[styles.recentItem, index !== 0 && styles.recentItemBorder]}>
                <View style={styles.recentItemIcon}>
                  <Ionicons name="receipt-outline" size={20} color={Colors.primary[500]} />
                </View>
                <View style={styles.recentItemContent}>
                  <Text style={styles.recentItemTitle}>Order #{order.orderNumber || order._id?.slice(-6)}</Text>
                  <Text style={styles.recentItemSubtitle}>
                    {order.consumerId?.name || 'Customer'} • {formatCurrency(order.grandTotal || 0)}
                  </Text>
                </View>
                <Text style={styles.recentItemTime}>{formatDate(order.createdAt)}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No recent orders</Text>
          )}
        </Card>

        {/* Recent Users */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>New Users</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AdminTabs', { screen: 'Users' })}>
            <Text style={styles.viewAllText}>{t('common.viewAll')}</Text>
          </TouchableOpacity>
        </View>
        <Card style={styles.recentCard}>
          {dashboardData?.recentUsers && dashboardData.recentUsers.length > 0 ? (
            dashboardData.recentUsers.slice(0, 5).map((user, index) => (
              <TouchableOpacity
                key={user._id || index}
                style={[styles.recentItem, index !== 0 && styles.recentItemBorder]}
                onPress={() => navigation.navigate('UserDetail', { userId: user._id })}
              >
                <View style={[styles.recentItemIcon, { backgroundColor: Colors.info + '20' }]}>
                  <Ionicons name="person-outline" size={20} color={Colors.info} />
                </View>
                <View style={styles.recentItemContent}>
                  <Text style={styles.recentItemTitle}>{user.name}</Text>
                  <Text style={styles.recentItemSubtitle}>{user.email} • {user.role}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.emptyText}>No recent users</Text>
          )}
        </Card>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
};

const { width } = Dimensions.get('window');
const cardWidth = (width - Spacing.lg * 3) / 2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  quickActions: {
    marginBottom: Spacing.xl,
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.elevated,
    padding: Spacing.lg,
    borderRadius: BorderRadius['2xl'],
    ...Shadows.md,
  },
  quickActionIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  quickActionText: {
    flex: 1,
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text.primary,
    letterSpacing: -0.2,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.md,
    letterSpacing: -0.3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  viewAllText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[600],
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -Spacing.xs,
    marginBottom: Spacing.xl,
  },
  statCard: {
    width: cardWidth,
    backgroundColor: Colors.background.elevated,
    borderRadius: BorderRadius['2xl'],
    padding: Spacing.lg,
    margin: Spacing.xs,
    borderLeftWidth: 4,
    ...Shadows.md,
  },
  statIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  statValue: {
    fontSize: Typography.fontSize['3xl'],
    fontWeight: '800',
    color: Colors.text.primary,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  statTitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
  statSubtitle: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginTop: 4,
  },
  orderStatusCard: {
    marginBottom: Spacing.xl,
  },
  orderStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  orderStatusItem: {
    alignItems: 'center',
    flex: 1,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: Spacing.xs,
  },
  orderStatusLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginBottom: 2,
  },
  orderStatusValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  recentCard: {
    marginBottom: Spacing.xl,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  recentItemBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  recentItemIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  recentItemContent: {
    flex: 1,
  },
  recentItemTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text.primary,
    letterSpacing: -0.2,
  },
  recentItemSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginTop: 4,
  },
  recentItemTime: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    fontWeight: '500',
  },
  emptyText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    textAlign: 'center',
    paddingVertical: Spacing.lg,
  },
  bottomSpacer: {
    height: Spacing.xl,
  },
});

export default DashboardScreen;

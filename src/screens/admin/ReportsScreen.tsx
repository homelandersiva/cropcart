/**
 * Admin Reports Screen
 * Analytics and reports with charts and data visualization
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
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { Header, Loading, Card } from '../../components/ui';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../../theme';
import adminApi from '../../api/adminApi';

const { width } = Dimensions.get('window');

interface ReportStats {
  users: { total: number; farmers: number; consumers: number; blocked: number };
  products: { total: number; active: number };
  orders: { total: number; pending: number; completed: number };
  revenue: number;
}

type TimeRange = 'week' | 'month' | 'year' | 'all';

const TIME_RANGES: { key: TimeRange; label: string }[] = [
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
  { key: 'year', label: 'This Year' },
  { key: 'all', label: 'All Time' },
];

const ReportsScreen: React.FC = () => {
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<ReportStats | null>(null);
  const [selectedRange, setSelectedRange] = useState<TimeRange>('month');

  const fetchReportData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const response = await adminApi.getDashboardStats();
      setStats((response.data as any).stats);
    } catch (error) {
      console.error('Error fetching report data:', error);
      Alert.alert(t('common.error'), t('errors.serverError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useEffect(() => {
    fetchReportData();
  }, [fetchReportData, selectedRange]);

  const handleRefresh = () => {
    fetchReportData(true);
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  const calculatePercentage = (value: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Header title={t('admin.reports') || 'Reports'} />
        <Loading fullScreen message={t('common.loading')} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title={t('admin.reports') || 'Reports'} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Time Range Selector */}
        <View style={styles.timeRangeContainer}>
          {TIME_RANGES.map(range => (
            <TouchableOpacity
              key={range.key}
              style={[
                styles.timeRangeButton,
                selectedRange === range.key && styles.timeRangeButtonActive,
              ]}
              onPress={() => setSelectedRange(range.key)}
            >
              <Text
                style={[
                  styles.timeRangeText,
                  selectedRange === range.key && styles.timeRangeTextActive,
                ]}
              >
                {range.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Revenue Card */}
        <Card style={styles.revenueCard}>
          <View style={styles.revenueHeader}>
            <View>
              <Text style={styles.revenueLabel}>Total Revenue</Text>
              <Text style={styles.revenueValue}>{formatCurrency(stats?.revenue || 0)}</Text>
            </View>
            <View style={styles.revenueIcon}>
              <Ionicons name="trending-up" size={28} color={Colors.success} />
            </View>
          </View>
          <View style={styles.revenueStats}>
            <View style={styles.revenueStat}>
              <Text style={styles.revenueStatValue}>{stats?.orders.completed || 0}</Text>
              <Text style={styles.revenueStatLabel}>Completed Orders</Text>
            </View>
            <View style={styles.revenueDivider} />
            <View style={styles.revenueStat}>
              <Text style={styles.revenueStatValue}>
                {stats?.orders.total ? formatCurrency(Math.round((stats.revenue || 0) / stats.orders.completed)) : '₹0'}
              </Text>
              <Text style={styles.revenueStatLabel}>Avg Order Value</Text>
            </View>
          </View>
        </Card>

        {/* User Distribution */}
        <Text style={styles.sectionTitle}>User Distribution</Text>
        <Card style={styles.chartCard}>
          <View style={styles.distributionChart}>
            <View style={styles.distributionItem}>
              <View style={[styles.distributionBar, { backgroundColor: Colors.success }]}>
                <View
                  style={[
                    styles.distributionFill,
                    {
                      height: `${calculatePercentage(stats?.users.farmers || 0, stats?.users.total || 1)}%`,
                      backgroundColor: Colors.success,
                    },
                  ]}
                />
              </View>
              <Text style={styles.distributionValue}>{stats?.users.farmers || 0}</Text>
              <Text style={styles.distributionLabel}>Farmers</Text>
            </View>
            <View style={styles.distributionItem}>
              <View style={[styles.distributionBar, { backgroundColor: Colors.info + '30' }]}>
                <View
                  style={[
                    styles.distributionFill,
                    {
                      height: `${calculatePercentage(stats?.users.consumers || 0, stats?.users.total || 1)}%`,
                      backgroundColor: Colors.info,
                    },
                  ]}
                />
              </View>
              <Text style={styles.distributionValue}>{stats?.users.consumers || 0}</Text>
              <Text style={styles.distributionLabel}>Consumers</Text>
            </View>
            <View style={styles.distributionItem}>
              <View style={[styles.distributionBar, { backgroundColor: Colors.error + '30' }]}>
                <View
                  style={[
                    styles.distributionFill,
                    {
                      height: `${calculatePercentage(stats?.users.blocked || 0, stats?.users.total || 1)}%`,
                      backgroundColor: Colors.error,
                    },
                  ]}
                />
              </View>
              <Text style={styles.distributionValue}>{stats?.users.blocked || 0}</Text>
              <Text style={styles.distributionLabel}>Blocked</Text>
            </View>
          </View>
          <View style={styles.totalUsers}>
            <Ionicons name="people" size={20} color={Colors.text.secondary} />
            <Text style={styles.totalUsersText}>Total Users: {stats?.users.total || 0}</Text>
          </View>
        </Card>

        {/* Order Statistics */}
        <Text style={styles.sectionTitle}>Order Statistics</Text>
        <Card style={styles.orderStatsCard}>
          <View style={styles.orderStatRow}>
            <View style={styles.orderStatItem}>
              <View style={[styles.orderStatIcon, { backgroundColor: Colors.warning + '20' }]}>
                <Ionicons name="time" size={24} color={Colors.warning} />
              </View>
              <Text style={styles.orderStatValue}>{stats?.orders.pending || 0}</Text>
              <Text style={styles.orderStatLabel}>Pending</Text>
            </View>
            <View style={styles.orderStatItem}>
              <View style={[styles.orderStatIcon, { backgroundColor: Colors.success + '20' }]}>
                <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
              </View>
              <Text style={styles.orderStatValue}>{stats?.orders.completed || 0}</Text>
              <Text style={styles.orderStatLabel}>Completed</Text>
            </View>
            <View style={styles.orderStatItem}>
              <View style={[styles.orderStatIcon, { backgroundColor: Colors.primary[100] }]}>
                <Ionicons name="cart" size={24} color={Colors.primary[600]} />
              </View>
              <Text style={styles.orderStatValue}>{stats?.orders.total || 0}</Text>
              <Text style={styles.orderStatLabel}>Total</Text>
            </View>
          </View>
          
          {/* Order completion rate bar */}
          <View style={styles.completionRate}>
            <View style={styles.completionRateHeader}>
              <Text style={styles.completionRateLabel}>Completion Rate</Text>
              <Text style={styles.completionRateValue}>
                {calculatePercentage(stats?.orders.completed || 0, stats?.orders.total || 1)}%
              </Text>
            </View>
            <View style={styles.completionRateBar}>
              <View
                style={[
                  styles.completionRateFill,
                  {
                    width: `${calculatePercentage(stats?.orders.completed || 0, stats?.orders.total || 1)}%`,
                  },
                ]}
              />
            </View>
          </View>
        </Card>

        {/* Product Statistics */}
        <Text style={styles.sectionTitle}>Product Statistics</Text>
        <Card style={styles.productStatsCard}>
          <View style={styles.productStatRow}>
            <View style={styles.productStatItem}>
              <Ionicons name="cube" size={32} color={Colors.primary[500]} />
              <Text style={styles.productStatValue}>{stats?.products.total || 0}</Text>
              <Text style={styles.productStatLabel}>Total Products</Text>
            </View>
            <View style={styles.productStatDivider} />
            <View style={styles.productStatItem}>
              <Ionicons name="checkmark-done" size={32} color={Colors.success} />
              <Text style={styles.productStatValue}>{stats?.products.active || 0}</Text>
              <Text style={styles.productStatLabel}>Active Products</Text>
            </View>
          </View>
          <View style={styles.productActiveRate}>
            <Text style={styles.productActiveRateText}>
              {calculatePercentage(stats?.products.active || 0, stats?.products.total || 1)}% of products are currently active
            </Text>
          </View>
        </Card>

        {/* Quick Insights */}
        <Text style={styles.sectionTitle}>Quick Insights</Text>
        <View style={styles.insightsGrid}>
          <Card style={styles.insightCard}>
            <Ionicons name="trending-up" size={24} color={Colors.success} />
            <Text style={styles.insightValue}>
              {stats?.users.farmers ? Math.round((stats.products.total || 0) / stats.users.farmers * 10) / 10 : 0}
            </Text>
            <Text style={styles.insightLabel}>Products per Farmer</Text>
          </Card>
          <Card style={styles.insightCard}>
            <Ionicons name="people" size={24} color={Colors.info} />
            <Text style={styles.insightValue}>
              {stats?.users.consumers ? Math.round((stats.orders.total || 0) / stats.users.consumers * 10) / 10 : 0}
            </Text>
            <Text style={styles.insightLabel}>Orders per Consumer</Text>
          </Card>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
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
  scrollContent: {
    padding: Spacing.lg,
  },
  timeRangeContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.background.elevated,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xs,
    marginBottom: Spacing.xl,
    ...Shadows.md,
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderRadius: BorderRadius.lg,
  },
  timeRangeButtonActive: {
    backgroundColor: Colors.primary[500],
    ...Shadows.primary,
  },
  timeRangeText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
  timeRangeTextActive: {
    color: Colors.text.inverse,
    fontWeight: '700',
  },
  revenueCard: {
    backgroundColor: Colors.primary[600],
    marginBottom: Spacing.xl,
    borderRadius: BorderRadius['2xl'],
    ...Shadows.lg,
  },
  revenueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  revenueLabel: {
    fontSize: Typography.fontSize.base,
    color: Colors.primary[100],
    marginBottom: Spacing.sm,
    fontWeight: '500',
  },
  revenueValue: {
    fontSize: Typography.fontSize['4xl'],
    fontWeight: '800',
    color: Colors.text.inverse,
    letterSpacing: -0.5,
  },
  revenueIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  revenueStats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
    paddingTop: Spacing.lg,
  },
  revenueStat: {
    flex: 1,
    alignItems: 'center',
  },
  revenueStatValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '700',
    color: Colors.text.inverse,
    marginBottom: 4,
  },
  revenueStatLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[100],
  },
  revenueDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.md,
    letterSpacing: -0.3,
  },
  chartCard: {
    marginBottom: Spacing.xl,
  },
  distributionChart: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    height: 160,
    marginBottom: Spacing.lg,
  },
  distributionItem: {
    alignItems: 'center',
    flex: 1,
  },
  distributionBar: {
    width: 48,
    height: 100,
    borderRadius: BorderRadius.lg,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  distributionFill: {
    width: '100%',
    borderRadius: BorderRadius.lg,
    minHeight: 4,
  },
  distributionValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '800',
    color: Colors.text.primary,
    marginTop: Spacing.md,
    letterSpacing: -0.3,
  },
  distributionLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginTop: 4,
    fontWeight: '500',
  },
  totalUsers: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  totalUsersText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginLeft: Spacing.sm,
    fontWeight: '500',
  },
  orderStatsCard: {
    marginBottom: Spacing.xl,
  },
  orderStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: Spacing.xl,
  },
  orderStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  orderStatIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  orderStatValue: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: '800',
    color: Colors.text.primary,
    letterSpacing: -0.3,
  },
  orderStatLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginTop: 4,
    fontWeight: '500',
  },
  completionRate: {
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  completionRateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  completionRateLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  completionRateValue: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.success,
  },
  completionRateBar: {
    height: 10,
    backgroundColor: Colors.neutral[200],
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  completionRateFill: {
    height: '100%',
    backgroundColor: Colors.success[500],
    borderRadius: BorderRadius.full,
  },
  productStatsCard: {
    marginBottom: Spacing.xl,
  },
  productStatRow: {
    flexDirection: 'row',
  },
  productStatItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  productStatDivider: {
    width: 1,
    backgroundColor: Colors.border.light,
    marginVertical: Spacing.sm,
  },
  productStatValue: {
    fontSize: Typography.fontSize['3xl'],
    fontWeight: '800',
    color: Colors.text.primary,
    marginTop: Spacing.md,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  productStatLabel: {
    fontSize: Typography.fontSize.base,
    color: Colors.text.tertiary,
    fontWeight: '500',
  },
  productActiveRate: {
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    alignItems: 'center',
  },
  productActiveRateText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  insightsGrid: {
    flexDirection: 'row',
    marginHorizontal: -Spacing.xs,
    marginBottom: Spacing.xl,
  },
  insightCard: {
    flex: 1,
    marginHorizontal: Spacing.xs,
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    borderRadius: BorderRadius['2xl'],
  },
  insightValue: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: '800',
    color: Colors.text.primary,
    marginTop: Spacing.md,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  insightLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    textAlign: 'center',
    fontWeight: '500',
  },
  bottomSpacer: {
    height: Spacing.xl,
  },
});

export default ReportsScreen;

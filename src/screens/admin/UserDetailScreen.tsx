/**
 * Admin User Detail Screen
 * Complete user profile view with actions
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { Header, Loading, Card, Badge, Button } from '../../components/ui';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../../theme';
import { AdminStackParamList } from '../../navigation/types';
import adminApi, { User } from '../../api/adminApi';

type NavigationProp = NativeStackNavigationProp<AdminStackParamList>;

interface UserStats {
  productCount?: number;
  orderCount?: number;
  totalSpent?: number;
}

const UserDetailScreen: React.FC = () => {
  const { t } = useTranslation();
  const route = useRoute<any>();
  const navigation = useNavigation<NavigationProp>();
  const userId: string | undefined = route.params?.userId;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);

  const fetchUserDetails = useCallback(async (isRefresh = false) => {
    if (!userId) return;
    
    try {
      if (isRefresh) setRefreshing(true);
      const response = await adminApi.getUserById(userId);
      setUser(response.data.user);
      setStats(response.data.stats || null);
    } catch (error) {
      console.error('Error fetching user details:', error);
      Alert.alert(t('common.error'), t('errors.serverError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId, t]);

  useEffect(() => {
    fetchUserDetails();
  }, [fetchUserDetails]);

  const handleRefresh = () => {
    fetchUserDetails(true);
  };

  const handleToggleBlock = () => {
    if (!user) return;
    
    const action = user.isBlocked ? 'unblock' : 'block';
    const title = user.isBlocked ? t('admin.unblockUser') : t('admin.blockUser');
    const message = user.isBlocked
      ? `Are you sure you want to unblock ${user.name}?`
      : `Are you sure you want to block ${user.name}? They will not be able to access the app.`;

    Alert.alert(title, message, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.confirm'),
        style: user.isBlocked ? 'default' : 'destructive',
        onPress: async () => {
          try {
            setActionLoading(true);
            await adminApi.toggleBlockUser(user._id);
            setUser(prev => prev ? { ...prev, isBlocked: !prev.isBlocked } : null);
            Alert.alert(
              t('common.success') || 'Success',
              user.isBlocked ? 'User unblocked successfully' : 'User blocked successfully'
            );
          } catch (error) {
            console.error('Error toggling block:', error);
            Alert.alert(t('common.error'), t('errors.serverError'));
          } finally {
            setActionLoading(false);
          }
        },
      },
    ]);
  };

  const handleApproveFarmer = () => {
    if (!user) return;

    Alert.alert(
      t('admin.pendingApprovals.approveTitle'),
      t('admin.pendingApprovals.approveMessage', { name: user.name }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          onPress: async () => {
            try {
              setActionLoading(true);
              await adminApi.approveFarmer(user._id);
              setUser(prev => prev ? { ...prev, isApproved: true } : null);
              Alert.alert(t('common.success') || 'Success', t('admin.pendingApprovals.approvedSuccess'));
            } catch (error) {
              console.error('Error approving farmer:', error);
              Alert.alert(t('common.error'), t('errors.serverError'));
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleCallUser = () => {
    if (user?.phone) {
      Linking.openURL(`tel:${user.phone}`);
    }
  };

  const handleEmailUser = () => {
    if (user?.email) {
      Linking.openURL(`mailto:${user.email}`);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  const getRoleBadge = () => {
    if (!user) return null;
    switch (user.role) {
      case 'farmer':
        return <Badge label="Farmer" variant="success" />;
      case 'consumer':
        return <Badge label="Consumer" variant="info" />;
      case 'admin':
        return <Badge label="Admin" variant="primary" />;
      default:
        return <Badge label={user.role} variant="secondary" />;
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Header title={t('admin.userDetails') || 'User Details'} showBack />
        <Loading fullScreen />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <Header title={t('admin.userDetails') || 'User Details'} showBack />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={Colors.error} />
          <Text style={styles.errorText}>User not found</Text>
          <Button title="Go Back" onPress={() => navigation.goBack()} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title={t('admin.userDetails') || 'User Details'} showBack />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <Card style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={[styles.avatar, user.isBlocked && styles.avatarBlocked]}>
              <Ionicons
                name={user.role === 'farmer' ? 'leaf' : user.role === 'admin' ? 'shield' : 'person'}
                size={40}
                color={user.isBlocked ? Colors.text.tertiary : Colors.primary[600]}
              />
            </View>
            <View style={styles.profileInfo}>
              <Text style={[styles.userName, user.isBlocked && styles.textBlocked]}>
                {user.name}
              </Text>
              <Text style={styles.userEmail}>{user.email}</Text>
              <View style={styles.badgeRow}>
                {getRoleBadge()}
                {user.isBlocked && (
                  <Badge label="Blocked" variant="error" style={styles.statusBadge} />
                )}
                {user.role === 'farmer' && !user.isApproved && (
                  <Badge label="Pending Approval" variant="warning" style={styles.statusBadge} />
                )}
                {user.role === 'farmer' && user.isApproved && (
                  <Badge label="Approved" variant="success" style={styles.statusBadge} />
                )}
              </View>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            {user.phone && (
              <TouchableOpacity style={styles.quickAction} onPress={handleCallUser}>
                <Ionicons name="call" size={20} color={Colors.success} />
                <Text style={styles.quickActionText}>Call</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.quickAction} onPress={handleEmailUser}>
              <Ionicons name="mail" size={20} color={Colors.info} />
              <Text style={styles.quickActionText}>Email</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Stats Card (for farmers/consumers) */}
        {stats && (user.role === 'farmer' || user.role === 'consumer') && (
          <Card style={styles.statsCard}>
            <Text style={styles.cardTitle}>Activity Statistics</Text>
            <View style={styles.statsGrid}>
              {user.role === 'farmer' && (
                <>
                  <View style={styles.statItem}>
                    <View style={[styles.statIcon, { backgroundColor: Colors.success + '20' }]}>
                      <Ionicons name="leaf" size={20} color={Colors.success} />
                    </View>
                    <Text style={styles.statValue}>{stats.productCount || 0}</Text>
                    <Text style={styles.statLabel}>Products</Text>
                  </View>
                  <View style={styles.statItem}>
                    <View style={[styles.statIcon, { backgroundColor: Colors.info + '20' }]}>
                      <Ionicons name="cart" size={20} color={Colors.info} />
                    </View>
                    <Text style={styles.statValue}>{stats.orderCount || 0}</Text>
                    <Text style={styles.statLabel}>Orders Received</Text>
                  </View>
                </>
              )}
              {user.role === 'consumer' && (
                <>
                  <View style={styles.statItem}>
                    <View style={[styles.statIcon, { backgroundColor: Colors.info + '20' }]}>
                      <Ionicons name="cart" size={20} color={Colors.info} />
                    </View>
                    <Text style={styles.statValue}>{stats.orderCount || 0}</Text>
                    <Text style={styles.statLabel}>Orders Placed</Text>
                  </View>
                  <View style={styles.statItem}>
                    <View style={[styles.statIcon, { backgroundColor: Colors.success + '20' }]}>
                      <Ionicons name="wallet" size={20} color={Colors.success} />
                    </View>
                    <Text style={styles.statValue}>{formatCurrency(stats.totalSpent || 0)}</Text>
                    <Text style={styles.statLabel}>Total Spent</Text>
                  </View>
                </>
              )}
            </View>
          </Card>
        )}

        {/* Contact Information */}
        <Card style={styles.infoCard}>
          <Text style={styles.cardTitle}>Contact Information</Text>
          
          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={20} color={Colors.text.tertiary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{user.email}</Text>
            </View>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={20} color={Colors.text.tertiary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{user.phone || 'Not provided'}</Text>
            </View>
          </View>

          {user.address && (
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={20} color={Colors.text.tertiary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Address</Text>
                <Text style={styles.infoValue}>
                  {[user.address.street, user.address.city, user.address.state, user.address.pincode]
                    .filter(Boolean)
                    .join(', ') || 'Not provided'}
                </Text>
              </View>
            </View>
          )}
        </Card>

        {/* Farm Information (for farmers) */}
        {user.role === 'farmer' && (
          <Card style={styles.infoCard}>
            <Text style={styles.cardTitle}>Farm Information</Text>
            
            <View style={styles.infoRow}>
              <Ionicons name="business-outline" size={20} color={Colors.text.tertiary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Farm Name</Text>
                <Text style={styles.infoValue}>{user.farmName || 'Not provided'}</Text>
              </View>
            </View>
            
            {user.farmDescription && (
              <View style={styles.infoRow}>
                <Ionicons name="document-text-outline" size={20} color={Colors.text.tertiary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Description</Text>
                  <Text style={styles.infoValue}>{user.farmDescription}</Text>
                </View>
              </View>
            )}
          </Card>
        )}

        {/* Account Information */}
        <Card style={styles.infoCard}>
          <Text style={styles.cardTitle}>Account Information</Text>
          
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={20} color={Colors.text.tertiary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Joined</Text>
              <Text style={styles.infoValue}>{formatDate(user.createdAt)}</Text>
            </View>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={20} color={Colors.text.tertiary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Last Updated</Text>
              <Text style={styles.infoValue}>{formatDate(user.updatedAt)}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="finger-print-outline" size={20} color={Colors.text.tertiary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>User ID</Text>
              <Text style={[styles.infoValue, styles.userId]}>{user._id}</Text>
            </View>
          </View>
        </Card>

        {/* Action Buttons */}
        {user.role !== 'admin' && (
          <View style={styles.actionsSection}>
            {user.role === 'farmer' && !user.isApproved && (
              <Button
                title={actionLoading ? 'Processing...' : 'Approve Farmer'}
                variant="primary"
                fullWidth
                onPress={handleApproveFarmer}
                disabled={actionLoading}
                loading={actionLoading}
                leftIcon={<Ionicons name="checkmark-circle" size={20} color={Colors.text.inverse} />}
                style={styles.actionButton}
              />
            )}
            
            <Button
              title={actionLoading ? 'Processing...' : (user.isBlocked ? 'Unblock User' : 'Block User')}
              variant={user.isBlocked ? 'primary' : 'danger'}
              fullWidth
              onPress={handleToggleBlock}
              disabled={actionLoading}
              loading={actionLoading}
              leftIcon={
                <Ionicons
                  name={user.isBlocked ? 'lock-open' : 'ban'}
                  size={20}
                  color={Colors.text.inverse}
                />
              }
              style={styles.actionButton}
            />
          </View>
        )}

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
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing['2xl'],
  },
  errorText: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.secondary,
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
    fontWeight: '500',
  },
  profileCard: {
    marginBottom: Spacing.xl,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: Colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
  },
  avatarBlocked: {
    backgroundColor: Colors.neutral[200],
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: '800',
    color: Colors.text.primary,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  textBlocked: {
    color: Colors.text.tertiary,
  },
  userEmail: {
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    marginBottom: Spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statusBadge: {
    marginLeft: Spacing.xs,
  },
  quickActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    paddingTop: Spacing.md,
    marginTop: Spacing.sm,
  },
  quickAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
  },
  quickActionText: {
    marginLeft: Spacing.sm,
    fontSize: Typography.fontSize.base,
    fontWeight: '500',
    color: Colors.text.primary,
  },
  statsCard: {
    marginBottom: Spacing.xl,
  },
  cardTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
    letterSpacing: -0.3,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  statValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '800',
    color: Colors.text.primary,
    letterSpacing: -0.3,
  },
  statLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginTop: 4,
  },
  infoCard: {
    marginBottom: Spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  infoContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  infoLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginBottom: 4,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    fontWeight: '500',
  },
  userId: {
    fontSize: Typography.fontSize.xs,
    fontFamily: 'monospace',
    color: Colors.text.secondary,
  },
  actionsSection: {
    marginTop: Spacing.lg,
  },
  actionButton: {
    marginBottom: Spacing.md,
  },
  bottomSpacer: {
    height: Spacing.xl,
  },
});

export default UserDetailScreen;

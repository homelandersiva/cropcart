/**
 * Pending Approvals Screen
 * Admin screen to manage pending role-based access requests
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Header, Loading, EmptyState, Card, Badge } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { AdminStackParamList } from '../../navigation/types';
import adminApi, { User, PaginationData } from '../../api/adminApi';

type NavigationProp = NativeStackNavigationProp<AdminStackParamList>;

const PendingApprovalsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pagination, setPagination] = useState<PaginationData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchPendingUsers = useCallback(async (refresh = false, search?: string) => {
    try {
      if (refresh) {
        setRefreshing(true);
      }
      
      const page = refresh ? 1 : (pagination?.page || 0) + 1;
      
      const response = await adminApi.getPendingApprovals({
        page,
        limit: 20,
        search: search !== undefined ? search : (searchQuery || undefined),
      });

      if (refresh || page === 1) {
        setUsers(response.data.users);
      } else {
        setUsers(prev => [...prev, ...response.data.users]);
      }
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching pending users:', error);
      Alert.alert(t('common.error'), t('errors.serverError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [pagination, searchQuery, t]);

  useEffect(() => {
    fetchPendingUsers(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = () => {
    fetchPendingUsers(true, searchQuery);
  };

  const handleRefresh = () => {
    fetchPendingUsers(true);
  };

  const handleLoadMore = () => {
    if (pagination && pagination.page < pagination.pages && !loading) {
      fetchPendingUsers(false);
    }
  };

  const handleApprove = async (user: User) => {
    Alert.alert(
      t('admin.pendingApprovals.approveTitle'),
      t('admin.pendingApprovals.approveMessage', { name: user.name }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          onPress: async () => {
            try {
              setActionLoading(user._id);
              await adminApi.approveFarmer(user._id);
              setUsers(prev => prev.filter(u => u._id !== user._id));
              Alert.alert(t('common.success') || 'Success', t('admin.pendingApprovals.approvedSuccess'));
            } catch (error) {
              console.error('Error approving farmer:', error);
              Alert.alert(t('common.error'), t('errors.serverError'));
            } finally {
              setActionLoading(null);
            }
          },
        },
      ]
    );
  };

  const handleReject = async (user: User) => {
    Alert.alert(
      t('admin.pendingApprovals.rejectTitle'),
      t('admin.pendingApprovals.rejectMessage', { name: user.name }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          style: 'destructive',
          onPress: async () => {
            try {
              setActionLoading(user._id);
              await adminApi.rejectFarmer(user._id);
              setUsers(prev => prev.filter(u => u._id !== user._id));
              Alert.alert(t('common.success') || 'Success', t('admin.pendingApprovals.rejectedSuccess'));
            } catch (error) {
              console.error('Error rejecting farmer:', error);
              Alert.alert(t('common.error'), t('errors.serverError'));
            } finally {
              setActionLoading(null);
            }
          },
        },
      ]
    );
  };

  const handleViewDetails = (user: User) => {
    navigation.navigate('UserDetail', { userId: user._id });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const renderUserCard = ({ item }: { item: User }) => {
    const isProcessing = actionLoading === item._id;

    return (
      <Card style={styles.userCard}>
        <TouchableOpacity
          style={styles.cardContent}
          onPress={() => handleViewDetails(item)}
          disabled={isProcessing}
        >
          {/* User Avatar */}
          <View style={styles.avatarContainer}>
            {item.profileImage ? (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {item.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Ionicons name="person" size={24} color={Colors.text.inverse} />
              </View>
            )}
            <Badge
              label={t('admin.pendingApprovals.pending')}
              variant="warning"
              size="small"
              style={styles.statusBadge}
            />
          </View>

          {/* User Info */}
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{item.name}</Text>
            <Text style={styles.userEmail}>{item.email}</Text>
            {item.phone && (
              <View style={styles.infoRow}>
                <Ionicons name="call-outline" size={14} color={Colors.text.tertiary} />
                <Text style={styles.infoText}>{item.phone}</Text>
              </View>
            )}
            {item.farmName && (
              <View style={styles.infoRow}>
                <Ionicons name="leaf-outline" size={14} color={Colors.text.tertiary} />
                <Text style={styles.infoText}>{item.farmName}</Text>
              </View>
            )}
            {item.address?.city && (
              <View style={styles.infoRow}>
                <Ionicons name="location-outline" size={14} color={Colors.text.tertiary} />
                <Text style={styles.infoText}>
                  {item.address.city}{item.address.state ? `, ${item.address.state}` : ''}
                </Text>
              </View>
            )}
            <Text style={styles.dateText}>
              {t('admin.pendingApprovals.requestedOn')}: {formatDate(item.createdAt)}
            </Text>
          </View>

          {/* Chevron */}
          <Ionicons name="chevron-forward" size={20} color={Colors.text.tertiary} />
        </TouchableOpacity>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.rejectButton]}
            onPress={() => handleReject(item)}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <ActivityIndicator size="small" color={Colors.error} />
            ) : (
              <>
                <Ionicons name="close-circle-outline" size={20} color={Colors.error} />
                <Text style={styles.rejectButtonText}>{t('admin.pendingApprovals.reject')}</Text>
              </>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.actionButton, styles.approveButton]}
            onPress={() => handleApprove(item)}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <ActivityIndicator size="small" color={Colors.text.inverse} />
            ) : (
              <>
                <Ionicons name="checkmark-circle-outline" size={20} color={Colors.text.inverse} />
                <Text style={styles.approveButtonText}>{t('admin.pendingApprovals.approve')}</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  const renderEmpty = () => {
    if (loading) return null;
    
    return (
      <EmptyState
        icon="checkmark-done-circle-outline"
        title={t('admin.pendingApprovals.emptyTitle')}
        message={t('admin.pendingApprovals.emptyMessage')}
      />
    );
  };

  const renderFooter = () => {
    if (!pagination || pagination.page >= pagination.pages) return null;
    
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={Colors.primary[500]} />
      </View>
    );
  };

  if (loading && users.length === 0) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      <Header
        title={t('admin.pendingApprovals.title')}
        showBack
        onBackPress={() => navigation.goBack()}
      />

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color={Colors.text.tertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('admin.pendingApprovals.searchPlaceholder')}
            placeholderTextColor={Colors.text.tertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setSearchQuery('');
                fetchPendingUsers(true, '');
              }}
            >
              <Ionicons name="close-circle" size={20} color={Colors.text.tertiary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Stats Bar */}
      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          {pagination?.total || 0} {t('admin.pendingApprovals.pendingRequests')}
        </Text>
      </View>

      {/* Users List */}
      <FlatList
        data={users}
        keyExtractor={(item) => item._id}
        renderItem={renderUserCard}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[Colors.primary[500]]}
            tintColor={Colors.primary[500]}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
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
  searchContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.background.elevated,
    borderBottomWidth: 0,
    ...Shadows.sm,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.neutral[100],
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.md,
    height: 52,
  },
  searchInput: {
    flex: 1,
    marginLeft: Spacing.sm,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
  },
  statsBar: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.primary[50],
  },
  statsText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[700],
    fontWeight: '600',
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing['2xl'],
  },
  userCard: {
    marginBottom: Spacing.lg,
    overflow: 'hidden',
    borderRadius: BorderRadius['2xl'],
    ...Shadows.md,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: Spacing.md,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: Colors.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarPlaceholder: {
    backgroundColor: Colors.neutral[400],
  },
  avatarText: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '600',
    color: Colors.text.inverse,
  },
  statusBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  userEmail: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  infoText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginLeft: Spacing.xs,
  },
  dateText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginTop: Spacing.xs,
  },
  actionButtons: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  rejectButton: {
    backgroundColor: Colors.neutral[50],
    borderRightWidth: 1,
    borderRightColor: Colors.border.light,
  },
  approveButton: {
    backgroundColor: Colors.success[500],
  },
  rejectButtonText: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.error,
  },
  approveButtonText: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.text.inverse,
  },
  footer: {
    paddingVertical: Spacing.lg,
    alignItems: 'center',
  },
});

export default PendingApprovalsScreen;

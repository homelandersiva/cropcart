/**
 * Admin Users Screen
 * Complete user management with filtering, search, and actions
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { Header, Loading, EmptyState, Badge, Card } from '../../components/ui';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../../theme';
import { AdminStackParamList } from '../../navigation/types';
import adminApi, { User, PaginationData } from '../../api/adminApi';

type NavigationProp = NativeStackNavigationProp<AdminStackParamList>;

type FilterType = 'all' | 'farmer' | 'consumer' | 'blocked';

const FILTER_OPTIONS: { key: FilterType; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'all', label: 'All Users', icon: 'people' },
  { key: 'farmer', label: 'Farmers', icon: 'leaf' },
  { key: 'consumer', label: 'Consumers', icon: 'cart' },
  { key: 'blocked', label: 'Blocked', icon: 'ban' },
];

const UsersScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pagination, setPagination] = useState<PaginationData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchUsers = useCallback(async (refresh = false, search?: string, filter?: FilterType) => {
    try {
      if (refresh) {
        setRefreshing(true);
      }

      const currentFilter = filter ?? activeFilter;
      const page = refresh ? 1 : (pagination?.page || 0) + 1;

      const params: any = {
        page,
        limit: 20,
        search: search !== undefined ? search : (searchQuery || undefined),
      };

      if (currentFilter === 'farmer') {
        params.role = 'farmer';
      } else if (currentFilter === 'consumer') {
        params.role = 'consumer';
      } else if (currentFilter === 'blocked') {
        params.isBlocked = true;
      }

      const response = await adminApi.getUsers(params);

      if (refresh || page === 1) {
        setUsers(response.data.users);
      } else {
        setUsers(prev => [...prev, ...response.data.users]);
      }
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching users:', error);
      Alert.alert(t('common.error'), t('errors.serverError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [pagination, searchQuery, activeFilter, t]);

  useEffect(() => {
    fetchUsers(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRefresh = () => {
    fetchUsers(true, searchQuery, activeFilter);
  };

  const handleLoadMore = () => {
    if (pagination && pagination.page < pagination.pages && !loading && !refreshing) {
      fetchUsers(false);
    }
  };

  const handleSearch = () => {
    setLoading(true);
    fetchUsers(true, searchQuery, activeFilter);
  };

  const handleFilterChange = (filter: FilterType) => {
    setActiveFilter(filter);
    setLoading(true);
    fetchUsers(true, searchQuery, filter);
  };

  const handleUserPress = (user: User) => {
    navigation.navigate('UserDetail', { userId: user._id });
  };

  const handleToggleBlock = async (user: User) => {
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
            setActionLoading(user._id);
            await adminApi.toggleBlockUser(user._id);
            setUsers(prev =>
              prev.map(u =>
                u._id === user._id ? { ...u, isBlocked: !u.isBlocked } : u
              )
            );
            Alert.alert(
              t('common.success') || 'Success',
              user.isBlocked ? 'User unblocked successfully' : 'User blocked successfully'
            );
          } catch (error) {
            console.error('Error toggling block:', error);
            Alert.alert(t('common.error'), t('errors.serverError'));
          } finally {
            setActionLoading(null);
          }
        },
      },
    ]);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'farmer':
        return <Badge label="Farmer" variant="success" size="small" />;
      case 'consumer':
        return <Badge label="Consumer" variant="info" size="small" />;
      case 'admin':
        return <Badge label="Admin" variant="primary" size="small" />;
      default:
        return <Badge label={role} variant="secondary" size="small" />;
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

  const renderUserItem = ({ item: user }: { item: User }) => (
    <TouchableOpacity
      style={[styles.userCard, user.isBlocked && styles.blockedCard]}
      onPress={() => handleUserPress(user)}
      activeOpacity={0.7}
    >
      <View style={styles.userAvatar}>
        <Ionicons
          name={user.role === 'farmer' ? 'leaf' : 'person'}
          size={24}
          color={user.isBlocked ? Colors.text.tertiary : Colors.primary[500]}
        />
      </View>
      <View style={styles.userInfo}>
        <View style={styles.userHeader}>
          <Text style={[styles.userName, user.isBlocked && styles.blockedText]} numberOfLines={1}>
            {user.name}
          </Text>
          {user.isBlocked && (
            <Badge label="Blocked" variant="error" size="small" />
          )}
        </View>
        <Text style={styles.userEmail} numberOfLines={1}>{user.email}</Text>
        <View style={styles.userMeta}>
          {getRoleBadge(user.role)}
          <Text style={styles.userDate}>Joined {formatDate(user.createdAt)}</Text>
        </View>
        {user.role === 'farmer' && !user.isApproved && (
          <Badge label="Pending Approval" variant="warning" size="small" style={styles.pendingBadge} />
        )}
      </View>
      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => handleToggleBlock(user)}
        disabled={actionLoading === user._id || user.role === 'admin'}
      >
        {actionLoading === user._id ? (
          <ActivityIndicator size="small" color={Colors.primary[500]} />
        ) : (
          <Ionicons
            name={user.isBlocked ? 'lock-open-outline' : 'ban-outline'}
            size={22}
            color={user.role === 'admin' ? Colors.text.tertiary : (user.isBlocked ? Colors.success : Colors.error)}
          />
        )}
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View style={styles.listHeader}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color={Colors.text.tertiary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or email..."
          placeholderTextColor={Colors.text.tertiary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => {
            setSearchQuery('');
            fetchUsers(true, '', activeFilter);
          }}>
            <Ionicons name="close-circle" size={20} color={Colors.text.tertiary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {FILTER_OPTIONS.map(filter => (
          <TouchableOpacity
            key={filter.key}
            style={[
              styles.filterTab,
              activeFilter === filter.key && styles.filterTabActive,
            ]}
            onPress={() => handleFilterChange(filter.key)}
          >
            <Ionicons
              name={filter.icon}
              size={16}
              color={activeFilter === filter.key ? Colors.primary[600] : Colors.text.tertiary}
            />
            <Text
              style={[
                styles.filterTabText,
                activeFilter === filter.key && styles.filterTabTextActive,
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Results Count */}
      {pagination && (
        <Text style={styles.resultsCount}>
          {pagination.total} {pagination.total === 1 ? 'user' : 'users'} found
        </Text>
      )}
    </View>
  );

  const renderFooter = () => {
    if (!pagination || pagination.page >= pagination.pages) return null;
    return (
      <View style={styles.loadingMore}>
        <ActivityIndicator size="small" color={Colors.primary[500]} />
      </View>
    );
  };

  if (loading && users.length === 0) {
    return (
      <View style={styles.container}>
        <Header title={t('admin.users') || 'Users'} />
        <Loading fullScreen />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title={t('admin.users') || 'Users'} />
      <FlatList
        data={users}
        renderItem={renderUserItem}
        keyExtractor={item => item._id}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          <EmptyState
            icon="people-outline"
            title={t('common.noResults')}
            message="No users match your search criteria"
          />
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        contentContainerStyle={styles.listContent}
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
  listContent: {
    flexGrow: 1,
  },
  listHeader: {
    padding: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.elevated,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  searchInput: {
    flex: 1,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    height: 52,
  },
  filterContainer: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    marginRight: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.background.elevated,
    borderWidth: 1.5,
    borderColor: Colors.border.light,
  },
  filterTabActive: {
    backgroundColor: Colors.primary[50],
    borderColor: Colors.primary[500],
    ...Shadows.primary,
  },
  filterTabText: {
    marginLeft: Spacing.xs,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    fontWeight: '600',
  },
  filterTabTextActive: {
    color: Colors.primary[600],
    fontWeight: '700',
  },
  resultsCount: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginTop: Spacing.xs,
    fontWeight: '500',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.elevated,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    padding: Spacing.lg,
    borderRadius: BorderRadius['2xl'],
    ...Shadows.md,
  },
  blockedCard: {
    backgroundColor: Colors.neutral[100],
    opacity: 0.8,
  },
  userAvatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: Colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  userInfo: {
    flex: 1,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  userName: {
    flex: 1,
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginRight: Spacing.sm,
    letterSpacing: -0.3,
  },
  blockedText: {
    color: Colors.text.tertiary,
  },
  userEmail: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  userMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userDate: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginLeft: Spacing.sm,
  },
  pendingBadge: {
    marginTop: Spacing.xs,
  },
  actionButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingMore: {
    paddingVertical: Spacing.xl,
    alignItems: 'center',
  },
});

export default UsersScreen;

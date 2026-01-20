/**
 * Consumer Home Screen
 * Browse nearby products with geolocation
 */

import React, { useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import * as Location from 'expo-location';
import { useAppDispatch, useAppSelector } from '../../store';
import { fetchNearbyProducts, resetNearbyProducts } from '../../store/slices/productsSlice';
import { addToCart } from '../../store/slices/cartSlice';
import { updateUserLocation } from '../../store/slices/authSlice';
import { setUserLocation, setLocationLoading, setLocationError, setSearchQuery, setSearchRadius } from '../../store/slices/uiSlice';
import { Header, Loading, EmptyState, ProductCard, LanguageSwitcher } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { ConsumerStackParamList } from '../../navigation/types';
import { Product } from '../../api';

type HomeNavigationProp = NativeStackNavigationProp<ConsumerStackParamList>;

const RADIUS_OPTIONS = [5000, 10000, 25000, 50000]; // 5km, 10km, 25km, 50km

const HomeScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<HomeNavigationProp>();
  const dispatch = useAppDispatch();
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const { nearbyProducts, nearbyLoading, nearbyError, nearbyPagination } = useAppSelector((state) => state.products);
  const { userLocation, isLocationLoading, searchQuery, searchRadius } = useAppSelector((state) => state.ui);
  const { user } = useAppSelector((state) => state.auth);

  const requestLocation = useCallback(async (updateBackend = false) => {
    dispatch(setLocationLoading(true));
    
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        dispatch(setLocationError(t('location.permissionDenied')));
        dispatch(setLocationLoading(false));
        return null;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = location.coords;
      
      dispatch(setUserLocation({
        latitude,
        longitude,
      }));
      dispatch(setLocationLoading(false));

      // Update location to backend if requested
      if (updateBackend) {
        try {
          await dispatch(updateUserLocation([longitude, latitude])).unwrap();
          console.log('Consumer location updated to backend');
        } catch (error) {
          console.error('Failed to update location to backend:', error);
        }
      }

      return { latitude, longitude };
    } catch (error) {
      dispatch(setLocationError(t('location.fetchError')));
      dispatch(setLocationLoading(false));
      return null;
    }
  }, [dispatch, t]);

  // Note: Location is updated by RootNavigator on app open
  // We only update here when user explicitly pulls to refresh

  // Fetch products when location is available
  useEffect(() => {
    if (userLocation) {
      loadProducts(true);
    }
  }, [userLocation, searchRadius]);

  const loadProducts = useCallback((refresh = false) => {
    if (!userLocation) return;

    if (refresh) {
      dispatch(resetNearbyProducts());
    }

    const page = refresh ? 1 : (nearbyPagination?.page || 0) + 1;

    dispatch(fetchNearbyProducts({
      lat: userLocation.latitude,
      lng: userLocation.longitude,
      radius: searchRadius,
      page,
      limit: 10,
      search: searchQuery || undefined,
    }));
  }, [dispatch, userLocation, searchRadius, searchQuery, nearbyPagination]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    
    // First update location (and send to backend)
    const newLocation = await requestLocation(true);
    
    // Then load products with new or existing location
    if (newLocation || userLocation) {
      const location = newLocation || userLocation;
      dispatch(resetNearbyProducts());
      dispatch(fetchNearbyProducts({
        lat: location!.latitude,
        lng: location!.longitude,
        radius: searchRadius,
        page: 1,
        limit: 10,
        search: searchQuery || undefined,
      }));
    }
    
    setIsRefreshing(false);
  }, [dispatch, requestLocation, userLocation, searchRadius, searchQuery]);

  const handleLoadMore = () => {
    if (nearbyPagination && nearbyPagination.page < nearbyPagination.pages && !nearbyLoading) {
      loadProducts(false);
    }
  };

  const handleProductPress = (product: Product) => {
    navigation.navigate('ProductDetail', { productId: product._id });
  };

  const handleAddToCart = (product: Product) => {
    dispatch(addToCart({ product, quantity: 1 }));
  };

  const handleSearch = () => {
    loadProducts(true);
  };

  const formatRadius = (meters: number) => {
    return `${meters / 1000} km`;
  };

  const renderHeader = () => (
    <View style={styles.listHeader}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search-outline" size={20} color={Colors.text.tertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('products.searchPlaceholder')}
            placeholderTextColor={Colors.text.tertiary}
            value={searchQuery}
            onChangeText={(text) => dispatch(setSearchQuery(text))}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => {
              dispatch(setSearchQuery(''));
              loadProducts(true);
            }}>
              <Ionicons name="close-circle" size={20} color={Colors.text.tertiary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Radius Filter */}
      <View style={styles.filterContainer}>
        <Text style={styles.filterLabel}>{t('products.radius')}:</Text>
        <View style={styles.radiusOptions}>
          {RADIUS_OPTIONS.map((radius) => (
            <TouchableOpacity
              key={radius}
              style={[
                styles.radiusOption,
                searchRadius === radius && styles.radiusOptionActive,
              ]}
              onPress={() => dispatch(setSearchRadius(radius))}
            >
              <Text
                style={[
                  styles.radiusOptionText,
                  searchRadius === radius && styles.radiusOptionTextActive,
                ]}
              >
                {formatRadius(radius)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Results Count */}
      {nearbyPagination && (
        <Text style={styles.resultsCount}>
          {t('products.found', { count: nearbyPagination.total })}
        </Text>
      )}
    </View>
  );

  const renderProduct = ({ item, index }: { item: Product; index: number }) => (
    <View style={styles.productWrapper}>
      <ProductCard
        product={item}
        onPress={() => handleProductPress(item)}
        onAddToCart={() => handleAddToCart(item)}
        showDistance
      />
    </View>
  );

  const renderEmpty = () => {
    if (nearbyLoading) return null;
    
    if (!userLocation) {
      return (
        <EmptyState
          icon="location-outline"
          title={t('location.enableTitle')}
          message={t('location.enableMessage')}
          actionLabel={t('location.enable')}
          onAction={requestLocation}
        />
      );
    }

    return (
      <EmptyState
        icon="leaf-outline"
        title={t('products.emptyTitle')}
        message={t('products.emptyMessage')}
      />
    );
  };

  const renderFooter = () => {
    if (!nearbyLoading || !nearbyProducts.length) return null;
    return <Loading size="small" style={styles.footer} />;
  };

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <View style={styles.headerContainer}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>{t('home.greeting')}, {user?.name || 'User'}!</Text>
            <Text style={styles.subtitle}>{t('home.subtitle')}</Text>
          </View>
          <LanguageSwitcher compact />
        </View>
      </View>

      {/* Location Loading */}
      {isLocationLoading && (
        <Loading fullScreen message={t('location.fetching')} />
      )}

      {/* Products List */}
      {!isLocationLoading && (
        <FlatList
          data={nearbyProducts}
          keyExtractor={(item) => item._id}
          renderItem={renderProduct}
          numColumns={2}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.row}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[Colors.primary[500]]}
              tintColor={Colors.primary[500]}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  headerContainer: {
    backgroundColor: Colors.primary[500],
    paddingTop: 56,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    borderBottomLeftRadius: BorderRadius['3xl'],
    borderBottomRightRadius: BorderRadius['3xl'],
    ...Shadows.lg,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: '700',
    color: Colors.white,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.white,
    opacity: 0.9,
    fontWeight: '500',
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: Spacing['3xl'],
  },
  listHeader: {
    padding: Spacing.lg,
  },
  searchContainer: {
    marginBottom: Spacing.base,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.elevated,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.base,
    height: 52,
    ...Shadows.md,
  },
  searchInput: {
    flex: 1,
    marginLeft: Spacing.md,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    fontWeight: '400',
  },
  filterContainer: {
    marginBottom: Spacing.base,
  },
  filterLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
    letterSpacing: 0.2,
  },
  radiusOptions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  radiusOption: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.background.elevated,
    ...Shadows.xs,
  },
  radiusOptionActive: {
    backgroundColor: Colors.primary[500],
    ...Shadows.primary,
  },
  radiusOptionText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
  radiusOptionTextActive: {
    color: Colors.white,
  },
  resultsCount: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    fontWeight: '500',
    marginTop: Spacing.sm,
  },
  row: {
    paddingHorizontal: Spacing.md,
  },
  productWrapper: {
    flex: 1,
    maxWidth: '50%',
  },
  footer: {
    padding: Spacing.lg,
  },
});

export default HomeScreen;

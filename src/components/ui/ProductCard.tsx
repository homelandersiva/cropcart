/**
 * Product Card Component
 * Display product in grid/list view
 */

import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Product } from '../../api';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import Badge from './Badge';

// Placeholder image - a gray square with icon
const PLACEHOLDER_IMAGE = 'https://via.placeholder.com/150/E0E0E0/757575?text=No+Image';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  onAddToCart?: () => void;
  showDistance?: boolean;
  horizontal?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  onAddToCart,
  showDistance = false,
  horizontal = false,
}) => {
  const { i18n } = useTranslation();
  const isEnglish = i18n.language === 'en';

  // Get product name based on current language
  const productName = isEnglish ? product.name_en : product.name_ta;
  const productDescription = isEnglish ? product.description_en : product.description_ta;

  // Format distance if available
  const formatDistance = (meters?: number) => {
    if (!meters) return null;
    if (meters < 1000) {
      return `${Math.round(meters)} m`;
    }
    return `${(meters / 1000).toFixed(1)} km`;
  };

  // Format price
  const formatPrice = (price: number) => {
    return `₹${price.toFixed(0)}`;
  };

  const isOutOfStock = product.stock === 0;

  if (horizontal) {
    return (
      <TouchableOpacity
        style={styles.horizontalContainer}
        onPress={onPress}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={productName}
      >
        <Image
          source={{ uri: product.image || PLACEHOLDER_IMAGE }}
          style={styles.horizontalImage}
        />
        <View style={styles.horizontalContent}>
          <Text style={styles.name} numberOfLines={1}>
            {productName}
          </Text>
          <Text style={styles.description} numberOfLines={2}>
            {productDescription}
          </Text>
          <View style={styles.horizontalFooter}>
            <Text style={styles.price}>{formatPrice(product.price)}/{product.unit}</Text>
            {showDistance && product.distance && (
              <View style={styles.distanceContainer}>
                <Ionicons name="location-outline" size={14} color={Colors.textMuted} />
                <Text style={styles.distance}>{formatDistance(product.distance)}</Text>
              </View>
            )}
          </View>
        </View>
        {isOutOfStock && (
          <Badge
            label="Out of Stock"
            variant="error"
            size="small"
            style={styles.horizontalBadge}
          />
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={productName}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: product.image || PLACEHOLDER_IMAGE }}
          style={styles.image}
        />
        {isOutOfStock && (
          <View style={styles.outOfStockOverlay}>
            <Text style={styles.outOfStockText}>Out of Stock</Text>
          </View>
        )}
        {!isOutOfStock && onAddToCart && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={(e) => {
              e.stopPropagation();
              onAddToCart();
            }}
            accessibilityLabel="Add to cart"
            accessibilityRole="button"
          >
            <Ionicons name="add" size={20} color={Colors.white} />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {productName}
        </Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          <Text style={styles.unit}>/{product.unit}</Text>
        </View>
        {showDistance && product.distance && (
          <View style={styles.distanceContainer}>
            <Ionicons name="location-outline" size={12} color={Colors.textMuted} />
            <Text style={styles.distance}>{formatDistance(product.distance)}</Text>
          </View>
        )}
        {product.farmer && (
          <Text style={styles.farmer} numberOfLines={1}>
            {product.farmer.name}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // Grid Card
  container: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.large,
    overflow: 'hidden',
    ...Shadows.small,
    flex: 1,
    margin: Spacing.xs,
  },
  imageContainer: {
    position: 'relative',
    aspectRatio: 1,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  outOfStockText: {
    color: Colors.white,
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
  },
  addButton: {
    position: 'absolute',
    right: Spacing.xs,
    bottom: Spacing.xs,
    backgroundColor: Colors.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.small,
  },
  content: {
    padding: Spacing.sm,
  },
  name: {
    fontSize: Typography.fontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.primary,
  },
  unit: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textMuted,
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  distance: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textMuted,
    marginLeft: 2,
  },
  farmer: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  description: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },

  // Horizontal Card
  horizontalContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.large,
    overflow: 'hidden',
    ...Shadows.small,
    marginBottom: Spacing.sm,
  },
  horizontalImage: {
    width: 100,
    height: 100,
    resizeMode: 'cover',
  },
  horizontalContent: {
    flex: 1,
    padding: Spacing.sm,
    justifyContent: 'center',
  },
  horizontalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  horizontalBadge: {
    position: 'absolute',
    top: Spacing.xs,
    right: Spacing.xs,
  },
});

export default ProductCard;

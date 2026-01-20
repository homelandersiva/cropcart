/**
 * Product Detail Screen
 * Full product details with add to cart functionality
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../store';
import { fetchProductDetails, clearSelectedProduct } from '../../store/slices/productsSlice';
import { addToCart } from '../../store/slices/cartSlice';
import { Header, Button, Badge, Loading, Card } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { ConsumerStackParamList } from '../../navigation/types';

type ProductDetailNavigationProp = NativeStackNavigationProp<ConsumerStackParamList>;

const ProductDetailScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<ProductDetailNavigationProp>();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  
  const productId: string = route.params?.productId;
  const { selectedProduct, selectedLoading } = useAppSelector((state) => state.products);
  const { items } = useAppSelector((state) => state.cart);
  const { user } = useAppSelector((state) => state.auth);
  
  const [quantity, setQuantity] = useState(1);
  const isEnglish = i18n.language === 'en';
  const isConsumer = user?.role === 'consumer';

  useEffect(() => {
    if (productId) {
      dispatch(fetchProductDetails(productId));
    }
    return () => {
      dispatch(clearSelectedProduct());
    };
  }, [productId, dispatch]);

  const product = selectedProduct;
  const isLoading = selectedLoading;
  const cartItem = items.find((item) => item.product._id === productId);
  const currentCartQuantity = cartItem?.quantity || 0;
  const availableStock = product ? product.stock - currentCartQuantity : 0;

  const handleQuantityChange = (delta: number) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1 && newQuantity <= availableStock) {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    
    dispatch(addToCart({ product, quantity }));
    Alert.alert(
      t('cart.addedToCart'),
      t('cart.itemAddedMessage', { name: isEnglish ? product.name_en : product.name_ta }),
      [
        { text: t('common.ok'), style: 'cancel' },
        { text: t('cart.viewCart'), onPress: () => navigation.goBack() },
      ]
    );
    setQuantity(1);
  };

  const formatPrice = (price: number) => `₹${price.toFixed(0)}`;

  if (isLoading) {
    return <Loading fullScreen message={t('common.loading')} />;
  }

  if (!product) {
    return (
      <View style={styles.container}>
        <Header title={t('products.productDetails')} showBack />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={Colors.error} />
          <Text style={styles.errorText}>{t('errors.notFound')}</Text>
          <Button
            title={t('common.back')}
            variant="primary"
            onPress={() => navigation.goBack()}
          />
        </View>
      </View>
    );
  }

  const productName = isEnglish ? product.name_en : product.name_ta;
  const description = isEnglish ? product.description_en : product.description_ta;

  return (
    <View style={styles.container}>
      <Header title={t('products.productDetails')} showBack />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: product.imageUrl || 'https://via.placeholder.com/400x300?text=No+Image' }}
            style={styles.productImage}
            resizeMode="cover"
          />
          {product.isOrganic && (
            <View style={styles.organicBadge}>
              <Ionicons name="leaf" size={16} color="#FFFFFF" />
              <Text style={styles.organicText}>{t('products.organic')}</Text>
            </View>
          )}
        </View>

        {/* Product Info */}
        <View style={styles.infoContainer}>
          <View style={styles.titleRow}>
            <Text style={styles.productName}>{productName}</Text>
            <Badge
              label={t(`products.categories.${product.category}`)}
              variant="primary"
            />
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice(product.price)}</Text>
            <Text style={styles.unit}>/ {product.unit}</Text>
          </View>

          <View style={styles.stockRow}>
            <Ionicons
              name={product.stock > 0 ? 'checkmark-circle' : 'close-circle'}
              size={20}
              color={product.stock > 0 ? Colors.success : Colors.error}
            />
            <Text style={[
              styles.stockText,
              { color: product.stock > 0 ? Colors.success : Colors.error }
            ]}>
              {product.stock > 0
                ? t('products.available') + ` (${product.stock} ${product.unit})`
                : t('products.outOfStock')}
            </Text>
          </View>

          {/* Description */}
          {description && (
            <Card variant="flat" padding="medium" style={styles.descriptionCard}>
              <Text style={styles.sectionTitle}>{t('products.description')}</Text>
              <Text style={styles.description}>{description}</Text>
            </Card>
          )}

          {/* Farmer Info */}
          {product.farmer && (
            <Card variant="elevated" padding="medium" style={styles.farmerCard}>
              <Text style={styles.sectionTitle}>{t('products.farmerInfo')}</Text>
              <View style={styles.farmerInfo}>
                <View style={styles.farmerAvatar}>
                  <Ionicons name="person" size={24} color={Colors.primary[500]} />
                </View>
                <View style={styles.farmerDetails}>
                  <Text style={styles.farmerName}>{product.farmer.name}</Text>
                  {product.farmer.farmName && (
                    <Text style={styles.farmName}>{product.farmer.farmName}</Text>
                  )}
                  {product.farmer.phone && (
                    <View style={styles.phoneRow}>
                      <Ionicons name="call-outline" size={14} color={Colors.text.tertiary} />
                      <Text style={styles.phoneText}>{product.farmer.phone}</Text>
                    </View>
                  )}
                </View>
              </View>
            </Card>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action Bar - Only show for consumers */}
      {isConsumer && product.stock > 0 && (
        <View style={[styles.bottomBar, { paddingBottom: insets.bottom > 0 ? insets.bottom : Spacing.md }]}>
          <View style={styles.quantitySelector}>
            <TouchableOpacity
              style={[styles.quantityButton, quantity <= 1 && styles.quantityButtonDisabled]}
              onPress={() => handleQuantityChange(-1)}
              disabled={quantity <= 1}
            >
              <Ionicons name="remove" size={20} color={quantity <= 1 ? Colors.neutral[400] : Colors.primary[500]} />
            </TouchableOpacity>
            <Text style={styles.quantityText}>{quantity}</Text>
            <TouchableOpacity
              style={[styles.quantityButton, quantity >= availableStock && styles.quantityButtonDisabled]}
              onPress={() => handleQuantityChange(1)}
              disabled={quantity >= availableStock}
            >
              <Ionicons name="add" size={20} color={quantity >= availableStock ? Colors.neutral[400] : Colors.primary[500]} />
            </TouchableOpacity>
          </View>
          
          <Button
            title={`${t('products.addToCart')} - ${formatPrice(product.price * quantity)}`}
            variant="primary"
            onPress={handleAddToCart}
            style={styles.addToCartButton}
            leftIcon={<Ionicons name="cart" size={20} color="#FFFFFF" />}
          />
        </View>
      )}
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
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 320,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  organicBadge: {
    position: 'absolute',
    top: Spacing.lg,
    left: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.success,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  organicText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.sm,
    fontWeight: '700',
    marginLeft: 6,
  },
  infoContainer: {
    padding: Spacing.xl,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  productName: {
    flex: 1,
    fontSize: Typography.fontSize.xl,
    fontWeight: '800',
    color: Colors.text.primary,
    marginRight: Spacing.md,
    letterSpacing: -0.5,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: Spacing.md,
  },
  price: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: '800',
    color: Colors.primary[600],
    letterSpacing: -0.5,
  },
  unit: {
    fontSize: Typography.fontSize.base,
    color: Colors.text.tertiary,
    marginLeft: 6,
    fontWeight: '500',
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  stockText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    marginLeft: Spacing.sm,
  },
  descriptionCard: {
    marginBottom: Spacing.base,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.md,
    letterSpacing: -0.2,
  },
  description: {
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    lineHeight: 26,
    fontWeight: '500',
  },
  farmerCard: {
    marginBottom: Spacing.base,
  },
  farmerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  farmerAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.base,
  },
  farmerDetails: {
    flex: 1,
  },
  farmerName: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  farmName: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginTop: 4,
    fontWeight: '500',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  phoneText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginLeft: 6,
    fontWeight: '500',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.base,
    backgroundColor: Colors.background.elevated,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    ...Shadows.lg,
  },
  quantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.xl,
    marginRight: Spacing.base,
  },
  quantityButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonDisabled: {
    opacity: 0.5,
  },
  quantityText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    minWidth: 36,
    textAlign: 'center',
  },
  addToCartButton: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  errorText: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.secondary,
    marginVertical: Spacing.xl,
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default ProductDetailScreen;

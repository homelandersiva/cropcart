/**
 * Farmer Edit Product Screen
 * Form to edit existing product
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import * as ImagePicker from 'expo-image-picker';
import { useAppDispatch, useAppSelector } from '../../store';
import { updateProduct, fetchProductDetails, clearSelectedProduct } from '../../store/slices/productsSlice';
import { Header, Button, Card, Input, Loading } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { FarmerStackParamList } from '../../navigation/types';

type EditProductNavigationProp = NativeStackNavigationProp<FarmerStackParamList>;

interface ProductFormData {
  name_en: string;
  name_ta: string;
  description_en: string;
  description_ta: string;
  category: string;
  price: string;
  unit: string;
  stock: string;
  isOrganic: boolean;
  isActive: boolean;
}

const CATEGORIES = [
  { value: 'vegetables', icon: '🥬' },
  { value: 'fruits', icon: '🍎' },
  { value: 'grains', icon: '🌾' },
  { value: 'dairy', icon: '🥛' },
  { value: 'spices', icon: '🌶️' },
  { value: 'pulses', icon: '🫘' },
  { value: 'others', icon: '📦' },
];

const UNITS = [
  { value: 'kg', label: 'Kilogram' },
  { value: 'g', label: 'Gram' },
  { value: 'l', label: 'Litre' },
  { value: 'ml', label: 'Millilitre' },
  { value: 'piece', label: 'Piece' },
  { value: 'dozen', label: 'Dozen' },
  { value: 'bundle', label: 'Bundle' },
];

const EditProductScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<EditProductNavigationProp>();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  
  const productId: string = route.params?.productId;
  const { selectedProduct, selectedLoading, createLoading } = useAppSelector((state) => state.products);
  
  const [selectedImage, setSelectedImage] = useState<any>(null);
  const [isOrganic, setIsOrganic] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ProductFormData>({
    defaultValues: {
      name_en: '',
      name_ta: '',
      description_en: '',
      description_ta: '',
      category: '',
      price: '',
      unit: 'kg',
      stock: '',
      isOrganic: false,
      isActive: true,
    },
  });

  const selectedCategory = watch('category');
  const selectedUnit = watch('unit');

  useEffect(() => {
    if (productId) {
      dispatch(fetchProductDetails(productId));
    }
    return () => {
      dispatch(clearSelectedProduct());
    };
  }, [productId]);

  useEffect(() => {
    if (selectedProduct) {
      reset({
        name_en: selectedProduct.name_en,
        name_ta: selectedProduct.name_ta,
        description_en: selectedProduct.description_en || '',
        description_ta: selectedProduct.description_ta || '',
        category: selectedProduct.category,
        price: selectedProduct.price.toString(),
        unit: selectedProduct.unit,
        stock: selectedProduct.stock.toString(),
        isOrganic: selectedProduct.isOrganic,
        isActive: selectedProduct.isActive,
      });
      setIsOrganic(selectedProduct.isOrganic);
      setIsActive(selectedProduct.isActive);
    }
  }, [selectedProduct]);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (!permissionResult.granted) {
      Alert.alert(t('common.error'), 'Permission to access gallery is required!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage({
        uri: result.assets[0].uri,
        type: 'image/jpeg',
        name: 'product.jpg',
      });
    }
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    
    if (!permissionResult.granted) {
      Alert.alert(t('common.error'), 'Permission to access camera is required!');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage({
        uri: result.assets[0].uri,
        type: 'image/jpeg',
        name: 'product.jpg',
      });
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      t('products.uploadImage'),
      'Choose an option',
      [
        { text: 'Take Photo', onPress: takePhoto },
        { text: 'Choose from Gallery', onPress: pickImage },
        { text: t('common.cancel'), style: 'cancel' },
      ]
    );
  };

  const onSubmit = async (data: ProductFormData) => {
    if (!data.category) {
      Alert.alert(t('common.error'), t('products.selectCategory'));
      return;
    }

    try {
      const productData = {
        name_en: data.name_en.trim(),
        name_ta: data.name_ta.trim() || data.name_en.trim(),
        description_en: data.description_en.trim(),
        description_ta: data.description_ta.trim() || data.description_en.trim(),
        category: data.category as any,
        price: parseFloat(data.price),
        unit: data.unit as any,
        stock: parseInt(data.stock),
        isOrganic,
        isActive,
      };

      await dispatch(updateProduct({
        id: productId,
        data: productData,
        imageFile: selectedImage,
      })).unwrap();

      Alert.alert(
        t('success.updated'),
        t('products.productUpdated'),
        [{ text: t('common.ok'), onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert(t('common.error'), error || 'Failed to update product');
    }
  };

  if (selectedLoading) {
    return (
      <View style={styles.container}>
        <Header title={t('products.editProduct')} showBack />
        <Loading fullScreen message="Loading product..." />
      </View>
    );
  }

  const currentImageUrl = selectedImage?.uri || selectedProduct?.imageUrl;

  return (
    <View style={styles.container}>
      <Header title={t('products.editProduct')} showBack />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Image Upload */}
          <Card variant="elevated" padding="medium" style={styles.section}>
            <Text style={styles.sectionTitle}>{t('products.uploadImage')}</Text>
            <TouchableOpacity style={styles.imageUpload} onPress={showImageOptions}>
              {currentImageUrl ? (
                <Image source={{ uri: currentImageUrl }} style={styles.uploadedImage} />
              ) : (
                <View style={styles.uploadPlaceholder}>
                  <Ionicons name="camera-outline" size={48} color={Colors.neutral[400]} />
                  <Text style={styles.uploadText}>Tap to add product image</Text>
                </View>
              )}
              <View style={styles.imageOverlay}>
                <Ionicons name="camera" size={20} color={Colors.text.inverse} />
              </View>
            </TouchableOpacity>
          </Card>

          {/* Active Status */}
          <Card variant="elevated" padding="medium" style={styles.section}>
            <TouchableOpacity 
              style={styles.toggleRow}
              onPress={() => setIsActive(!isActive)}
            >
              <View style={styles.toggleInfo}>
                <Ionicons 
                  name={isActive ? 'eye-outline' : 'eye-off-outline'} 
                  size={24} 
                  color={isActive ? Colors.success : Colors.text.tertiary} 
                />
                <View style={styles.toggleTextContainer}>
                  <Text style={styles.toggleLabel}>{t('products.available')}</Text>
                  <Text style={styles.toggleHint}>
                    {isActive ? 'Product is visible to customers' : 'Product is hidden from customers'}
                  </Text>
                </View>
              </View>
              <View style={[styles.checkbox, isActive && styles.checkboxActive]}>
                {isActive && <Ionicons name="checkmark" size={18} color={Colors.text.inverse} />}
              </View>
            </TouchableOpacity>
          </Card>

          {/* Product Names */}
          <Card variant="elevated" padding="medium" style={styles.section}>
            <Text style={styles.sectionTitle}>{t('products.productName')}</Text>
            
            <Controller
              control={control}
              name="name_en"
              rules={{ required: t('validation.required') }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={t('products.productNameEn')}
                  placeholder="e.g., Fresh Tomatoes"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.name_en?.message}
                  leftIcon="leaf-outline"
                />
              )}
            />
            
            <Controller
              control={control}
              name="name_ta"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={t('products.productNameTa')}
                  placeholder="எ.கா., புதிய தக்காளி"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  leftIcon="language-outline"
                  containerStyle={styles.inputMargin}
                />
              )}
            />
          </Card>

          {/* Category Selection */}
          <Card variant="elevated" padding="medium" style={styles.section}>
            <Text style={styles.sectionTitle}>{t('products.category')}</Text>
            <View style={styles.categoriesGrid}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.value}
                  style={[
                    styles.categoryItem,
                    selectedCategory === cat.value && styles.categoryItemActive,
                  ]}
                  onPress={() => setValue('category', cat.value)}
                >
                  <Text style={styles.categoryIcon}>{cat.icon}</Text>
                  <Text style={[
                    styles.categoryLabel,
                    selectedCategory === cat.value && styles.categoryLabelActive,
                  ]}>
                    {t(`products.categories.${cat.value}`)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card>

          {/* Price & Stock */}
          <Card variant="elevated" padding="medium" style={styles.section}>
            <Text style={styles.sectionTitle}>{t('products.price')} & {t('products.stock')}</Text>
            
            <View style={styles.rowInputs}>
              <View style={styles.halfInput}>
                <Controller
                  control={control}
                  name="price"
                  rules={{ 
                    required: t('validation.required'),
                    pattern: { value: /^\d+(\.\d{1,2})?$/, message: 'Invalid price' }
                  }}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label={t('products.price')}
                      placeholder="0.00"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      keyboardType="decimal-pad"
                      error={errors.price?.message}
                      leftIcon="cash-outline"
                    />
                  )}
                />
              </View>
              <View style={styles.halfInput}>
                <Controller
                  control={control}
                  name="stock"
                  rules={{ 
                    required: t('validation.required'),
                    pattern: { value: /^\d+$/, message: 'Invalid stock' }
                  }}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label={t('products.stock')}
                      placeholder="0"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      keyboardType="number-pad"
                      error={errors.stock?.message}
                      leftIcon="cube-outline"
                    />
                  )}
                />
              </View>
            </View>

            {/* Unit Selection */}
            <Text style={styles.subLabel}>{t('products.unit')}</Text>
            <View style={styles.unitsGrid}>
              {UNITS.map((unit) => (
                <TouchableOpacity
                  key={unit.value}
                  style={[
                    styles.unitItem,
                    selectedUnit === unit.value && styles.unitItemActive,
                  ]}
                  onPress={() => setValue('unit', unit.value)}
                >
                  <Text style={[
                    styles.unitLabel,
                    selectedUnit === unit.value && styles.unitLabelActive,
                  ]}>
                    {t(`products.units.${unit.value}`) || unit.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card>

          {/* Description */}
          <Card variant="elevated" padding="medium" style={styles.section}>
            <Text style={styles.sectionTitle}>{t('products.description')}</Text>
            
            <Controller
              control={control}
              name="description_en"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={t('products.descriptionEn')}
                  placeholder="Describe your product..."
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  multiline
                  numberOfLines={3}
                  leftIcon="document-text-outline"
                />
              )}
            />
            
            <Controller
              control={control}
              name="description_ta"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={t('products.descriptionTa')}
                  placeholder="உங்கள் தயாரிப்பை விவரிக்கவும்..."
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  multiline
                  numberOfLines={3}
                  leftIcon="language-outline"
                  containerStyle={styles.inputMargin}
                />
              )}
            />
          </Card>

          {/* Organic Toggle */}
          <Card variant="elevated" padding="medium" style={styles.section}>
            <TouchableOpacity 
              style={styles.toggleRow}
              onPress={() => setIsOrganic(!isOrganic)}
            >
              <View style={styles.toggleInfo}>
                <Text style={styles.organicIcon}>🌿</Text>
                <View style={styles.toggleTextContainer}>
                  <Text style={styles.toggleLabel}>{t('products.organic')}</Text>
                  <Text style={styles.toggleHint}>Mark if this product is organically grown</Text>
                </View>
              </View>
              <View style={[styles.checkbox, isOrganic && styles.checkboxActive]}>
                {isOrganic && <Ionicons name="checkmark" size={18} color={Colors.text.inverse} />}
              </View>
            </TouchableOpacity>
          </Card>

          {/* Submit Button */}
          <Button
            title={t('common.save')}
            onPress={handleSubmit(onSubmit)}
            fullWidth
            loading={createLoading}
            style={styles.submitButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing['3xl'],
  },
  section: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  imageUpload: {
    width: '100%',
    height: 200,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  uploadPlaceholder: {
    flex: 1,
    backgroundColor: Colors.neutral[100],
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.border.light,
    borderStyle: 'dashed',
    borderRadius: BorderRadius.lg,
  },
  uploadedImage: {
    width: '100%',
    height: '100%',
  },
  uploadText: {
    marginTop: Spacing.sm,
    fontSize: Typography.fontSize.base,
    color: Colors.text.tertiary,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  toggleTextContainer: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  toggleLabel: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  toggleHint: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
  organicIcon: {
    fontSize: 28,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: Colors.border.medium,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: {
    backgroundColor: Colors.primary[500],
    borderColor: Colors.primary[500],
  },
  inputMargin: {
    marginTop: Spacing.md,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -Spacing.xs,
  },
  categoryItem: {
    width: '33.33%',
    padding: Spacing.xs,
  },
  categoryItemActive: {},
  categoryIcon: {
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 4,
  },
  categoryLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  categoryLabelActive: {
    color: Colors.primary[600],
    fontWeight: '600',
  },
  rowInputs: {
    flexDirection: 'row',
    marginHorizontal: -Spacing.xs,
  },
  halfInput: {
    flex: 1,
    paddingHorizontal: Spacing.xs,
  },
  subLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '500',
    color: Colors.text.secondary,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  unitsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  unitItem: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    margin: 4,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.neutral[100],
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  unitItemActive: {
    backgroundColor: Colors.primary[50],
    borderColor: Colors.primary[500],
  },
  unitLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  unitLabelActive: {
    color: Colors.primary[600],
    fontWeight: '600',
  },
  submitButton: {
    marginTop: Spacing.md,
  },
});

export default EditProductScreen;

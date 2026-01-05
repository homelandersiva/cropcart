/**
 * Products API Services
 * Handles product related API calls
 */

import api from './config';

// Types
export interface Product {
  _id: string;
  farmerId: string | {
    _id: string;
    name: string;
    phone?: string;
    farmName?: string;
  };
  name_en: string;
  name_ta: string;
  description_en?: string;
  description_ta?: string;
  category: 'vegetables' | 'fruits' | 'grains' | 'dairy' | 'spices' | 'pulses' | 'others';
  price: number;
  unit: 'kg' | 'g' | 'l' | 'ml' | 'piece' | 'dozen' | 'bundle';
  stock: number;
  imageUrl?: string;
  isActive: boolean;
  isOrganic: boolean;
  location: {
    type: 'Point';
    coordinates: [number, number];
  };
  distance?: number; // Distance from user in meters
  farmerName?: string;
  farmerPhone?: string;
  averageRating?: number;
  totalRatings?: number;
  farmer?: {
    _id: string;
    name: string;
    phone?: string;
    farmName?: string;
  };
  createdAt: string;
}

export interface CreateProductData {
  name_en: string;
  name_ta: string;
  description_en?: string;
  description_ta?: string;
  category: string;
  price: number;
  unit: string;
  stock: number;
  isOrganic?: boolean;
  location?: {
    type: 'Point';
    coordinates: [number, number];
  };
  harvestDate?: string;
  expiryDate?: string;
}

export interface ProductsResponse {
  success: boolean;
  data: {
    products: Product[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export interface SingleProductResponse {
  success: boolean;
  data: {
    product: Product;
  };
}

export interface NearbyProductsParams {
  lat: number;
  lng: number;
  radius?: number;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  isOrganic?: boolean;
  page?: number;
  limit?: number;
  search?: string;
}

/**
 * Get nearby products (sorted by distance)
 */
export const getNearbyProducts = async (
  params: NearbyProductsParams
): Promise<ProductsResponse> => {
  const response = await api.get<ProductsResponse>('/products/nearby', { params });
  return response.data;
};

/**
 * Get all products (with filters)
 */
export const getAllProducts = async (params?: {
  page?: number;
  limit?: number;
  category?: string;
  isOrganic?: boolean;
  search?: string;
}): Promise<ProductsResponse> => {
  const response = await api.get<ProductsResponse>('/products', { params });
  return response.data;
};

/**
 * Get single product by ID
 */
export const getProduct = async (id: string): Promise<SingleProductResponse> => {
  const response = await api.get<SingleProductResponse>(`/products/${id}`);
  return response.data;
};

/**
 * Get farmer's own products
 */
export const getFarmerProducts = async (params?: {
  page?: number;
  limit?: number;
  isActive?: boolean;
}): Promise<ProductsResponse> => {
  const response = await api.get<ProductsResponse>('/products/farmer/my-products', { params });
  return response.data;
};

/**
 * Create new product (Farmer only)
 */
export const createProduct = async (
  data: CreateProductData,
  imageFile?: any
): Promise<SingleProductResponse> => {
  // If image is included, use FormData
  if (imageFile) {
    const formData = new FormData();
    
    // Append all text fields
    Object.keys(data).forEach((key) => {
      const value = (data as any)[key];
      if (value !== undefined && value !== null) {
        if (typeof value === 'object') {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, String(value));
        }
      }
    });
    
    // Append image
    formData.append('image', {
      uri: imageFile.uri,
      type: imageFile.type || 'image/jpeg',
      name: imageFile.name || 'product.jpg',
    } as any);

    const response = await api.post<SingleProductResponse>('/products', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  const response = await api.post<SingleProductResponse>('/products', data);
  return response.data;
};

/**
 * Update product (Farmer only)
 */
export const updateProduct = async (
  id: string,
  data: Partial<CreateProductData>,
  imageFile?: any
): Promise<SingleProductResponse> => {
  if (imageFile) {
    const formData = new FormData();
    
    Object.keys(data).forEach((key) => {
      const value = (data as any)[key];
      if (value !== undefined && value !== null) {
        if (typeof value === 'object') {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, String(value));
        }
      }
    });
    
    formData.append('image', {
      uri: imageFile.uri,
      type: imageFile.type || 'image/jpeg',
      name: imageFile.name || 'product.jpg',
    } as any);

    const response = await api.put<SingleProductResponse>(`/products/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  const response = await api.put<SingleProductResponse>(`/products/${id}`, data);
  return response.data;
};

/**
 * Delete product (Farmer only)
 */
export const deleteProduct = async (
  id: string
): Promise<{ success: boolean; message: string }> => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};

export default {
  getNearbyProducts,
  getAllProducts,
  getProduct,
  getFarmerProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};

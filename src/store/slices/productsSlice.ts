/**
 * Products Slice
 * Handles products state (nearby products, farmer products)
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { productsApi, Product, NearbyProductsParams, CreateProductData } from '../../api';

// Types
interface ProductsState {
  // Nearby products (for consumers)
  nearbyProducts: Product[];
  nearbyLoading: boolean;
  nearbyError: string | null;
  nearbyPagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  } | null;

  // Farmer's own products
  farmerProducts: Product[];
  farmerLoading: boolean;
  farmerError: string | null;
  farmerPagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  } | null;

  // Selected product details
  selectedProduct: Product | null;
  selectedLoading: boolean;
  selectedError: string | null;

  // Create/Update product
  createLoading: boolean;
  createError: string | null;
}

// Initial state
const initialState: ProductsState = {
  nearbyProducts: [],
  nearbyLoading: false,
  nearbyError: null,
  nearbyPagination: null,

  farmerProducts: [],
  farmerLoading: false,
  farmerError: null,
  farmerPagination: null,

  selectedProduct: null,
  selectedLoading: false,
  selectedError: null,

  createLoading: false,
  createError: null,
};

// Async thunks
export const fetchNearbyProducts = createAsyncThunk(
  'products/fetchNearby',
  async (params: NearbyProductsParams, { rejectWithValue }) => {
    try {
      const response = await productsApi.getNearbyProducts(params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch nearby products'
      );
    }
  }
);

export const fetchFarmerProducts = createAsyncThunk(
  'products/fetchFarmerProducts',
  async (params?: { page?: number; limit?: number; isActive?: boolean }, { rejectWithValue }) => {
    try {
      const response = await productsApi.getFarmerProducts(params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch your products'
      );
    }
  }
);

export const fetchProductDetails = createAsyncThunk(
  'products/fetchDetails',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await productsApi.getProduct(id);
      return response.data.product;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch product details'
      );
    }
  }
);

export const createProduct = createAsyncThunk(
  'products/create',
  async (
    { data, imageFile }: { data: CreateProductData; imageFile?: any },
    { rejectWithValue }
  ) => {
    try {
      const response = await productsApi.createProduct(data, imageFile);
      return response.data.product;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to create product'
      );
    }
  }
);

export const updateProduct = createAsyncThunk(
  'products/update',
  async (
    { id, data, imageFile }: { id: string; data: Partial<CreateProductData>; imageFile?: any },
    { rejectWithValue }
  ) => {
    try {
      const response = await productsApi.updateProduct(id, data, imageFile);
      return response.data.product;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update product'
      );
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'products/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await productsApi.deleteProduct(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to delete product'
      );
    }
  }
);

// Slice
const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    // Clear errors
    clearNearbyError: (state) => {
      state.nearbyError = null;
    },
    clearFarmerError: (state) => {
      state.farmerError = null;
    },
    clearSelectedError: (state) => {
      state.selectedError = null;
    },
    clearCreateError: (state) => {
      state.createError = null;
    },
    // Clear selected product
    clearSelectedProduct: (state) => {
      state.selectedProduct = null;
    },
    // Reset nearby products (for refresh)
    resetNearbyProducts: (state) => {
      state.nearbyProducts = [];
      state.nearbyPagination = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch Nearby Products
    builder
      .addCase(fetchNearbyProducts.pending, (state) => {
        state.nearbyLoading = true;
        state.nearbyError = null;
      })
      .addCase(fetchNearbyProducts.fulfilled, (state, action) => {
        state.nearbyLoading = false;
        // If page 1, replace products; else append
        if (action.payload.pagination.page === 1) {
          state.nearbyProducts = action.payload.products;
        } else {
          state.nearbyProducts = [
            ...state.nearbyProducts,
            ...action.payload.products,
          ];
        }
        state.nearbyPagination = action.payload.pagination;
      })
      .addCase(fetchNearbyProducts.rejected, (state, action) => {
        state.nearbyLoading = false;
        state.nearbyError = action.payload as string;
      });

    // Fetch Farmer Products
    builder
      .addCase(fetchFarmerProducts.pending, (state) => {
        state.farmerLoading = true;
        state.farmerError = null;
      })
      .addCase(fetchFarmerProducts.fulfilled, (state, action) => {
        state.farmerLoading = false;
        state.farmerProducts = action.payload.products;
        state.farmerPagination = action.payload.pagination;
      })
      .addCase(fetchFarmerProducts.rejected, (state, action) => {
        state.farmerLoading = false;
        state.farmerError = action.payload as string;
      });

    // Fetch Product Details
    builder
      .addCase(fetchProductDetails.pending, (state) => {
        state.selectedLoading = true;
        state.selectedError = null;
      })
      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.selectedLoading = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductDetails.rejected, (state, action) => {
        state.selectedLoading = false;
        state.selectedError = action.payload as string;
      });

    // Create Product
    builder
      .addCase(createProduct.pending, (state) => {
        state.createLoading = true;
        state.createError = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.createLoading = false;
        // Add to farmer products
        state.farmerProducts = [action.payload, ...state.farmerProducts];
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.createLoading = false;
        state.createError = action.payload as string;
      });

    // Update Product
    builder
      .addCase(updateProduct.pending, (state) => {
        state.createLoading = true;
        state.createError = null;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.createLoading = false;
        // Update in farmer products
        const index = state.farmerProducts.findIndex(
          (p) => p._id === action.payload._id
        );
        if (index !== -1) {
          state.farmerProducts[index] = action.payload;
        }
        // Update selected product
        if (state.selectedProduct?._id === action.payload._id) {
          state.selectedProduct = action.payload;
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.createLoading = false;
        state.createError = action.payload as string;
      });

    // Delete Product
    builder
      .addCase(deleteProduct.fulfilled, (state, action) => {
        // Remove from farmer products
        state.farmerProducts = state.farmerProducts.filter(
          (p) => p._id !== action.payload
        );
        // Clear selected if it was deleted
        if (state.selectedProduct?._id === action.payload) {
          state.selectedProduct = null;
        }
      });
  },
});

export const {
  clearNearbyError,
  clearFarmerError,
  clearSelectedError,
  clearCreateError,
  clearSelectedProduct,
  resetNearbyProducts,
} = productsSlice.actions;

export default productsSlice.reducer;

/**
 * Orders Slice
 * Handles orders state (consumer orders, farmer orders)
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ordersApi, Order, CreateOrderData } from '../../api';

// Types
interface OrdersState {
  // Consumer orders
  consumerOrders: Order[];
  consumerLoading: boolean;
  consumerError: string | null;
  consumerPagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  } | null;

  // Farmer orders
  farmerOrders: Order[];
  farmerLoading: boolean;
  farmerError: string | null;
  farmerPagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  } | null;

  // Selected order details
  selectedOrder: Order | null;
  selectedLoading: boolean;
  selectedError: string | null;

  // Create order
  createLoading: boolean;
  createError: string | null;
  lastCreatedOrder: Order | null;
}

// Initial state
const initialState: OrdersState = {
  consumerOrders: [],
  consumerLoading: false,
  consumerError: null,
  consumerPagination: null,

  farmerOrders: [],
  farmerLoading: false,
  farmerError: null,
  farmerPagination: null,

  selectedOrder: null,
  selectedLoading: false,
  selectedError: null,

  createLoading: false,
  createError: null,
  lastCreatedOrder: null,
};

// Async thunks
export const fetchConsumerOrders = createAsyncThunk(
  'orders/fetchConsumerOrders',
  async (params?: { page?: number; limit?: number; status?: string }, { rejectWithValue }) => {
    try {
      const response = await ordersApi.getConsumerOrders(params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch orders'
      );
    }
  }
);

export const fetchFarmerOrders = createAsyncThunk(
  'orders/fetchFarmerOrders',
  async (params?: { page?: number; limit?: number; status?: string }, { rejectWithValue }) => {
    try {
      const response = await ordersApi.getFarmerOrders(params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch orders'
      );
    }
  }
);

export const fetchOrderDetails = createAsyncThunk(
  'orders/fetchDetails',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await ordersApi.getOrder(id);
      return response.data.order;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch order details'
      );
    }
  }
);

export const createOrder = createAsyncThunk(
  'orders/create',
  async (data: CreateOrderData, { rejectWithValue }) => {
    try {
      const response = await ordersApi.createOrder(data);
      return response.data.order;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to create order'
      );
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'orders/updateStatus',
  async (
    { id, status, cancellationReason }: { id: string; status: Order['status']; cancellationReason?: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await ordersApi.updateOrderStatus(id, status, cancellationReason);
      return response.data.order;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update order status'
      );
    }
  }
);

export const cancelOrder = createAsyncThunk(
  'orders/cancel',
  async (
    { id, cancellationReason }: { id: string; cancellationReason?: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await ordersApi.cancelOrder(id, cancellationReason);
      return response.data.order;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to cancel order'
      );
    }
  }
);

// Slice
const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    // Clear errors
    clearConsumerError: (state) => {
      state.consumerError = null;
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
    // Clear selected order
    clearSelectedOrder: (state) => {
      state.selectedOrder = null;
    },
    // Clear last created order
    clearLastCreatedOrder: (state) => {
      state.lastCreatedOrder = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch Consumer Orders
    builder
      .addCase(fetchConsumerOrders.pending, (state) => {
        state.consumerLoading = true;
        state.consumerError = null;
      })
      .addCase(fetchConsumerOrders.fulfilled, (state, action) => {
        state.consumerLoading = false;
        state.consumerOrders = action.payload.orders;
        state.consumerPagination = action.payload.pagination;
      })
      .addCase(fetchConsumerOrders.rejected, (state, action) => {
        state.consumerLoading = false;
        state.consumerError = action.payload as string;
      });

    // Fetch Farmer Orders
    builder
      .addCase(fetchFarmerOrders.pending, (state) => {
        state.farmerLoading = true;
        state.farmerError = null;
      })
      .addCase(fetchFarmerOrders.fulfilled, (state, action) => {
        state.farmerLoading = false;
        state.farmerOrders = action.payload.orders;
        state.farmerPagination = action.payload.pagination;
      })
      .addCase(fetchFarmerOrders.rejected, (state, action) => {
        state.farmerLoading = false;
        state.farmerError = action.payload as string;
      });

    // Fetch Order Details
    builder
      .addCase(fetchOrderDetails.pending, (state) => {
        state.selectedLoading = true;
        state.selectedError = null;
      })
      .addCase(fetchOrderDetails.fulfilled, (state, action) => {
        state.selectedLoading = false;
        state.selectedOrder = action.payload;
      })
      .addCase(fetchOrderDetails.rejected, (state, action) => {
        state.selectedLoading = false;
        state.selectedError = action.payload as string;
      });

    // Create Order
    builder
      .addCase(createOrder.pending, (state) => {
        state.createLoading = true;
        state.createError = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.createLoading = false;
        state.lastCreatedOrder = action.payload;
        // Add to consumer orders
        state.consumerOrders = [action.payload, ...state.consumerOrders];
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.createLoading = false;
        state.createError = action.payload as string;
      });

    // Update Order Status
    builder
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        // Update in farmer orders
        const farmerIndex = state.farmerOrders.findIndex(
          (o) => o._id === action.payload._id
        );
        if (farmerIndex !== -1) {
          state.farmerOrders[farmerIndex] = action.payload;
        }
        // Update selected order
        if (state.selectedOrder?._id === action.payload._id) {
          state.selectedOrder = action.payload;
        }
      });

    // Cancel Order
    builder
      .addCase(cancelOrder.fulfilled, (state, action) => {
        // Update in consumer orders
        const consumerIndex = state.consumerOrders.findIndex(
          (o) => o._id === action.payload._id
        );
        if (consumerIndex !== -1) {
          state.consumerOrders[consumerIndex] = action.payload;
        }
        // Update selected order
        if (state.selectedOrder?._id === action.payload._id) {
          state.selectedOrder = action.payload;
        }
      });
  },
});

export const {
  clearConsumerError,
  clearFarmerError,
  clearSelectedError,
  clearCreateError,
  clearSelectedOrder,
  clearLastCreatedOrder,
} = ordersSlice.actions;

export default ordersSlice.reducer;

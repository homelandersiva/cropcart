/**
 * Orders API Services
 * Handles order related API calls
 */

import api from './config';
import { Product } from './productsApi';

// Types
export interface OrderItem {
  productId: string | Product;
  farmerId: string;
  name_en: string;
  name_ta: string;
  quantity: number;
  price: number;
  unit: string;
  imageUrl?: string;
  subtotal: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  consumerId: string | {
    _id: string;
    name: string;
    phone?: string;
    email?: string;
  };
  items: OrderItem[];
  totalAmount: number;
  deliveryCharges: number;
  grandTotal: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod: 'cod' | 'online' | 'upi';
  deliveryAddress: {
    name: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    pincode: string;
    location?: {
      type: 'Point';
      coordinates: [number, number];
    };
  };
  consumerName?: string;
  consumerPhone?: string;
  consumerEmail?: string;
  notes?: string;
  confirmedAt?: string;
  processedAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  createdAt: string;
  // For farmer view
  farmerTotal?: number;
}

export interface CreateOrderData {
  items: {
    productId: string;
    quantity: number;
  }[];
  deliveryAddress: {
    name: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    pincode: string;
    location?: {
      type: 'Point';
      coordinates: [number, number];
    };
  };
  paymentMethod?: 'cod' | 'online' | 'upi';
  notes?: string;
}

export interface OrdersResponse {
  success: boolean;
  data: {
    orders: Order[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export interface SingleOrderResponse {
  success: boolean;
  data: {
    order: Order;
  };
}

/**
 * Create new order (Consumer only)
 */
export const createOrder = async (data: CreateOrderData): Promise<SingleOrderResponse> => {
  const response = await api.post<SingleOrderResponse>('/orders', data);
  return response.data;
};

/**
 * Get consumer's orders
 */
export const getConsumerOrders = async (params?: {
  page?: number;
  limit?: number;
  status?: string;
}): Promise<OrdersResponse> => {
  const response = await api.get<OrdersResponse>('/orders/consumer', { params });
  return response.data;
};

/**
 * Get farmer's orders (orders containing their products)
 */
export const getFarmerOrders = async (params?: {
  page?: number;
  limit?: number;
  status?: string;
}): Promise<OrdersResponse> => {
  const response = await api.get<OrdersResponse>('/orders/farmer', { params });
  return response.data;
};

/**
 * Get single order by ID
 */
export const getOrder = async (id: string): Promise<SingleOrderResponse> => {
  const response = await api.get<SingleOrderResponse>(`/orders/${id}`);
  return response.data;
};

/**
 * Update order status (Farmer or Admin)
 */
export const updateOrderStatus = async (
  id: string,
  status: Order['status'],
  cancellationReason?: string
): Promise<SingleOrderResponse> => {
  const response = await api.put<SingleOrderResponse>(`/orders/${id}/status`, {
    status,
    cancellationReason,
  });
  return response.data;
};

/**
 * Cancel order (Consumer - only pending/confirmed orders)
 */
export const cancelOrder = async (
  id: string,
  cancellationReason?: string
): Promise<SingleOrderResponse> => {
  const response = await api.put<SingleOrderResponse>(`/orders/${id}/cancel`, {
    cancellationReason,
  });
  return response.data;
};

export default {
  createOrder,
  getConsumerOrders,
  getFarmerOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder,
};

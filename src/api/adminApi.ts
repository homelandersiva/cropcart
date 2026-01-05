/**
 * Admin API
 * Handles admin-specific API calls
 */

import api from './config';

// Types
export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'farmer' | 'consumer' | 'admin';
  isActive: boolean;
  isBlocked: boolean;
  isApproved: boolean;
  farmName?: string;
  farmDescription?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  profileImage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationData {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface UsersResponse {
  success: boolean;
  data: {
    users: User[];
    pagination: PaginationData;
  };
}

export interface UserResponse {
  success: boolean;
  data: {
    user: User;
    stats?: {
      productCount?: number;
      orderCount?: number;
      totalSpent?: number;
    };
  };
}

export interface DashboardStats {
  totalUsers: number;
  totalFarmers: number;
  totalConsumers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  pendingApprovals: number;
}

export interface DashboardResponse {
  success: boolean;
  data: DashboardStats;
}

// API Functions

/**
 * Get all users with filters and pagination
 */
export const getUsers = async (params?: {
  page?: number;
  limit?: number;
  role?: string;
  isBlocked?: boolean;
  isApproved?: boolean;
  search?: string;
}): Promise<UsersResponse> => {
  const response = await api.get('/admin/users', { params });
  return response.data;
};

/**
 * Get pending approval users (farmers waiting for approval)
 */
export const getPendingApprovals = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<UsersResponse> => {
  const response = await api.get('/admin/users', {
    params: {
      ...params,
      role: 'farmer',
      isApproved: false,
    },
  });
  return response.data;
};

/**
 * Get user by ID
 */
export const getUserById = async (userId: string): Promise<UserResponse> => {
  const response = await api.get(`/admin/users/${userId}`);
  return response.data;
};

/**
 * Approve a farmer
 */
export const approveFarmer = async (userId: string): Promise<UserResponse> => {
  const response = await api.put(`/admin/users/${userId}/approve`);
  return response.data;
};

/**
 * Reject a farmer (block them)
 */
export const rejectFarmer = async (userId: string): Promise<UserResponse> => {
  const response = await api.put(`/admin/users/${userId}/block`);
  return response.data;
};

/**
 * Toggle block status for a user
 */
export const toggleBlockUser = async (userId: string): Promise<UserResponse> => {
  const response = await api.put(`/admin/users/${userId}/block`);
  return response.data;
};

/**
 * Get dashboard statistics
 */
export const getDashboardStats = async (): Promise<DashboardResponse> => {
  const response = await api.get('/admin/dashboard');
  return response.data;
};

export default {
  getUsers,
  getPendingApprovals,
  getUserById,
  approveFarmer,
  rejectFarmer,
  toggleBlockUser,
  getDashboardStats,
};

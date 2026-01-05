/**
 * Auth API Services
 * Handles authentication related API calls
 */

import api, { setAuthToken, removeAuthToken } from './config';

// Types
export interface RegisterData {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: 'farmer' | 'consumer';
  languagePreference?: 'en' | 'ta';
  location?: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  farmName?: string;
  farmDescription?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'farmer' | 'consumer' | 'admin';
  languagePreference: 'en' | 'ta';
  location?: {
    type: 'Point';
    coordinates: [number, number];
  };
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  farmName?: string;
  farmDescription?: string;
  profileImage?: string;
  isApproved?: boolean;
  createdAt?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

export interface ProfileResponse {
  success: boolean;
  data: {
    user: User;
  };
}

/**
 * Register new user (Farmer or Consumer)
 */
export const register = async (data: RegisterData): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/register', data);
  
  // Save token after successful registration
  if (response.data.success && response.data.data.token) {
    await setAuthToken(response.data.data.token);
  }
  
  return response.data;
};

/**
 * Login user
 */
export const login = async (data: LoginData): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/login', data);
  
  // Save token after successful login
  if (response.data.success && response.data.data.token) {
    await setAuthToken(response.data.data.token);
  }
  
  return response.data;
};

/**
 * Get current user profile
 */
export const getProfile = async (): Promise<ProfileResponse> => {
  const response = await api.get<ProfileResponse>('/auth/profile');
  return response.data;
};

/**
 * Update user profile
 */
export const updateProfile = async (
  data: Partial<Omit<User, 'id' | 'email' | 'role'>>
): Promise<ProfileResponse> => {
  const response = await api.put<ProfileResponse>('/auth/profile', data);
  return response.data;
};

/**
 * Update user location
 */
export const updateLocation = async (
  coordinates: [number, number]
): Promise<{ success: boolean; data: { location: any } }> => {
  const response = await api.put('/auth/location', { coordinates });
  return response.data;
};

/**
 * Logout user - Clear local token
 */
export const logout = async (): Promise<void> => {
  await removeAuthToken();
};

export default {
  register,
  login,
  getProfile,
  updateProfile,
  updateLocation,
  logout,
};

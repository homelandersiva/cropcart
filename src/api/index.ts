/**
 * API Index
 * Exports all API modules from a single entry point
 */

import api, { setAuthToken, getAuthToken, removeAuthToken } from './config';
import authApi from './authApi';
import productsApi from './productsApi';
import ordersApi from './ordersApi';
import adminApi from './adminApi';

export {
  api,
  setAuthToken,
  getAuthToken,
  removeAuthToken,
  authApi,
  productsApi,
  ordersApi,
  adminApi,
};

export * from './authApi';
export * from './productsApi';
export * from './ordersApi';
export * from './adminApi';

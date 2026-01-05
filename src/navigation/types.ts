/**
 * Navigation Types
 * TypeScript types for React Navigation
 */

import { NavigatorScreenParams } from '@react-navigation/native';
import { Product, Order } from '../api';

// Auth Stack
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

// Consumer Tab Navigator
export type ConsumerTabParamList = {
  Home: undefined;
  Cart: undefined;
  Orders: undefined;
  Profile: undefined;
};

// Consumer Stack (contains Tab Navigator)
export type ConsumerStackParamList = {
  ConsumerTabs: NavigatorScreenParams<ConsumerTabParamList>;
  ProductDetail: { productId: string };
  Checkout: undefined;
  OrderDetail: { orderId: string };
  EditProfile: undefined;
};

// Farmer Tab Navigator
export type FarmerTabParamList = {
  Dashboard: undefined;
  Products: undefined;
  Orders: undefined;
  Profile: undefined;
};

// Farmer Stack (contains Tab Navigator)
export type FarmerStackParamList = {
  FarmerTabs: NavigatorScreenParams<FarmerTabParamList>;
  AddProduct: undefined;
  EditProduct: { productId: string };
  ProductDetail: { productId: string };
  OrderDetail: { orderId: string };
  EditProfile: undefined;
};

// Admin Tab Navigator
export type AdminTabParamList = {
  Dashboard: undefined;
  Users: undefined;
  Reports: undefined;
  Settings: undefined;
};

// Admin Stack (contains Tab Navigator)
export type AdminStackParamList = {
  AdminTabs: NavigatorScreenParams<AdminTabParamList>;
  UserDetail: { userId: string };
  EditUser: { userId: string };
  PendingApprovals: undefined;
};

// Root Navigator (switches between Auth and App based on auth state)
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Consumer: NavigatorScreenParams<ConsumerStackParamList>;
  Farmer: NavigatorScreenParams<FarmerStackParamList>;
  Admin: NavigatorScreenParams<AdminStackParamList>;
};

// Declare global types for React Navigation
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

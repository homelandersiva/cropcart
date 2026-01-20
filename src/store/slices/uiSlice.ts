/**
 * UI Slice
 * Handles global UI state (loading, errors, modals, toasts)
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Types
interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

interface UIState {
  isGlobalLoading: boolean;
  globalLoadingMessage: string | null;
  globalError: string | null;
  toasts: Toast[];
  isDrawerOpen: boolean;
  // Location state
  userLocation: {
    latitude: number;
    longitude: number;
  } | null;
  isLocationLoading: boolean;
  locationError: string | null;
  // Search state
  searchQuery: string;
  searchRadius: number; // in meters
}

// Initial state
const initialState: UIState = {
  isGlobalLoading: false,
  globalLoadingMessage: null,
  globalError: null,
  toasts: [],
  isDrawerOpen: false,
  userLocation: null,
  isLocationLoading: false,
  locationError: null,
  searchQuery: '',
  searchRadius: 10000, // 10km default
};

// Slice
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Global loading
    setGlobalLoading: (
      state,
      action: PayloadAction<{ isLoading: boolean; message?: string }>
    ) => {
      state.isGlobalLoading = action.payload.isLoading;
      state.globalLoadingMessage = action.payload.message || null;
    },

    // Global error
    setGlobalError: (state, action: PayloadAction<string | null>) => {
      state.globalError = action.payload;
    },

    clearGlobalError: (state) => {
      state.globalError = null;
    },

    // Toast notifications
    addToast: (state, action: PayloadAction<Omit<Toast, 'id'>>) => {
      const id = Date.now().toString();
      state.toasts.push({ ...action.payload, id });
    },

    removeToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },

    clearAllToasts: (state) => {
      state.toasts = [];
    },

    // Drawer
    toggleDrawer: (state) => {
      state.isDrawerOpen = !state.isDrawerOpen;
    },

    setDrawerOpen: (state, action: PayloadAction<boolean>) => {
      state.isDrawerOpen = action.payload;
    },

    // Location
    setUserLocation: (
      state,
      action: PayloadAction<{ latitude: number; longitude: number } | null>
    ) => {
      state.userLocation = action.payload;
      state.locationError = null;
      state.isLocationLoading = false;
    },

    setLocationLoading: (state, action: PayloadAction<boolean>) => {
      state.isLocationLoading = action.payload;
    },

    setLocationError: (state, action: PayloadAction<string | null>) => {
      state.locationError = action.payload;
      state.isLocationLoading = false;
    },

    // Search
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },

    setSearchRadius: (state, action: PayloadAction<number>) => {
      state.searchRadius = action.payload;
    },

    clearSearch: (state) => {
      state.searchQuery = '';
    },
  },
});

export const {
  setGlobalLoading,
  setGlobalError,
  clearGlobalError,
  addToast,
  removeToast,
  clearAllToasts,
  toggleDrawer,
  setDrawerOpen,
  setUserLocation,
  setLocationLoading,
  setLocationError,
  setSearchQuery,
  setSearchRadius,
  clearSearch,
} = uiSlice.actions;

export default uiSlice.reducer;

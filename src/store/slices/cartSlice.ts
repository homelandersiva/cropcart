/**
 * Cart Slice
 * Handles shopping cart state (items, totals)
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product } from '../../api';

// Types
interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
}

// Helper to calculate totals
const calculateTotals = (items: CartItem[]) => {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  return { totalItems, totalAmount };
};

// Initial state
const initialState: CartState = {
  items: [],
  totalItems: 0,
  totalAmount: 0,
};

// Slice
const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // Add item to cart
    addToCart: (
      state,
      action: PayloadAction<{ product: Product; quantity?: number }>
    ) => {
      const { product, quantity = 1 } = action.payload;
      const existingIndex = state.items.findIndex(
        (item) => item.product._id === product._id
      );

      if (existingIndex !== -1) {
        // Update quantity if item exists
        const newQuantity = state.items[existingIndex].quantity + quantity;
        // Don't exceed stock
        state.items[existingIndex].quantity = Math.min(
          newQuantity,
          product.stock
        );
      } else {
        // Add new item
        state.items.push({
          product,
          quantity: Math.min(quantity, product.stock),
        });
      }

      // Recalculate totals
      const totals = calculateTotals(state.items);
      state.totalItems = totals.totalItems;
      state.totalAmount = totals.totalAmount;
    },

    // Remove item from cart
    removeFromCart: (state, action: PayloadAction<string>) => {
      const productId = action.payload;
      state.items = state.items.filter(
        (item) => item.product._id !== productId
      );

      // Recalculate totals
      const totals = calculateTotals(state.items);
      state.totalItems = totals.totalItems;
      state.totalAmount = totals.totalAmount;
    },

    // Update item quantity
    updateQuantity: (
      state,
      action: PayloadAction<{ productId: string; quantity: number }>
    ) => {
      const { productId, quantity } = action.payload;
      const item = state.items.find(
        (item) => item.product._id === productId
      );

      if (item) {
        if (quantity <= 0) {
          // Remove item if quantity is 0 or less
          state.items = state.items.filter(
            (item) => item.product._id !== productId
          );
        } else {
          // Update quantity (don't exceed stock)
          item.quantity = Math.min(quantity, item.product.stock);
        }
      }

      // Recalculate totals
      const totals = calculateTotals(state.items);
      state.totalItems = totals.totalItems;
      state.totalAmount = totals.totalAmount;
    },

    // Increment quantity
    incrementQuantity: (state, action: PayloadAction<string>) => {
      const productId = action.payload;
      const item = state.items.find(
        (item) => item.product._id === productId
      );

      if (item && item.quantity < item.product.stock) {
        item.quantity += 1;
      }

      // Recalculate totals
      const totals = calculateTotals(state.items);
      state.totalItems = totals.totalItems;
      state.totalAmount = totals.totalAmount;
    },

    // Decrement quantity
    decrementQuantity: (state, action: PayloadAction<string>) => {
      const productId = action.payload;
      const item = state.items.find(
        (item) => item.product._id === productId
      );

      if (item) {
        if (item.quantity > 1) {
          item.quantity -= 1;
        } else {
          // Remove item if quantity becomes 0
          state.items = state.items.filter(
            (item) => item.product._id !== productId
          );
        }
      }

      // Recalculate totals
      const totals = calculateTotals(state.items);
      state.totalItems = totals.totalItems;
      state.totalAmount = totals.totalAmount;
    },

    // Clear entire cart
    clearCart: (state) => {
      state.items = [];
      state.totalItems = 0;
      state.totalAmount = 0;
    },

    // Update product in cart (for stock updates)
    updateCartProduct: (state, action: PayloadAction<Product>) => {
      const product = action.payload;
      const item = state.items.find(
        (item) => item.product._id === product._id
      );

      if (item) {
        item.product = product;
        // Adjust quantity if it exceeds new stock
        if (item.quantity > product.stock) {
          item.quantity = product.stock;
        }
        // Remove if out of stock
        if (product.stock === 0) {
          state.items = state.items.filter(
            (item) => item.product._id !== product._id
          );
        }
      }

      // Recalculate totals
      const totals = calculateTotals(state.items);
      state.totalItems = totals.totalItems;
      state.totalAmount = totals.totalAmount;
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  incrementQuantity,
  decrementQuantity,
  clearCart,
  updateCartProduct,
} = cartSlice.actions;

export default cartSlice.reducer;

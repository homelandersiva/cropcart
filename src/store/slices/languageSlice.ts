/**
 * Language Slice
 * Handles language preference state
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { changeLanguage as changeI18nLanguage, getCurrentLanguage } from '../../i18n';

// Types
type Language = 'en' | 'ta';

interface LanguageState {
  current: Language;
  isChanging: boolean;
}

// Initial state
const initialState: LanguageState = {
  current: 'en',
  isChanging: false,
};

// Async thunk to change language
export const changeLanguage = createAsyncThunk(
  'language/change',
  async (language: Language) => {
    await changeI18nLanguage(language);
    return language;
  }
);

// Slice
const languageSlice = createSlice({
  name: 'language',
  initialState,
  reducers: {
    // Set language directly (for initialization)
    setLanguage: (state, action: PayloadAction<Language>) => {
      state.current = action.payload;
    },
    // Toggle between English and Tamil
    toggleLanguage: (state) => {
      state.current = state.current === 'en' ? 'ta' : 'en';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(changeLanguage.pending, (state) => {
        state.isChanging = true;
      })
      .addCase(changeLanguage.fulfilled, (state, action) => {
        state.current = action.payload;
        state.isChanging = false;
      })
      .addCase(changeLanguage.rejected, (state) => {
        state.isChanging = false;
      });
  },
});

export const { setLanguage, toggleLanguage } = languageSlice.actions;
export default languageSlice.reducer;

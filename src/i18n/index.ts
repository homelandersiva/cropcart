/**
 * i18n Configuration for CropCart
 * Handles bilingual support (English + Tamil)
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import en from './en';
import ta from './ta';

// Language storage key
const LANGUAGE_KEY = '@cropcart_language';

// Language detector plugin for AsyncStorage
const languageDetector = {
  type: 'languageDetector' as const,
  async: true,
  detect: async (callback: (lang: string) => void) => {
    try {
      const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
      if (savedLanguage) {
        callback(savedLanguage);
        return;
      }
    } catch (error) {
      console.log('Error reading language from storage:', error);
    }
    // Default to English
    callback('en');
  },
  init: () => {},
  cacheUserLanguage: async (language: string) => {
    try {
      await AsyncStorage.setItem(LANGUAGE_KEY, language);
    } catch (error) {
      console.log('Error saving language to storage:', error);
    }
  },
};

// Resources object with translations
const resources = {
  en: {
    translation: en,
  },
  ta: {
    translation: ta,
  },
};

// Initialize i18n
i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    debug: __DEV__, // Enable debug in development
    interpolation: {
      escapeValue: false, // React already escapes values
    },
    react: {
      useSuspense: false, // Disable suspense for async language detection
    },
  });

/**
 * Change language and persist to storage
 */
export const changeLanguage = async (language: 'en' | 'ta') => {
  try {
    await i18n.changeLanguage(language);
    await AsyncStorage.setItem(LANGUAGE_KEY, language);
  } catch (error) {
    console.error('Error changing language:', error);
  }
};

/**
 * Get current language
 */
export const getCurrentLanguage = (): string => {
  return i18n.language || 'en';
};

/**
 * Check if current language is Tamil
 */
export const isTamil = (): boolean => {
  return getCurrentLanguage() === 'ta';
};

/**
 * Get localized text based on language preference
 * Useful for bilingual fields from API
 */
export const getLocalizedText = (
  textEn: string,
  textTa: string,
  language?: string
): string => {
  const lang = language || getCurrentLanguage();
  return lang === 'ta' ? textTa || textEn : textEn;
};

export default i18n;

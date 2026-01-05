/**
 * Language Switcher Component
 * Toggle between English and Tamil
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../../store';
import { changeLanguage } from '../../store/slices/languageSlice';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';

interface LanguageSwitcherProps {
  compact?: boolean;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ compact = false }) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { current, isChanging } = useAppSelector((state) => state.language);

  const handleLanguageChange = (lang: 'en' | 'ta') => {
    if (lang !== current && !isChanging) {
      dispatch(changeLanguage(lang));
    }
  };

  if (compact) {
    return (
      <TouchableOpacity
        style={styles.compactContainer}
        onPress={() => handleLanguageChange(current === 'en' ? 'ta' : 'en')}
        disabled={isChanging}
        accessibilityLabel="Switch language"
        accessibilityRole="button"
      >
        <Text style={styles.compactText}>
          {current === 'en' ? 'தமிழ்' : 'ENG'}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.option,
          current === 'en' && styles.optionActive,
        ]}
        onPress={() => handleLanguageChange('en')}
        disabled={isChanging}
        accessibilityLabel="English"
        accessibilityRole="button"
        accessibilityState={{ selected: current === 'en' }}
      >
        <Text
          style={[
            styles.optionText,
            current === 'en' && styles.optionTextActive,
          ]}
        >
          English
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.option,
          current === 'ta' && styles.optionActive,
        ]}
        onPress={() => handleLanguageChange('ta')}
        disabled={isChanging}
        accessibilityLabel="Tamil"
        accessibilityRole="button"
        accessibilityState={{ selected: current === 'ta' }}
      >
        <Text
          style={[
            styles.optionText,
            current === 'ta' && styles.optionTextActive,
          ]}
        >
          தமிழ்
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: BorderRadius.round,
    padding: 4,
  },
  option: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.round,
    minHeight: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionActive: {
    backgroundColor: Colors.primary,
  },
  optionText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  optionTextActive: {
    color: Colors.white,
  },
  compactContainer: {
    backgroundColor: Colors.primaryLight,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.small,
    minHeight: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  compactText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.primary,
  },
});

export default LanguageSwitcher;

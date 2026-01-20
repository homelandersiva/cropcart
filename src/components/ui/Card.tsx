/**
 * Card Component - Premium Modern Design
 * Themed card container with refined shadows and animations
 */

import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  TouchableOpacityProps,
} from 'react-native';
import { Colors, Spacing, BorderRadius, Shadows } from '../../theme';

interface CardProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'outlined' | 'flat' | 'glass';
  padding?: 'none' | 'small' | 'medium' | 'large';
  style?: ViewStyle;
  onPress?: () => void;
  disabled?: boolean;
}

const Card: React.FC<CardProps> = ({
  children,
  variant = 'elevated',
  padding = 'medium',
  style,
  onPress,
  disabled = false,
}) => {
  const getCardStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      ...styles.base,
      ...styles[`${padding}Padding`],
    };

    switch (variant) {
      case 'elevated':
        return {
          ...baseStyle,
          backgroundColor: Colors.background.elevated,
          ...Shadows.md,
        };
      case 'outlined':
        return {
          ...baseStyle,
          backgroundColor: Colors.background.primary,
          borderWidth: 1,
          borderColor: Colors.border.light,
        };
      case 'flat':
        return {
          ...baseStyle,
          backgroundColor: Colors.background.secondary,
        };
      case 'glass':
        return {
          ...baseStyle,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          ...Shadows.sm,
          borderWidth: 1,
          borderColor: 'rgba(255, 255, 255, 0.5)',
        };
      default:
        return baseStyle;
    }
  };

  if (onPress) {
    return (
      <TouchableOpacity
        style={[getCardStyle(), style]}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.7}
        accessibilityRole="button"
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={[getCardStyle(), style]}>{children}</View>;
};

const styles = StyleSheet.create({
  base: {
    borderRadius: BorderRadius['2xl'],
    overflow: 'hidden',
  },
  nonePadding: {
    padding: 0,
  },
  smallPadding: {
    padding: Spacing.md,
  },
  mediumPadding: {
    padding: Spacing.base,
  },
  largePadding: {
    padding: Spacing.xl,
  },
});

export default Card;

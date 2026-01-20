/**
 * Button Component - Premium Modern Design
 * Themed button with multiple variants, sizes, and states
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
  View,
} from 'react-native';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  title,
  variant = 'primary',
  size = 'medium',
  loading = false,
  fullWidth = false,
  disabled = false,
  leftIcon,
  rightIcon,
  style,
  ...props
}) => {
  const isDisabled = disabled || loading;

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      ...styles.base,
      ...styles[`${size}Button`],
    };

    switch (variant) {
      case 'primary':
        return {
          ...baseStyle,
          backgroundColor: isDisabled ? Colors.neutral[200] : Colors.primary[500],
          ...(isDisabled ? {} : Shadows.md),
        };
      case 'secondary':
        return {
          ...baseStyle,
          backgroundColor: isDisabled ? Colors.neutral[100] : Colors.primary[50],
        };
      case 'outline':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: isDisabled ? Colors.neutral[300] : Colors.primary[500],
        };
      case 'ghost':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
        };
      case 'danger':
        return {
          ...baseStyle,
          backgroundColor: isDisabled ? Colors.neutral[200] : Colors.error,
          ...(isDisabled ? {} : Shadows.md),
        };
      default:
        return baseStyle;
    }
  };

  const getTextStyle = (): TextStyle => {
    const baseTextStyle: TextStyle = {
      ...styles.text,
      ...styles[`${size}Text`],
    };

    switch (variant) {
      case 'primary':
      case 'danger':
        return {
          ...baseTextStyle,
          color: isDisabled ? Colors.neutral[400] : Colors.white,
        };
      case 'secondary':
        return {
          ...baseTextStyle,
          color: isDisabled ? Colors.neutral[400] : Colors.primary[600],
        };
      case 'outline':
      case 'ghost':
        return {
          ...baseTextStyle,
          color: isDisabled ? Colors.neutral[400] : Colors.primary[600],
        };
      default:
        return baseTextStyle;
    }
  };

  const getLoaderColor = () => {
    if (variant === 'outline' || variant === 'ghost' || variant === 'secondary') {
      return Colors.primary[500];
    }
    return Colors.white;
  };

  return (
    <TouchableOpacity
      style={[
        getButtonStyle(),
        fullWidth && styles.fullWidth,
        style,
      ]}
      disabled={isDisabled}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={getLoaderColor()} size="small" />
      ) : (
        <View style={styles.contentContainer}>
          {leftIcon && <View style={styles.leftIconContainer}>{leftIcon}</View>}
          <Text style={[getTextStyle(), leftIcon && styles.textWithLeftIcon, rightIcon && styles.textWithRightIcon]}>
            {title}
          </Text>
          {rightIcon && <View style={styles.rightIconContainer}>{rightIcon}</View>}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.xl,
  },
  fullWidth: {
    width: '100%',
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leftIconContainer: {
    marginRight: Spacing.sm,
  },
  rightIconContainer: {
    marginLeft: Spacing.sm,
  },
  // Button sizes
  smallButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    minHeight: 40,
    borderRadius: BorderRadius.lg,
  },
  mediumButton: {
    paddingVertical: Spacing.md + 2,
    paddingHorizontal: Spacing.xl,
    minHeight: 52,
  },
  largeButton: {
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing['2xl'],
    minHeight: 58,
  },
  // Text styles
  text: {
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  smallText: {
    fontSize: Typography.fontSize.sm,
  },
  mediumText: {
    fontSize: Typography.fontSize.base,
  },
  largeText: {
    fontSize: Typography.fontSize.lg,
  },
  textWithLeftIcon: {
    marginLeft: 0,
  },
  textWithRightIcon: {
    marginRight: 0,
  },
});

export default Button;

/**
 * Badge Component
 * Status badges and labels
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';

type BadgeVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
type BadgeSize = 'small' | 'medium' | 'large';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  outline?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'primary',
  size = 'medium',
  outline = false,
  style,
  textStyle,
}) => {
  const getVariantColors = () => {
    switch (variant) {
      case 'primary':
        return { bg: Colors.primaryLight, text: Colors.primary, border: Colors.primary };
      case 'secondary':
        return { bg: Colors.backgroundSecondary, text: Colors.textSecondary, border: Colors.textSecondary };
      case 'success':
        return { bg: '#E8F5E9', text: Colors.success, border: Colors.success };
      case 'warning':
        return { bg: '#FFF3E0', text: Colors.warning, border: Colors.warning };
      case 'error':
        return { bg: '#FFEBEE', text: Colors.error, border: Colors.error };
      case 'info':
        return { bg: '#E3F2FD', text: Colors.info, border: Colors.info };
      default:
        return { bg: Colors.primaryLight, text: Colors.primary, border: Colors.primary };
    }
  };

  const colors = getVariantColors();

  const getBadgeStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      ...styles.base,
      ...styles[`${size}Badge`],
    };

    if (outline) {
      return {
        ...baseStyle,
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: colors.border,
      };
    }

    return {
      ...baseStyle,
      backgroundColor: colors.bg,
    };
  };

  const getTextStyle = (): TextStyle => {
    return {
      ...styles.text,
      ...styles[`${size}Text`],
      color: colors.text,
    };
  };

  return (
    <View style={[getBadgeStyle(), style]}>
      <Text style={[getTextStyle(), textStyle]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: BorderRadius.round,
    alignSelf: 'flex-start',
  },
  // Badge sizes
  smallBadge: {
    paddingVertical: 2,
    paddingHorizontal: Spacing.xs,
  },
  mediumBadge: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  largeBadge: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
  },
  // Text styles
  text: {
    fontWeight: '600',
  },
  smallText: {
    fontSize: Typography.fontSize.xs,
  },
  mediumText: {
    fontSize: Typography.fontSize.sm,
  },
  largeText: {
    fontSize: Typography.fontSize.md,
  },
});

export default Badge;

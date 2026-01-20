/**
 * Badge Component - Premium Modern Design
 * Status badges and labels with refined styles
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
        return { bg: Colors.primary[50], text: Colors.primary[700], border: Colors.primary[500] };
      case 'secondary':
        return { bg: Colors.neutral[100], text: Colors.neutral[600], border: Colors.neutral[400] };
      case 'success':
        return { bg: Colors.successLight, text: '#059669', border: Colors.success };
      case 'warning':
        return { bg: Colors.warningLight, text: '#D97706', border: Colors.warning };
      case 'error':
        return { bg: Colors.errorLight, text: '#DC2626', border: Colors.error };
      case 'info':
        return { bg: Colors.infoLight, text: '#2563EB', border: Colors.info };
      default:
        return { bg: Colors.primary[50], text: Colors.primary[700], border: Colors.primary[500] };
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
        borderWidth: 1.5,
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
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  // Badge sizes
  smallBadge: {
    paddingVertical: Spacing['2xs'] + 1,
    paddingHorizontal: Spacing.sm,
  },
  mediumBadge: {
    paddingVertical: Spacing.xs + 1,
    paddingHorizontal: Spacing.md,
  },
  largeBadge: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
  },
  // Text styles
  text: {
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  smallText: {
    fontSize: Typography.fontSize.xs - 1,
  },
  mediumText: {
    fontSize: Typography.fontSize.xs,
  },
  largeText: {
    fontSize: Typography.fontSize.sm,
  },
});

export default Badge;

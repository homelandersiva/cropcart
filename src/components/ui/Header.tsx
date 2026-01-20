/**
 * Header Component - Premium Modern Design
 * Screen header with back button, title, and actions
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Platform,
  ViewStyle,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Shadows, BorderRadius } from '../../theme';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBackPress?: () => void;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  onLeftIconPress?: () => void;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightIconPress?: () => void;
  rightComponent?: React.ReactNode;
  transparent?: boolean;
  style?: ViewStyle;
  variant?: 'default' | 'large';
}

const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  onBackPress,
  leftIcon,
  onLeftIconPress,
  rightIcon,
  onRightIconPress,
  rightComponent,
  transparent = false,
  style,
  variant = 'default',
}) => {
  const navigation = useNavigation();

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const showLeftButton = showBack || leftIcon;

  return (
    <View style={[styles.container, transparent && styles.transparent, style]}>
      <StatusBar
        barStyle={transparent ? 'light-content' : 'dark-content'}
        backgroundColor={transparent ? 'transparent' : Colors.background.primary}
        translucent={transparent}
      />
      <View style={styles.content}>
        {/* Left Section */}
        <View style={styles.leftSection}>
          {showLeftButton && (
            <TouchableOpacity
              style={[styles.iconButton, !transparent && styles.iconButtonBg]}
              onPress={showBack ? handleBackPress : onLeftIconPress}
              accessibilityLabel={showBack ? 'Go back' : 'Menu'}
              accessibilityRole="button"
            >
              <Ionicons
                name={leftIcon || 'chevron-back'}
                size={22}
                color={transparent ? Colors.white : Colors.text.primary}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Center Section */}
        <View style={styles.centerSection}>
          {title && (
            <Text
              style={[
                styles.title, 
                transparent && styles.titleTransparent,
                variant === 'large' && styles.titleLarge
              ]}
              numberOfLines={1}
            >
              {title}
            </Text>
          )}
          {subtitle && (
            <Text
              style={[styles.subtitle, transparent && styles.subtitleTransparent]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          )}
        </View>

        {/* Right Section */}
        <View style={styles.rightSection}>
          {rightComponent ? (
            rightComponent
          ) : rightIcon ? (
            <TouchableOpacity
              style={[styles.iconButton, !transparent && styles.iconButtonBg]}
              onPress={onRightIconPress}
              accessibilityRole="button"
            >
              <Ionicons
                name={rightIcon}
                size={22}
                color={transparent ? Colors.white : Colors.text.primary}
              />
            </TouchableOpacity>
          ) : (
            <View style={styles.iconPlaceholder} />
          )}
        </View>
      </View>
    </View>
  );
};

const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 50 : StatusBar.currentHeight || 24;

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background.primary,
    paddingTop: STATUSBAR_HEIGHT,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  transparent: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    paddingHorizontal: Spacing.sm,
  },
  leftSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  centerSection: {
    flex: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.lg,
  },
  iconButtonBg: {
    backgroundColor: Colors.background.secondary,
  },
  iconPlaceholder: {
    width: 40,
    height: 40,
  },
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  titleLarge: {
    fontSize: Typography.fontSize.xl,
  },
  titleTransparent: {
    color: Colors.white,
  },
  subtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
  subtitleTransparent: {
    color: Colors.white,
    opacity: 0.8,
  },
});

export default Header;

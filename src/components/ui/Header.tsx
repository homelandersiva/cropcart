/**
 * Header Component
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
import { Colors, Typography, Spacing, Shadows } from '../../theme';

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
        backgroundColor={transparent ? 'transparent' : Colors.white}
        translucent={transparent}
      />
      <View style={styles.content}>
        {/* Left Section */}
        <View style={styles.leftSection}>
          {showLeftButton && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={showBack ? handleBackPress : onLeftIconPress}
              accessibilityLabel={showBack ? 'Go back' : 'Menu'}
              accessibilityRole="button"
            >
              <Ionicons
                name={leftIcon || 'arrow-back'}
                size={24}
                color={transparent ? Colors.white : Colors.textPrimary}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Center Section */}
        <View style={styles.centerSection}>
          {title && (
            <Text
              style={[styles.title, transparent && styles.titleTransparent]}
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
              style={styles.iconButton}
              onPress={onRightIconPress}
              accessibilityRole="button"
            >
              <Ionicons
                name={rightIcon}
                size={24}
                color={transparent ? Colors.white : Colors.textPrimary}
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

const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 24;

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    paddingTop: STATUSBAR_HEIGHT,
    ...Shadows.small,
  },
  transparent: {
    backgroundColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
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
    paddingHorizontal: Spacing.xs,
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
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
  },
  iconPlaceholder: {
    width: 48,
    height: 48,
  },
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  titleTransparent: {
    color: Colors.white,
  },
  subtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  subtitleTransparent: {
    color: Colors.white,
    opacity: 0.8,
  },
});

export default Header;

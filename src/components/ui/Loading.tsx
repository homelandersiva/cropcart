/**
 * Loading Component - Premium Modern Design
 * Full screen and inline loading indicators with refined animations
 */

import React from 'react';
import {
  View,
  ActivityIndicator,
  Text,
  StyleSheet,
  Modal,
  ViewStyle,
} from 'react-native';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';

interface LoadingProps {
  visible?: boolean;
  message?: string;
  fullScreen?: boolean;
  overlay?: boolean;
  size?: 'small' | 'large';
  color?: string;
  style?: ViewStyle;
}

const Loading: React.FC<LoadingProps> = ({
  visible = true,
  message,
  fullScreen = false,
  overlay = false,
  size = 'large',
  color = Colors.primary[500],
  style,
}) => {
  if (!visible) return null;

  // Overlay loader (modal)
  if (overlay) {
    return (
      <Modal transparent visible={visible} animationType="fade">
        <View style={styles.overlayContainer}>
          <View style={styles.overlayContent}>
            <View style={styles.loaderCircle}>
              <ActivityIndicator size={size} color={color} />
            </View>
            {message && <Text style={styles.message}>{message}</Text>}
          </View>
        </View>
      </Modal>
    );
  }

  // Full screen loader
  if (fullScreen) {
    return (
      <View style={[styles.fullScreenContainer, style]}>
        <View style={styles.loaderCircle}>
          <ActivityIndicator size={size} color={color} />
        </View>
        {message && <Text style={styles.message}>{message}</Text>}
      </View>
    );
  }

  // Inline loader
  return (
    <View style={[styles.inlineContainer, style]}>
      <ActivityIndicator size={size} color={color} />
      {message && <Text style={styles.inlineMessage}>{message}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  fullScreenContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background.primary,
  },
  overlayContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.overlay,
  },
  overlayContent: {
    backgroundColor: Colors.background.elevated,
    padding: Spacing['2xl'],
    borderRadius: BorderRadius['2xl'],
    alignItems: 'center',
    minWidth: 140,
    ...Shadows.xl,
  },
  loaderCircle: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.base,
  },
  inlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.base,
  },
  message: {
    marginTop: Spacing.md,
    fontSize: Typography.fontSize.base,
    fontWeight: '500',
    color: Colors.text.secondary,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  inlineMessage: {
    marginLeft: Spacing.md,
    fontSize: Typography.fontSize.base,
    fontWeight: '500',
    color: Colors.text.secondary,
  },
});

export default Loading;

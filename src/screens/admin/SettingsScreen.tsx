/**
 * Admin Settings Screen
 * App settings and admin configuration
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Header, Card, Button, LanguageSwitcher } from '../../components/ui';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../../theme';
import { useAppDispatch, useAppSelector } from '../../store';
import { logoutUser } from '../../store/slices/authSlice';

interface SettingsItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightComponent?: React.ReactNode;
  showArrow?: boolean;
  danger?: boolean;
}

const SettingsItem: React.FC<SettingsItemProps> = ({
  icon,
  title,
  subtitle,
  onPress,
  rightComponent,
  showArrow = true,
  danger = false,
}) => (
  <TouchableOpacity
    style={styles.settingsItem}
    onPress={onPress}
    disabled={!onPress && !rightComponent}
    activeOpacity={onPress ? 0.7 : 1}
  >
    <View style={[styles.settingsIcon, danger && styles.settingsIconDanger]}>
      <Ionicons name={icon} size={22} color={danger ? Colors.error : Colors.primary[600]} />
    </View>
    <View style={styles.settingsContent}>
      <Text style={[styles.settingsTitle, danger && styles.settingsTitleDanger]}>{title}</Text>
      {subtitle && <Text style={styles.settingsSubtitle}>{subtitle}</Text>}
    </View>
    {rightComponent}
    {showArrow && onPress && !rightComponent && (
      <Ionicons name="chevron-forward" size={20} color={Colors.text.tertiary} />
    )}
  </TouchableOpacity>
);

const SettingsScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  // Settings state
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [autoApprove, setAutoApprove] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      t('auth.logout'),
      'Are you sure you want to logout?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('auth.logout'),
          style: 'destructive',
          onPress: async () => {
            await dispatch(logoutUser());
          },
        },
      ]
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all cached data. You may need to reload some content.',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              // Clear specific cache keys, not all AsyncStorage
              await AsyncStorage.multiRemove(['cached_products', 'cached_orders']);
              Alert.alert('Success', 'Cache cleared successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear cache');
            }
          },
        },
      ]
    );
  };

  const handleContactSupport = () => {
    Linking.openURL('mailto:support@cropcart.com?subject=Admin Support Request');
  };

  const handleViewDocs = () => {
    Linking.openURL('https://docs.cropcart.com/admin');
  };

  const handleExportData = () => {
    Alert.alert(
      'Export Data',
      'This will generate a report of all platform data. You will receive an email with the download link.',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: 'Export',
          onPress: () => {
            Alert.alert('Success', 'Export request submitted. You will receive an email shortly.');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Header title={t('nav.settings')} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Admin Profile */}
        <Card style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.profileAvatar}>
              <Ionicons name="shield-checkmark" size={32} color={Colors.primary[600]} />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name || 'Admin'}</Text>
              <Text style={styles.profileEmail}>{user?.email || 'admin@cropcart.com'}</Text>
              <View style={styles.profileBadge}>
                <Ionicons name="star" size={12} color={Colors.secondary[600]} />
                <Text style={styles.profileBadgeText}>Administrator</Text>
              </View>
            </View>
          </View>
        </Card>

        {/* Language Settings */}
        <Text style={styles.sectionTitle}>{t('profile.language')}</Text>
        <Card style={styles.settingsCard}>
          <View style={styles.languageSection}>
            <View style={styles.languageInfo}>
              <Ionicons name="language" size={22} color={Colors.primary[600]} />
              <View style={styles.languageText}>
                <Text style={styles.settingsTitle}>{t('profile.changeLanguage')}</Text>
                <Text style={styles.settingsSubtitle}>
                  {i18n.language === 'en' ? 'English' : 'தமிழ்'}
                </Text>
              </View>
            </View>
            <LanguageSwitcher />
          </View>
        </Card>

        {/* Notifications */}
        <Text style={styles.sectionTitle}>Notifications</Text>
        <Card style={styles.settingsCard}>
          <SettingsItem
            icon="notifications"
            title="Push Notifications"
            subtitle="Receive alerts for new orders and approvals"
            showArrow={false}
            rightComponent={
              <Switch
                value={pushNotifications}
                onValueChange={setPushNotifications}
                trackColor={{ false: Colors.neutral[300], true: Colors.primary[300] }}
                thumbColor={pushNotifications ? Colors.primary[600] : Colors.neutral[400]}
              />
            }
          />
          <View style={styles.divider} />
          <SettingsItem
            icon="mail"
            title="Email Notifications"
            subtitle="Receive daily summary emails"
            showArrow={false}
            rightComponent={
              <Switch
                value={emailNotifications}
                onValueChange={setEmailNotifications}
                trackColor={{ false: Colors.neutral[300], true: Colors.primary[300] }}
                thumbColor={emailNotifications ? Colors.primary[600] : Colors.neutral[400]}
              />
            }
          />
        </Card>

        {/* App Settings */}
        <Text style={styles.sectionTitle}>App Settings</Text>
        <Card style={styles.settingsCard}>
          <SettingsItem
            icon="moon"
            title="Dark Mode"
            subtitle="Use dark theme"
            showArrow={false}
            rightComponent={
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                trackColor={{ false: Colors.neutral[300], true: Colors.primary[300] }}
                thumbColor={darkMode ? Colors.primary[600] : Colors.neutral[400]}
              />
            }
          />
          <View style={styles.divider} />
          <SettingsItem
            icon="checkmark-circle"
            title="Auto-Approve Farmers"
            subtitle="Automatically approve new farmer registrations"
            showArrow={false}
            rightComponent={
              <Switch
                value={autoApprove}
                onValueChange={setAutoApprove}
                trackColor={{ false: Colors.neutral[300], true: Colors.primary[300] }}
                thumbColor={autoApprove ? Colors.primary[600] : Colors.neutral[400]}
              />
            }
          />
        </Card>

        {/* Data Management */}
        <Text style={styles.sectionTitle}>Data Management</Text>
        <Card style={styles.settingsCard}>
          <SettingsItem
            icon="download"
            title="Export Data"
            subtitle="Download all platform data"
            onPress={handleExportData}
          />
          <View style={styles.divider} />
          <SettingsItem
            icon="trash"
            title="Clear Cache"
            subtitle="Clear local cached data"
            onPress={handleClearCache}
          />
        </Card>

        {/* Support */}
        <Text style={styles.sectionTitle}>Support</Text>
        <Card style={styles.settingsCard}>
          <SettingsItem
            icon="help-circle"
            title="Help Center"
            subtitle="View FAQs and guides"
            onPress={handleViewDocs}
          />
          <View style={styles.divider} />
          <SettingsItem
            icon="chatbubble"
            title="Contact Support"
            subtitle="Get help from our team"
            onPress={handleContactSupport}
          />
          <View style={styles.divider} />
          <SettingsItem
            icon="document-text"
            title="Terms & Conditions"
            onPress={() => Linking.openURL('https://cropcart.com/terms')}
          />
          <View style={styles.divider} />
          <SettingsItem
            icon="shield"
            title="Privacy Policy"
            onPress={() => Linking.openURL('https://cropcart.com/privacy')}
          />
        </Card>

        {/* Account Actions */}
        <Text style={styles.sectionTitle}>Account</Text>
        <Card style={styles.settingsCard}>
          <SettingsItem
            icon="log-out"
            title={t('auth.logout')}
            onPress={handleLogout}
            danger
            showArrow={false}
          />
        </Card>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appName}>CropCart Admin</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
          <Text style={styles.appCopyright}>© 2026 CropCart. All rights reserved.</Text>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  profileCard: {
    marginBottom: Spacing.xl,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileAvatar: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: Colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  profileEmail: {
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  profileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.secondary[100],
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  profileBadgeText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.secondary[700],
    fontWeight: '600',
    marginLeft: 6,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '700',
    color: Colors.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing.md,
    marginTop: Spacing.lg,
  },
  settingsCard: {
    marginBottom: Spacing.md,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  settingsIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  settingsIconDanger: {
    backgroundColor: Colors.error + '15',
  },
  settingsContent: {
    flex: 1,
  },
  settingsTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text.primary,
    letterSpacing: -0.2,
  },
  settingsTitleDanger: {
    color: Colors.error,
  },
  settingsSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border.light,
    marginLeft: 64,
  },
  languageSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
  },
  languageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  languageText: {
    marginLeft: Spacing.md,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
  },
  appName: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  appVersion: {
    fontSize: Typography.fontSize.base,
    color: Colors.text.tertiary,
    marginBottom: Spacing.sm,
    fontWeight: '500',
  },
  appCopyright: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
  },
  bottomSpacer: {
    height: Spacing.xl,
  },
});

export default SettingsScreen;

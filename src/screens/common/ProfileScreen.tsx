/**
 * Profile Screen
 * User profile with settings and logout
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../store';
import { logoutUser } from '../../store/slices/authSlice';
import { Header, Button, Card, LanguageSwitcher } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';

const ProfileScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  
  const { user, isLoading } = useAppSelector((state) => state.auth);
  const isFarmer = user?.role === 'farmer';

  const handleLogout = () => {
    Alert.alert(
      t('auth.logout'),
      t('auth.logoutConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('auth.logout'),
          style: 'destructive',
          onPress: () => dispatch(logoutUser()),
        },
      ]
    );
  };

  const menuItems = [
    {
      icon: 'person-outline',
      label: t('profile.editProfile'),
      onPress: () => navigation.navigate('EditProfile'),
    },
    ...(isFarmer
      ? [
          {
            icon: 'leaf-outline',
            label: t('nav.myProducts'),
            onPress: () => navigation.navigate('Products'),
          },
          {
            icon: 'receipt-outline',
            label: t('nav.orders'),
            onPress: () => navigation.navigate('Orders'),
          },
        ]
      : []),
    {
      icon: 'help-circle-outline',
      label: t('profile.helpSupport'),
      onPress: () => Alert.alert(
        t('profile.helpSupport'),
        'Need help? Contact us!\n\n📧 Email: support@cropkart.com\n📞 Phone: +91 98765 43210\n⏰ Hours: Mon-Sat, 9AM-6PM\n\nFAQ:\n• How to place an order?\n  Browse products, add to cart, and checkout!\n\n• How to track my order?\n  Go to Orders tab to see order status.\n\n• Payment methods?\n  Cash on Delivery (COD) available.',
        [{ text: t('common.ok') }]
      ),
    },
    {
      icon: 'document-text-outline',
      label: t('profile.termsConditions'),
      onPress: () => Alert.alert(
        t('profile.termsConditions'),
        'Terms & Conditions\n\n1. ACCEPTANCE OF TERMS\nBy using CropKart, you agree to these terms.\n\n2. USER ACCOUNTS\n• You must provide accurate information\n• You are responsible for your account security\n• One account per person\n\n3. ORDERS & PAYMENTS\n• All prices are in INR\n• Orders can be cancelled before shipping\n• COD available for all orders\n\n4. DELIVERY\n• Delivery times are estimates\n• Fresh produce delivered within 24-48 hours\n\n5. RETURNS & REFUNDS\n• Damaged items can be returned\n• Refunds processed within 5-7 days\n\nLast updated: January 2026',
        [{ text: t('common.ok') }]
      ),
    },
    {
      icon: 'shield-outline',
      label: t('profile.privacyPolicy'),
      onPress: () => Alert.alert(
        t('profile.privacyPolicy'),
        'Privacy Policy\n\n1. INFORMATION WE COLLECT\n• Name, email, phone number\n• Delivery address\n• Location data (with permission)\n• Order history\n\n2. HOW WE USE YOUR DATA\n• Process and deliver orders\n• Send order updates\n• Improve our services\n• Customer support\n\n3. DATA PROTECTION\n• Your data is encrypted\n• We never sell your data\n• You can request data deletion\n\n4. LOCATION DATA\n• Used to show nearby products\n• You can disable anytime\n\n5. CONTACT US\nFor privacy concerns:\nsupport@cropkart.com\n\nLast updated: January 2026',
        [{ text: t('common.ok') }]
      ),
    },
  ];

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'farmer': return t('auth.farmer');
      case 'consumer': return t('auth.consumer');
      case 'admin': return 'Admin';
      default: return role;
    }
  };

  return (
    <View style={styles.container}>
      <Header title={t('nav.profile')} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xl }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <Card variant="elevated" padding="large" style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.avatarContainer}>
              {user?.profileImage ? (
                <Image source={{ uri: user.profileImage }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarText}>
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </Text>
                </View>
              )}
              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>
                  {getRoleLabel(user?.role || '')}
                </Text>
              </View>
            </View>
            
            <View style={styles.profileInfo}>
              <Text style={styles.userName}>{user?.name || t('profile.guest')}</Text>
              <Text style={styles.userEmail}>{user?.email || ''}</Text>
              {user?.phone && (
                <View style={styles.phoneRow}>
                  <Ionicons name="call-outline" size={14} color={Colors.text.tertiary} />
                  <Text style={styles.phoneText}>{user.phone}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Farmer Info */}
          {isFarmer && user?.farmName && (
            <View style={styles.farmInfo}>
              <Ionicons name="home-outline" size={18} color={Colors.primary[500]} />
              <View style={styles.farmDetails}>
                <Text style={styles.farmName}>{user.farmName}</Text>
                {user.farmDescription && (
                  <Text style={styles.farmDescription} numberOfLines={2}>
                    {user.farmDescription}
                  </Text>
                )}
              </View>
            </View>
          )}

          {/* Location */}
          {user?.address && (
            <View style={styles.locationInfo}>
              <Ionicons name="location-outline" size={18} color={Colors.primary[500]} />
              <Text style={styles.locationText}>
                {[user.address.city, user.address.state].filter(Boolean).join(', ')}
              </Text>
            </View>
          )}
        </Card>

        {/* Language Switcher */}
        <Card variant="flat" padding="medium" style={styles.languageCard}>
          <View style={styles.languageRow}>
            <View style={styles.languageLabelRow}>
              <Ionicons name="language-outline" size={22} color={Colors.primary[500]} />
              <Text style={styles.languageLabel}>{t('profile.language')}</Text>
            </View>
            <LanguageSwitcher />
          </View>
        </Card>

        {/* Menu Items */}
        <Card variant="elevated" padding="none" style={styles.menuCard}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.menuItem,
                index < menuItems.length - 1 && styles.menuItemBorder,
              ]}
              onPress={item.onPress}
            >
              <View style={styles.menuIconContainer}>
                <Ionicons
                  name={item.icon as any}
                  size={22}
                  color={Colors.primary[500]}
                />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={Colors.text.tertiary}
              />
            </TouchableOpacity>
          ))}
        </Card>

        {/* App Version */}
        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>
            {t('profile.appVersion')}: 1.0.0
          </Text>
        </View>

        {/* Logout Button */}
        <View style={styles.logoutContainer}>
          <Button
            title={t('auth.logout')}
            variant="danger"
            fullWidth
            loading={isLoading}
            onPress={handleLogout}
            leftIcon={<Ionicons name="log-out-outline" size={20} color="#FFFFFF" />}
          />
        </View>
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
  profileCard: {
    margin: Spacing.lg,
    marginBottom: Spacing.md,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: Spacing.xl,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  avatarPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.primary[600],
  },
  roleBadge: {
    position: 'absolute',
    bottom: -4,
    left: '50%',
    transform: [{ translateX: -30 }],
    backgroundColor: Colors.primary[500],
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.md,
  },
  roleBadgeText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '800',
    color: Colors.text.primary,
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  userEmail: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  phoneText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginLeft: 6,
    fontWeight: '500',
  },
  farmInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: Spacing.lg,
    paddingTop: Spacing.base,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  farmDetails: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  farmName: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  farmDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginTop: 4,
    fontWeight: '500',
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.base,
    paddingTop: Spacing.base,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  locationText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginLeft: Spacing.md,
    fontWeight: '500',
  },
  languageCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  languageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  languageLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  languageLabel: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text.primary,
    marginLeft: Spacing.md,
  },
  menuCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing.base,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.base,
  },
  menuLabel: {
    flex: 1,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    fontWeight: '500',
  },
  versionContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.base,
  },
  versionText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    fontWeight: '500',
  },
  logoutContainer: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.base,
  },
});

export default ProfileScreen;

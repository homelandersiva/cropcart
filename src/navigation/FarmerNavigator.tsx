/**
 * Farmer Navigator
 * Tab + Stack navigator for farmer role
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FarmerStackParamList, FarmerTabParamList } from './types';
import { Colors, Typography } from '../theme';

// Import Farmer Screens
import DashboardScreen from '../screens/farmer/DashboardScreen';
import FarmerProductsScreen from '../screens/farmer/ProductsScreen';
import FarmerOrdersScreen from '../screens/farmer/OrdersScreen';
import ProfileScreen from '../screens/common/ProfileScreen';
import AddProductScreen from '../screens/farmer/AddProductScreen';
import EditProductScreen from '../screens/farmer/EditProductScreen';
import ProductDetailScreen from '../screens/common/ProductDetailScreen';
import OrderDetailScreen from '../screens/common/OrderDetailScreen';
import EditProfileScreen from '../screens/common/EditProfileScreen';

const Tab = createBottomTabNavigator<FarmerTabParamList>();
const Stack = createNativeStackNavigator<FarmerStackParamList>();

const FarmerTabs: React.FC = () => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          switch (route.name) {
            case 'Dashboard':
              iconName = focused ? 'grid' : 'grid-outline';
              break;
            case 'Products':
              iconName = focused ? 'leaf' : 'leaf-outline';
              break;
            case 'Orders':
              iconName = focused ? 'receipt' : 'receipt-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
            default:
              iconName = 'ellipse';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.primary[500],
        tabBarInactiveTintColor: Colors.text.tertiary,
        tabBarStyle: {
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: Typography.fontSize.xs,
          fontWeight: '500',
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: t('nav.dashboard'),
        }}
      />
      <Tab.Screen
        name="Products"
        component={FarmerProductsScreen}
        options={{
          tabBarLabel: t('nav.products'),
        }}
      />
      <Tab.Screen
        name="Orders"
        component={FarmerOrdersScreen}
        options={{
          tabBarLabel: t('nav.orders'),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: t('nav.profile'),
        }}
      />
    </Tab.Navigator>
  );
};

const FarmerNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="FarmerTabs" component={FarmerTabs} />
      <Stack.Screen name="AddProduct" component={AddProductScreen} />
      <Stack.Screen name="EditProduct" component={EditProductScreen} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
      <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
    </Stack.Navigator>
  );
};

export default FarmerNavigator;

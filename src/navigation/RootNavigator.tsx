/**
 * Root Navigator
 * Main navigation container that switches between Auth and App navigators
 */

import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector, useAppDispatch } from '../store';
import { fetchProfile } from '../store/slices/authSlice';
import { Loading } from '../components/ui';
import { RootStackParamList } from './types';

import AuthNavigator from './AuthNavigator';
import ConsumerNavigator from './ConsumerNavigator';
import FarmerNavigator from './FarmerNavigator';
import AdminNavigator from './AdminNavigator';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, user, token, isLoading } = useAppSelector(
    (state) => state.auth
  );

  useEffect(() => {
    // If we have a token but no user, fetch the profile
    if (token && !user) {
      dispatch(fetchProfile());
    }
  }, [dispatch, token, user]);

  // Show loading while checking auth state
  if (isLoading && token && !user) {
    return <Loading fullScreen message="Loading..." />;
  }

  // Determine which navigator to show based on user role
  const getAppNavigator = () => {
    if (!isAuthenticated || !user) {
      return <Stack.Screen name="Auth" component={AuthNavigator} />;
    }

    switch (user.role) {
      case 'farmer':
        return <Stack.Screen name="Farmer" component={FarmerNavigator} />;
      case 'admin':
        return <Stack.Screen name="Admin" component={AdminNavigator} />;
      case 'consumer':
      default:
        return <Stack.Screen name="Consumer" component={ConsumerNavigator} />;
    }
  };

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      >
        {getAppNavigator()}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;

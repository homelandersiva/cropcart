/**
 * Root Navigator
 * Main navigation container that switches between Auth and App navigators
 */

import React, { useEffect, useCallback, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AppState, AppStateStatus } from 'react-native';
import * as Location from 'expo-location';
import { useAppSelector, useAppDispatch } from '../store';
import { fetchProfile, updateUserLocation } from '../store/slices/authSlice';
import { setUserLocation, setLocationLoading, setLocationError } from '../store/slices/uiSlice';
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
  const isUpdatingLocation = useRef(false);
  const lastLocationUpdate = useRef<number>(0);

  useEffect(() => {
    // If we have a token but no user, fetch the profile
    if (token && !user) {
      dispatch(fetchProfile());
    }
  }, [dispatch, token, user]);

  // Function to update location with debouncing
  const updateLocationToBackend = useCallback(async () => {
    if (!isAuthenticated || !user || !token) {
      return;
    }

    // Prevent multiple simultaneous updates
    if (isUpdatingLocation.current) {
      console.log('Location update already in progress, skipping...');
      return;
    }

    // Rate limiting: Don't update more than once every 30 seconds
    const now = Date.now();
    if (now - lastLocationUpdate.current < 30000) {
      console.log('Location updated recently, skipping...');
      return;
    }

    isUpdatingLocation.current = true;

    try {
      dispatch(setLocationLoading(true));
      
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Location permission denied');
        dispatch(setLocationError('Location permission denied'));
        return;
      }

      console.log('Getting current position...');
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { longitude, latitude } = location.coords;
      console.log('Location captured:', { latitude, longitude });

      // Update UI state for nearby products
      dispatch(setUserLocation({ latitude, longitude }));

      // Save location to backend
      try {
        const result = await dispatch(updateUserLocation([longitude, latitude])).unwrap();
        console.log('Location saved to backend:', result);
        lastLocationUpdate.current = now;
      } catch (saveError) {
        console.error('Failed to save location to backend:', saveError);
      }
    } catch (error) {
      console.error('Auto location update failed:', error);
      dispatch(setLocationError('Failed to get location'));
    } finally {
      isUpdatingLocation.current = false;
      dispatch(setLocationLoading(false));
    }
  }, [isAuthenticated, user, token, dispatch]);

  // Update location when authenticated (on mount)
  useEffect(() => {
    if (isAuthenticated && user && token) {
      updateLocationToBackend();
    }
  }, [isAuthenticated, user, token, updateLocationToBackend]);

  // Update location when app comes to foreground (with debouncing)
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active' && isAuthenticated && user && token) {
        console.log('App became active, checking if location update needed...');
        updateLocationToBackend();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, [isAuthenticated, user, token, updateLocationToBackend]);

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

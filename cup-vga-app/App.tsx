import 'react-native-get-random-values';
import './src/i18n';

import { JSX, useEffect } from 'react';
import { AppState, Platform, StatusBar, StyleSheet } from 'react-native';
import { colors } from './src/theme/colors';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { PersistGate } from 'redux-persist/integration/react';
import { Provider as ReduxProvider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClientProvider, focusManager } from '@tanstack/react-query';
import { persistor, store } from './src/store/configure-store';
import { queryClient } from './src/api/queryClient';
import { navigationRef } from './src/helpers/navigate';
import AppNavigator from './src/navigation/app-navigator';
import Toast from 'react-native-toast-message';
import { toastConfig } from './src/components/toast/toast-config';
import { configureGoogleSignin } from './src/features/auth/socialAuth';
import { usePushNotifications } from './src/features/notifications/push.hooks';

const PushNotificationsController = (): null => {
  usePushNotifications();
  return null;
};

const App = (): JSX.Element => {
  useEffect(() => {
    configureGoogleSignin();
  }, []);

  // React Query has no notion of "window focus" in React Native, so wire it to
  // AppState. This lets `refetchOnWindowFocus` queries refresh when the app
  // returns to the foreground and pauses background polling to save battery.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (Platform.OS !== 'web') {
        focusManager.setFocused(state === 'active');
      }
    });

    return () => subscription.remove();
  }, []);

  return (
    <GestureHandlerRootView style={styles.container}>
      <BottomSheetModalProvider>
        <KeyboardProvider>
          <ReduxProvider store={store}>
            <PersistGate loading={null} persistor={persistor}>
              <QueryClientProvider client={queryClient}>
                <SafeAreaProvider>
                  <PushNotificationsController />
                  <NavigationContainer ref={navigationRef}>
                    <StatusBar
                      barStyle="dark-content"
                      backgroundColor="transparent"
                      translucent
                    />
                    <AppNavigator />
                  </NavigationContainer>
                  <Toast config={toastConfig} topOffset={56} />
                </SafeAreaProvider>
              </QueryClientProvider>
            </PersistGate>
          </ReduxProvider>
        </KeyboardProvider>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});

export default App;

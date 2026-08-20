import { CommonActions } from '@react-navigation/native';
import { FC, JSX, useEffect } from 'react';
import {
  Image,
  PermissionsAndroid,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { useAppSelector } from '../store/hooks';
import { IMAGES } from '../constants';
import { PLATFORM_IOS } from '../theme/dimentions';
import { ScreenNavigationProps } from '../types';
import { onboardingStorage } from '../helpers/onboarding-storage';

const CheckStateScreen: FC<ScreenNavigationProps> = ({
  navigation,
}): JSX.Element => {
  const { isAuthenticated } = useAppSelector(state => state.auth);

  const requestPermissions = async (): Promise<void> => {
    if (!PLATFORM_IOS) {
      await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ]);
    }
  };

  const resolveInitialRoute = async (): Promise<string> => {
    if (isAuthenticated) return 'BottomNavigator';

    const hasSeenLanguage = await onboardingStorage.hasSeenLanguage();

    const hasSeenGetStarted = await onboardingStorage.hasSeenGetStarted();
    if (!hasSeenGetStarted && !hasSeenLanguage) return 'GetStarted';

    if (!hasSeenLanguage) return 'ChooseLanguage';

    const hasSeenWelcome = await onboardingStorage.hasSeenWelcome();
    if (!hasSeenWelcome) return 'Welcome';

    return 'Login';
  };

  const checkState = async (): Promise<void> => {
    const minSplashVisible = new Promise<void>(resolve =>
      setTimeout(resolve, 2500),
    );

    await requestPermissions();

    const routeName = await resolveInitialRoute();

    await minSplashVisible;

    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: routeName }],
      }),
    );
  };

  useEffect(() => {
    checkState();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        translucent
        backgroundColor="transparent"
      />
      <Image
        source={IMAGES.SPLASH_LOGO_COLOR}
        style={styles.logo}
        resizeMode="contain"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  logo: {
    width: 180,
    height: 180 * (797 / 788),
  },
});

export default CheckStateScreen;

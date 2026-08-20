import { CommonActions } from '@react-navigation/native';
import { parseApiError } from '../../api/parseApiError';
import { toast } from '../../helpers/toast';
import { StackNavigation } from '../../types';
import { useAppleSignIn, useGoogleSignIn } from './auth.hooks';
import {
  SocialSignInCancelledError,
  isAppleSignInSupported,
  isGoogleSignInConfigured,
} from './socialAuth';

export const useSocialAuth = (navigation: StackNavigation) => {
  const google = useGoogleSignIn();
  const apple = useAppleSignIn();

  const goToHome = (): void => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'BottomNavigator' }],
      }),
    );
  };

  const handleError = (error: unknown): void => {
    if (error instanceof SocialSignInCancelledError) {
      return;
    }

    toast.error(parseApiError(error).message);
  };

  const onGooglePress = (): void => {
    google.mutate(undefined, { onSuccess: goToHome, onError: handleError });
  };

  const onApplePress = (): void => {
    apple.mutate(undefined, { onSuccess: goToHome, onError: handleError });
  };

  return {
    onGooglePress,
    onApplePress,
    isGooglePending: google.isPending,
    isApplePending: apple.isPending,
    isAppleSupported: isAppleSignInSupported(),
    isGoogleSupported: isGoogleSignInConfigured(),
  };
};

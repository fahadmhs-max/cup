import { useMutation } from '@tanstack/react-query';
import { useAppDispatch } from '../../store/hooks';
import {
  login as loginAction,
  logout as logoutAction,
} from '../../store/slices/auth-slice';
import { resetApplication } from '../../store/slices/store-slice';
import { queryClient } from '../../api/queryClient';
import { authApi } from './auth.api';
import { signInWithApple, signInWithGoogle } from './socialAuth';
import { AuthSessionResponse } from './auth.types';
import { unregisterDeviceToken } from '../notifications/push-lifecycle';

const useSessionEstablisher = () => {
  const dispatch = useAppDispatch();

  return (data: AuthSessionResponse) => {
    dispatch(
      loginAction({
        user: data.user,
        accessToken: data.tokens.accessToken,
        refreshToken: data.tokens.refreshToken,
        isAuthenticated: true,
      }),
    );
  };
};

export const useSignup = () => useMutation({ mutationFn: authApi.signup });

export const useVerifyOtp = () =>
  useMutation({ mutationFn: authApi.verifyOtp });

export const useSetPassword = () => {
  const establishSession = useSessionEstablisher();
  return useMutation({
    mutationFn: authApi.setPassword,
    onSuccess: establishSession,
  });
};

export const useSignin = () => {
  const establishSession = useSessionEstablisher();
  return useMutation({
    mutationFn: authApi.signin,
    onSuccess: establishSession,
  });
};

export const useGoogleSignIn = () => {
  const establishSession = useSessionEstablisher();
  return useMutation({
    mutationFn: signInWithGoogle,
    onSuccess: establishSession,
  });
};

export const useAppleSignIn = () => {
  const establishSession = useSessionEstablisher();
  return useMutation({
    mutationFn: signInWithApple,
    onSuccess: establishSession,
  });
};

export const useForgotPassword = () =>
  useMutation({ mutationFn: authApi.forgotPassword });

export const useResetPassword = () =>
  useMutation({ mutationFn: authApi.resetPassword });

export const useResendOtp = () =>
  useMutation({ mutationFn: authApi.resendOtp });

export const useLogout = () => {
  const dispatch = useAppDispatch();
  return useMutation({
    // Remove this device's push token while the access token is still valid,
    // then sign out on the backend.
    mutationFn: async () => {
      await unregisterDeviceToken();
      return authApi.logout();
    },
    onSettled: () => {
      dispatch(logoutAction());
      dispatch(resetApplication());
      queryClient.clear();
    },
  });
};

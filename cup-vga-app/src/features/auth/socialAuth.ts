import { Platform } from 'react-native';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { appleAuth } from '@invertase/react-native-apple-authentication';
import { env } from '../../config/env';
import { authApi } from './auth.api';
import { AuthSessionResponse } from './auth.types';

export class SocialSignInCancelledError extends Error {
  constructor() {
    super('SOCIAL_SIGN_IN_CANCELLED');
    this.name = 'SocialSignInCancelledError';
  }
}

let configured = false;

export const isGoogleSignInConfigured = (): boolean => {
  const id = env.GOOGLE_WEB_CLIENT_ID;
  return !!id && !id.startsWith('<');
};

export const configureGoogleSignin = (): void => {
  if (configured || !isGoogleSignInConfigured()) {
    return;
  }

  GoogleSignin.configure({
    webClientId: env.GOOGLE_WEB_CLIENT_ID,
    offlineAccess: false,
  });

  configured = true;
};

const extractGoogleIdToken = (result: unknown): string | null => {
  const res = result as
    | { idToken?: string | null; data?: { idToken?: string | null } }
    | null
    | undefined;

  return res?.data?.idToken ?? res?.idToken ?? null;
};

export const signInWithGoogle = async (): Promise<AuthSessionResponse> => {
  if (!isGoogleSignInConfigured()) {
    throw new Error('Google Sign-In is not available yet.');
  }

  configureGoogleSignin();

  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  let result: unknown;

  try {
    result = await GoogleSignin.signIn();
  } catch (error) {
    if ((error as { code?: string })?.code === statusCodes.SIGN_IN_CANCELLED) {
      throw new SocialSignInCancelledError();
    }

    throw error;
  }

  if ((result as { type?: string })?.type === 'cancelled') {
    throw new SocialSignInCancelledError();
  }

  const idToken = extractGoogleIdToken(result);

  if (!idToken) {
    throw new Error('Could not retrieve a Google ID token. Please try again.');
  }

  return authApi.google({ idToken });
};

export const isAppleSignInSupported = (): boolean =>
  Platform.OS === 'ios' && appleAuth.isSupported;

export const signInWithApple = async (): Promise<AuthSessionResponse> => {
  let resp: Awaited<ReturnType<typeof appleAuth.performRequest>>;

  try {
    resp = await appleAuth.performRequest({
      requestedOperation: appleAuth.Operation.LOGIN,
      requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
    });
  } catch (error) {
    if ((error as { code?: string })?.code === appleAuth.Error.CANCELED) {
      throw new SocialSignInCancelledError();
    }

    throw error;
  }

  const { identityToken, fullName } = resp;

  if (!identityToken) {
    throw new Error(
      'Could not retrieve an Apple identity token. Please try again.',
    );
  }

  const displayName = fullName
    ? [fullName.givenName, fullName.familyName].filter(Boolean).join(' ').trim()
    : '';

  return authApi.apple({
    identityToken,
    fullName: displayName || undefined,
  });
};

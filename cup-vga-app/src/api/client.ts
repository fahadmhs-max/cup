import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { env } from '../config/env';
import { ENDPOINTS } from './endpoints';
import { queryClient } from './queryClient';
import { store } from '../store/configure-store';
import { logout, setTokens } from '../store/slices/auth-slice';
import { resetApplication } from '../store/slices/store-slice';
import { getCurrentLocale } from '../i18n';
import { navigationRef } from '../helpers/navigate';
import { CommonActions } from '@react-navigation/native';
import { AuthTokens } from '../features/auth/auth.types';

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const apiClient = axios.create({
  baseURL: env.API_URL,
  timeout: env.API_TIMEOUT,
  maxBodyLength: Infinity,
  maxContentLength: Infinity,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(config => {
  const { accessToken } = store.getState().auth;

  if (accessToken && config.headers) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  if (config.headers) {
    config.headers['x-lang'] = getCurrentLocale();
  }

  return config;
});

let refreshPromise: Promise<string> | null = null;

const forceLogout = (): void => {
  store.dispatch(logout());
  store.dispatch(resetApplication());
  queryClient.clear();

  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] }),
    );
  }
};

const runRefresh = async (): Promise<string> => {
  const { refreshToken } = store.getState().auth;

  if (!refreshToken) {
    throw new Error('No refresh token');
  }

  const { data } = await axios.post<{ tokens: AuthTokens }>(
    `${env.API_URL}${ENDPOINTS.auth.refresh}`,
    { refreshToken },
  );

  store.dispatch(
    setTokens({
      accessToken: data.tokens.accessToken,
      refreshToken: data.tokens.refreshToken,
    }),
  );

  return data.tokens.accessToken;
};

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const isUnauthorized = error.response?.status === 401;
    const isAuthRoute = original?.url?.includes('/auth/');
    const hasRefreshToken = !!store.getState().auth.refreshToken;

    if (
      !isUnauthorized ||
      !original ||
      original._retry ||
      isAuthRoute ||
      !hasRefreshToken
    ) {
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = runRefresh().finally(() => {
          refreshPromise = null;
        });
      }

      const newAccessToken = await refreshPromise;

      if (original.headers) {
        original.headers.Authorization = `Bearer ${newAccessToken}`;
      }

      return apiClient(original);
    } catch (refreshError) {
      forceLogout();
      return Promise.reject(refreshError);
    }
  },
);

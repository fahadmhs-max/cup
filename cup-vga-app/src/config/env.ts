import { Platform } from 'react-native';

const API_PREFIX = '/api/v1';
const DEV_PORT = 1337;
const DEV_LAN_HOST: string | null = null;

const DEV_HOST = Platform.select({
  android: `http://10.0.2.2:${DEV_PORT}`,
  ios: `http://localhost:${DEV_PORT}`,
  default: `http://localhost:${DEV_PORT}`,
}) as string;

const PROD_HOST = 'https://cup-app.net';

const resolveHost = (): string => {
  if (__DEV__) {
    return DEV_LAN_HOST ? `${DEV_LAN_HOST}:${DEV_PORT}` : DEV_HOST;
  }

  return PROD_HOST;
};

const GOOGLE_WEB_CLIENT_ID =
  '889245373484-63jo3gbk8df9tmh2ca15bkc8aikn6rjo.apps.googleusercontent.com';

const ASSET_BASE_URL = 'https://cupapp.s3.ap-south-1.amazonaws.com';

export const env = {
  API_URL: `${resolveHost()}${API_PREFIX}`,
  API_TIMEOUT: 15000,
  GOOGLE_WEB_CLIENT_ID,
  ASSET_BASE_URL,
  TERMS_URL: `${PROD_HOST}/dashboard/terms.html`,
  PRIVACY_URL: `${PROD_HOST}/dashboard/privacy.html`,
} as const;

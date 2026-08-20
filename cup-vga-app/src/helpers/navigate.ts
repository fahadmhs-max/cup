import { createNavigationContainerRef } from '@react-navigation/native';
import { RootStackParamsList } from '../types';

export const navigationRef =
  createNavigationContainerRef<RootStackParamsList>();

export const navigate = (
  name: string,
  params?: Record<string, unknown>,
): void => {
  if (navigationRef.isReady()) {
    (navigationRef.navigate as (n: string, p?: object) => void)(name, params);
  }
};

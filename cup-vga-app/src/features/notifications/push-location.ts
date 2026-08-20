import { PermissionsAndroid, Platform } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../../constants';

export interface DeviceCoords {
  lat: number;
  lng: number;
}

// Short, coarse fix — coarse accuracy is plenty for a ~100km "nearby" radius, and
// the short timeout keeps token registration from waiting on a slow GPS lock.
const FIX_TIMEOUT_MS = 4000;
// Accept a recent cached fix so we usually resolve instantly without a new lock.
const MAX_FIX_AGE_MS = 60_000;

const isValidLat = (n: number): boolean =>
  Number.isFinite(n) && n >= -90 && n <= 90;

const isValidLng = (n: number): boolean =>
  Number.isFinite(n) && n >= -180 && n <= 180;

/**
 * Whether location permission is ALREADY granted, checked WITHOUT ever
 * triggering a prompt. Android uses the OS check API; iOS relies on the flag the
 * app persists once its own location flow has been granted (see
 * `useCurrentLocation`), since react-native-geolocation-service has no
 * prompt-free status check on iOS.
 */
const hasLocationPermissionNoPrompt = async (): Promise<boolean> => {
  if (Platform.OS === 'android') {
    return PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    );
  }
  return (await AsyncStorage.getItem(STORAGE_KEYS.LOCATION_GRANTED)) === 'true';
};

const getQuickFix = (): Promise<DeviceCoords | null> =>
  new Promise(resolve => {
    let settled = false;
    const finish = (value: DeviceCoords | null): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), FIX_TIMEOUT_MS);

    Geolocation.getCurrentPosition(
      position =>
        finish({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }),
      () => finish(null),
      {
        enableHighAccuracy: false,
        timeout: FIX_TIMEOUT_MS,
        maximumAge: MAX_FIX_AGE_MS,
      },
    );
  });

/**
 * Best-effort current location for piggybacking onto device-token registration.
 * Returns `{ lat, lng }` only when permission is already granted AND a fresh fix
 * lands within the short timeout — otherwise `null`. NEVER prompts, blocks
 * indefinitely, or throws, so token registration is never delayed or failed by
 * location.
 */
export const getDeviceLocationIfPermitted =
  async (): Promise<DeviceCoords | null> => {
    try {
      if (!(await hasLocationPermissionNoPrompt())) return null;

      const coords = await getQuickFix();
      if (!coords || !isValidLat(coords.lat) || !isValidLng(coords.lng)) {
        return null;
      }
      return coords;
    } catch {
      return null;
    }
  };

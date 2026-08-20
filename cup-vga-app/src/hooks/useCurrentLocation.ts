import { useCallback, useEffect, useRef, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LatLng } from '../helpers/distance';
import { STORAGE_KEYS } from '../constants';

export type LocationStatus =
  | 'idle'
  | 'requesting'
  | 'granted'
  | 'denied'
  | 'error';

interface UseCurrentLocationResult {
  coords: LatLng | null;
  status: LocationStatus;
  error: string | null;
  refresh: () => Promise<void>;
}

const requestAndroidPermission = async (): Promise<boolean> => {
  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
  );
  return result === PermissionsAndroid.RESULTS.GRANTED;
};

export const useCurrentLocation = (auto = true): UseCurrentLocationResult => {
  const [coords, setCoords] = useState<LatLng | null>(null);
  const [status, setStatus] = useState<LocationStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const refresh = useCallback(async (): Promise<void> => {
    setStatus('requesting');
    setError(null);

    try {
      let granted = true;
      if (Platform.OS === 'android') {
        granted = await requestAndroidPermission();
      } else {
        const auth = await Geolocation.requestAuthorization('whenInUse');
        granted = auth === 'granted';
      }

      // Track the grant so background flows (push-token registration) can reuse
      // it on iOS without re-prompting. Fire-and-forget; reflects the latest
      // known permission state.
      AsyncStorage.setItem(
        STORAGE_KEYS.LOCATION_GRANTED,
        granted ? 'true' : 'false',
      ).catch(() => {});

      if (!granted) {
        if (mounted.current) setStatus('denied');
        return;
      }

      Geolocation.getCurrentPosition(
        position => {
          if (!mounted.current) return;

          setCoords({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setStatus('granted');
        },
        err => {
          if (!mounted.current) return;

          setError(err.message);
          setStatus('error');
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
      );
    } catch (err) {
      if (!mounted.current) return;

      setError(err instanceof Error ? err.message : 'Location error');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (auto) {
      refresh().catch(() => {});
    }
  }, [auto, refresh]);

  return { coords, status, error, refresh };
};

import { PermissionsAndroid, Platform } from 'react-native';
import messaging, {
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../../constants';
import { DevicePlatform } from './notifications.types';

export const DEFAULT_CHANNEL_ID = 'default';

export const devicePlatform = (): DevicePlatform =>
  Platform.OS === 'ios' ? 'ios' : 'android';

let channelEnsured = false;

/**
 * Creates the high-importance Android channel that foreground (Notifee) and
 * background (FCM, via the manifest meta-data) notifications display on.
 * No-op on iOS.
 */
export const ensureDefaultChannel = async (): Promise<void> => {
  if (Platform.OS !== 'android' || channelEnsured) return;
  await notifee.createChannel({
    id: DEFAULT_CHANNEL_ID,
    name: 'General',
    importance: AndroidImportance.HIGH,
  });
  channelEnsured = true;
};

const isAuthorized = (
  status: FirebaseMessagingTypes.AuthorizationStatus,
): boolean =>
  status === messaging.AuthorizationStatus.AUTHORIZED ||
  status === messaging.AuthorizationStatus.PROVISIONAL;

/**
 * Requests notification permission. Handles the Android 13+ runtime
 * POST_NOTIFICATIONS prompt and the iOS APNs prompt. Returns whether the user
 * granted permission.
 */
export const requestPushPermission = async (): Promise<boolean> => {
  console.log(
    `[push] requestPushPermission → platform=${Platform.OS} version=${Platform.Version}`,
  );
  if (Platform.OS === 'android' && Number(Platform.Version) >= 33) {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
    console.log(`[push] Android POST_NOTIFICATIONS result=${result}`);
    if (result !== PermissionsAndroid.RESULTS.GRANTED) {
      return false;
    }
  }

  const status = await messaging().requestPermission();
  const granted = isAuthorized(status);
  console.log(
    `[push] messaging().requestPermission status=${status} granted=${granted}`,
  );
  return granted;
};

export const hasPushPermission = async (): Promise<boolean> => {
  const status = await messaging().hasPermission();
  const granted = isAuthorized(status);
  console.log(`[push] hasPushPermission status=${status} granted=${granted}`);
  return granted;
};

const delay = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

/**
 * The APNs device token arrives asynchronously (via the AppDelegate callback)
 * shortly after registerDeviceForRemoteMessages(). getToken() returns null until
 * it lands, so we poll briefly before giving up.
 */
const waitForApnsToken = async (
  retries = 6,
  delayMs = 1000,
): Promise<string | null> => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const apns = await messaging().getAPNSToken();
    if (apns) return apns;
    console.log(`[push] APNs token not ready yet (attempt ${attempt}/${retries})`);
    await delay(delayMs);
  }
  return null;
};

/**
 * Reads the current FCM token. On iOS the APNs token must be registered first,
 * otherwise getToken() returns null / throws.
 */
export const getFcmToken = async (): Promise<string | null> => {
  try {
    if (Platform.OS === 'ios') {
      await messaging().registerDeviceForRemoteMessages();
      const apns = await waitForApnsToken();
      console.log(`[push] iOS APNs token=${apns ?? 'null'}`);
      if (!apns) {
        console.warn(
          '[push] No APNs token → FCM token cannot be generated. ' +
            'On the iOS Simulator this is expected (use a real device). ' +
            'On a real device, verify the Push Notifications capability, a ' +
            'provisioning profile with push enabled, and a valid network.',
        );
        return null;
      }
    }
    const token = await messaging().getToken();
    console.log(`[push] FCM token=${token ?? 'null'}`);
    return token || null;
  } catch (err) {
    console.warn('[push] Failed to get FCM token:', err);
    return null;
  }
};

// --- Local cache of the last token registered with the backend ----------------

export const getStoredFcmToken = (): Promise<string | null> =>
  AsyncStorage.getItem(STORAGE_KEYS.FCM_TOKEN);

export const setStoredFcmToken = (token: string): Promise<void> =>
  AsyncStorage.setItem(STORAGE_KEYS.FCM_TOKEN, token);

export const clearStoredFcmToken = (): Promise<void> =>
  AsyncStorage.removeItem(STORAGE_KEYS.FCM_TOKEN);

/**
 * Displays a notification while the app is in the foreground (the OS does not
 * show FCM `notification` payloads automatically in that state).
 */
export const displayForegroundNotification = async (
  message: FirebaseMessagingTypes.RemoteMessage,
): Promise<void> => {
  const title = message.notification?.title ?? message.data?.title;
  const body = message.notification?.body ?? message.data?.body;

  if (!title && !body) return;

  await ensureDefaultChannel();
  await notifee.displayNotification({
    title: typeof title === 'string' ? title : undefined,
    body: typeof body === 'string' ? body : undefined,
    data: message.data as Record<string, string> | undefined,
    android: {
      channelId: DEFAULT_CHANNEL_ID,
      pressAction: { id: 'default' },
    },
    ios: {
      foregroundPresentationOptions: { banner: true, sound: true, list: true },
    },
  });
};

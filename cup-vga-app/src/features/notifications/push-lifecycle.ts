import { notificationsApi } from './notifications.api';
import { getDeviceLocationIfPermitted } from './push-location';
import {
  clearStoredFcmToken,
  devicePlatform,
  ensureDefaultChannel,
  getFcmToken,
  getStoredFcmToken,
  hasPushPermission,
  requestPushPermission,
  setStoredFcmToken,
} from './push';

/**
 * Ensures this device's FCM token is registered with the backend. Skips the
 * network call when the token hasn't changed since the last registration —
 * unless `forceResync` is set (used on app foreground to refresh the location
 * piggybacked on the registration).
 *
 * @param promptIfNeeded request OS permission if not yet granted (use on login).
 * @param forceResync re-send even if the token is unchanged (refreshes location).
 */
export const syncDeviceToken = async (
  promptIfNeeded = false,
  forceResync = false,
): Promise<void> => {
  console.log(
    `[push] syncDeviceToken start (promptIfNeeded=${promptIfNeeded} forceResync=${forceResync})`,
  );
  const granted =
    (await hasPushPermission()) ||
    (promptIfNeeded ? await requestPushPermission() : false);
  if (!granted) {
    console.log('[push] syncDeviceToken aborted — permission not granted');
    return;
  }

  await ensureDefaultChannel();

  const token = await getFcmToken();
  if (!token) {
    console.log('[push] syncDeviceToken aborted — no FCM token');
    return;
  }

  const stored = await getStoredFcmToken();
  if (!forceResync && stored === token) {
    console.log('[push] syncDeviceToken skip — token unchanged since last sync');
    return;
  }

  const platform = devicePlatform();
  // Best-effort location; never blocks/fails registration (returns null fast).
  const location = await getDeviceLocationIfPermitted();
  console.log(
    `[push] registering device token with backend (platform=${platform} location=${location ? 'yes' : 'no'})`,
  );
  await notificationsApi.registerDeviceToken({
    token,
    platform,
    ...(location ?? {}),
  });
  await setStoredFcmToken(token);
  console.log('[push] device token registered with backend ✓');
};

/** Re-registers a token received from messaging().onTokenRefresh(). */
export const registerRefreshedToken = async (token: string): Promise<void> => {
  console.log(`[push] onTokenRefresh → re-registering token=${token}`);
  const location = await getDeviceLocationIfPermitted();
  await notificationsApi.registerDeviceToken({
    token,
    platform: devicePlatform(),
    ...(location ?? {}),
  });
  await setStoredFcmToken(token);
  console.log('[push] refreshed token registered ✓');
};

/**
 * Removes this device's token from the backend. Must be called BEFORE the auth
 * token is cleared on logout (the request is Bearer-authenticated).
 */
export const unregisterDeviceToken = async (): Promise<void> => {
  try {
    const token = (await getStoredFcmToken()) ?? (await getFcmToken());
    if (token) {
      await notificationsApi.removeDeviceToken({ token });
    }
  } catch (err) {
    console.warn('[push] Failed to remove device token:', err);
  } finally {
    await clearStoredFcmToken();
  }
};

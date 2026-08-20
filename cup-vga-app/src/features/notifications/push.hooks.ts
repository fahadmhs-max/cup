import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import notifee, { EventType } from '@notifee/react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useAppSelector } from '../../store/hooks';
import { notificationKeys, restaurantKeys } from '../../api/queryKeys';
import { displayForegroundNotification } from './push';
import { registerRefreshedToken, syncDeviceToken } from './push-lifecycle';
import { routeFromPushData } from './push-routing';
import { PushDataPayload } from './notifications.types';

const asPushData = (
  data: Record<string, unknown> | undefined,
): PushDataPayload | undefined => data as PushDataPayload | undefined;

// Throttle foreground re-registration so we refresh the piggybacked location
// occasionally (not on every brief app switch).
const FOREGROUND_RESYNC_MS = 10 * 60 * 1000;

/**
 * App-wide push notifications controller. Mount once inside the Redux + Query +
 * Navigation providers. Handles: permission + token registration on login,
 * token refresh, foreground display, and tap deep-linking across foreground /
 * background / quit states.
 */
export const usePushNotifications = (): void => {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  const queryClient = useQueryClient();

  // Refresh caches a push touches: always the in-app feed/badge, plus the
  // owner's restaurant when an approval/rejection arrives so the home/profile
  // status and Manage/Store buttons flip instantly without a re-login.
  const refreshFromPush = useCallback(
    (data?: PushDataPayload) => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      if (data?.type === 'RESTAURANT') {
        queryClient.invalidateQueries({ queryKey: restaurantKeys.all });
      }
    },
    [queryClient],
  );

  // Register the device token once authenticated (prompts for permission).
  useEffect(() => {
    console.log(`[push] controller mounted — isAuthenticated=${isAuthenticated}`);
    if (!isAuthenticated) return;
    let cancelled = false;
    (async () => {
      try {
        if (!cancelled) await syncDeviceToken(true);
      } catch (err) {
        console.warn('[push] token registration failed:', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  // Keep the backend in sync when FCM rotates the token.
  useEffect(() => {
    if (!isAuthenticated) return;
    return messaging().onTokenRefresh(async token => {
      try {
        await registerRefreshedToken(token);
      } catch (err) {
        console.warn('[push] token refresh registration failed:', err);
      }
    });
  }, [isAuthenticated]);

  // Re-register on app foreground (throttled) so the location piggybacked on the
  // device-token call stays reasonably fresh for "new restaurant near you" pushes.
  useEffect(() => {
    if (!isAuthenticated) return;
    let lastResync = 0;
    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active') return;
      const now = Date.now();
      if (now - lastResync < FOREGROUND_RESYNC_MS) return;
      lastResync = now;
      syncDeviceToken(false, true).catch(err =>
        console.warn('[push] foreground token re-sync failed:', err),
      );
    });
    return () => subscription.remove();
  }, [isAuthenticated]);

  // Foreground messages: the OS won't display these, so render via Notifee and
  // refresh the in-app feed / badge.
  useEffect(() => {
    return messaging().onMessage(async message => {
      console.log(
        '[push] foreground message received:',
        JSON.stringify({
          notification: message.notification,
          data: message.data,
        }),
      );
      await displayForegroundNotification(message);
      refreshFromPush(asPushData(message.data));
    });
  }, [refreshFromPush]);

  // Tap on a foreground (Notifee) notification.
  useEffect(() => {
    return notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.PRESS) {
        const data = asPushData(detail.notification?.data);
        routeFromPushData(data);
        refreshFromPush(data);
      }
    });
  }, [refreshFromPush]);

  // Tap that brought the app from background to foreground.
  useEffect(() => {
    return messaging().onNotificationOpenedApp(message => {
      const data = asPushData(message.data);
      routeFromPushData(data);
      refreshFromPush(data);
    });
  }, [refreshFromPush]);

  // Tap that cold-started the app from a quit state.
  useEffect(() => {
    messaging()
      .getInitialNotification()
      .then(message => {
        if (message) {
          const data = asPushData(message.data);
          routeFromPushData(data);
          refreshFromPush(data);
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};

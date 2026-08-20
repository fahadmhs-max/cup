import { navigationRef } from '../../helpers/navigate';
import { store } from '../../store/configure-store';
import { PushDataPayload } from './notifications.types';

const READY_RETRY_MS = 400;
const MAX_RETRIES = 25; // ~10s — covers cold-start until the nav tree mounts

const whenNavReady = (action: () => void, attempt = 0): void => {
  if (navigationRef.isReady()) {
    action();
    return;
  }
  if (attempt >= MAX_RETRIES) return;
  setTimeout(() => whenNavReady(action, attempt + 1), READY_RETRY_MS);
};

const go = (name: string, params?: Record<string, unknown>): void => {
  (navigationRef.navigate as (n: string, p?: object) => void)(name, params);
};

/**
 * Deep-links from a tapped push's `data` payload. Guards against routing before
 * the navigation tree is ready (cold start) and before the user is
 * authenticated (protected screens).
 */
export const routeFromPushData = (data?: PushDataPayload): void => {
  if (!data) return;
  if (!store.getState().auth.isAuthenticated) return;

  whenNavReady(() => {
    switch (data.type) {
      case 'OFFER':
        if (data.restaurantId) {
          go('RestaurantDetails', {
            id: data.restaurantId,
            offerId: data.offerId,
          });
        } else {
          go('Notifications');
        }
        break;

      case 'RESTAURANT':
        if (data.approvalStatus) {
          // Owner approval/rejection update → owner home/status.
          go('RestaurantHome');
        } else if (data.restaurantId) {
          // "New restaurant near you" → that restaurant's detail screen.
          go('RestaurantDetails', { id: data.restaurantId });
        } else {
          go('Notifications');
        }
        break;

      case 'SYSTEM':
      default:
        go('Notifications');
        break;
    }
  });
};

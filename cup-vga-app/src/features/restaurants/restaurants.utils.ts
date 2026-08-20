import { RestaurantStatus } from './restaurants.types';

/**
 * Whether a restaurant is "active" (the owner's open/closed toggle is on).
 *
 * The backend sends both `isActive: boolean` and `status: 'active' | 'inactive'`
 * (with `isActive === (status === 'active')`). We prefer the explicit boolean and
 * fall back to `status` so the open/closed display stays consistent on every
 * screen (details, list, favorites, the offer's embedded restaurant) regardless
 * of which fields a given payload carries.
 */
export const isRestaurantActive = (
  restaurant?: { status?: RestaurantStatus; isActive?: boolean | null } | null,
): boolean => restaurant?.isActive ?? restaurant?.status === 'active';

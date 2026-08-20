export const RESTAURANT_EVENTS = {
  DELETED: 'restaurant.deleted',
} as const;

export interface RestaurantDeletedEvent {
  restaurantId: string;
}

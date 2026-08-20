export interface RestaurantListParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  lat?: number;
  lng?: number;
}

export interface CategoryListParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface OfferListParams extends PaginationParams {
  status?: string;
}

export interface DiscoverOffersParams extends PaginationParams {
  search?: string;
  categoryId?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  // 'active'   -> offers live right now (default when omitted)
  // 'upcoming' -> offers that start later today
  // Both feeds already exclude offers that have ended for the day.
  feed?: 'active' | 'upcoming';
}

export const userKeys = {
  all: ['users'] as const,
  me: () => [...userKeys.all, 'me'] as const,
  settings: () => [...userKeys.all, 'settings'] as const,
};

export const restaurantKeys = {
  all: ['restaurants'] as const,
  lists: () => [...restaurantKeys.all, 'list'] as const,
  list: (params: RestaurantListParams) =>
    [...restaurantKeys.lists(), params] as const,
  details: () => [...restaurantKeys.all, 'detail'] as const,
  detail: (id: string) => [...restaurantKeys.details(), id] as const,
  mine: () => [...restaurantKeys.all, 'mine'] as const,
};

export const categoryKeys = {
  all: ['categories'] as const,
  lists: () => [...categoryKeys.all, 'list'] as const,
  list: (params: CategoryListParams) =>
    [...categoryKeys.lists(), params] as const,
  detail: (id: string) => [...categoryKeys.all, 'detail', id] as const,
};

export const favoriteKeys = {
  all: ['favorites'] as const,
  lists: () => [...favoriteKeys.all, 'list'] as const,
  list: (params: PaginationParams) =>
    [...favoriteKeys.lists(), params] as const,
};

export const offerKeys = {
  all: ['offers'] as const,
  lists: () => [...offerKeys.all, 'list'] as const,
  list: (params: OfferListParams) => [...offerKeys.lists(), params] as const,
  detail: (id: string) => [...offerKeys.all, 'detail', id] as const,
  discovers: () => [...offerKeys.all, 'discover'] as const,
  discover: (params: DiscoverOffersParams) =>
    [...offerKeys.discovers(), params] as const,
  mapDiscovers: () => [...offerKeys.all, 'map-discover'] as const,
  mapDiscover: (params: Omit<DiscoverOffersParams, 'page'>) =>
    [...offerKeys.mapDiscovers(), params] as const,
};

export const bannerKeys = {
  all: ['banners'] as const,
  list: () => [...bannerKeys.all, 'list'] as const,
};

export const geoKeys = {
  all: ['geo'] as const,
  autocomplete: (query: string) =>
    [...geoKeys.all, 'autocomplete', query] as const,
};

export const contactUsKeys = {
  all: ['contact-us'] as const,
  info: () => [...contactUsKeys.all, 'info'] as const,
};

export const notificationKeys = {
  all: ['notifications'] as const,
  lists: () => [...notificationKeys.all, 'list'] as const,
  list: (params: PaginationParams) =>
    [...notificationKeys.lists(), params] as const,
  infinite: (params: PaginationParams) =>
    [...notificationKeys.all, 'infinite', params] as const,
  unreadCount: () => [...notificationKeys.all, 'unread-count'] as const,
};

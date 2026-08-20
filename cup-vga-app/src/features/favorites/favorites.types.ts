import { Restaurant } from '../restaurants/restaurants.types';

export interface FavoriteRestaurant extends Restaurant {
  favoritedAt: string;
}

export interface Favorite {
  id: string;
  restaurantId: string;
  createdAt: string;
}

export interface AddFavoriteDto {
  restaurantId: string;
}

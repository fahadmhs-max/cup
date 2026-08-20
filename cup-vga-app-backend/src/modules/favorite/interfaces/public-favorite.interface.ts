import { PublicRestaurant } from '../../restaurant/interfaces';

export interface PublicFavorite {
  id: string;
  restaurantId: string;
  createdAt: Date;
}

export interface PublicFavoriteRestaurant extends PublicRestaurant {
  favoritedAt: Date;
}

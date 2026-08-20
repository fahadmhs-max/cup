import { apiClient } from '../../api/client';
import { ENDPOINTS } from '../../api/endpoints';
import { Paginated } from '../../api/types';
import { BackendPaginated, mapPaginated } from '../../api/pagination';
import { PaginationParams } from '../../api/queryKeys';
import { AddFavoriteDto, Favorite, FavoriteRestaurant } from './favorites.types';

export const favoritesApi = {
  list: async (
    params: PaginationParams,
  ): Promise<Paginated<FavoriteRestaurant>> => {
    const { data } = await apiClient.get<BackendPaginated<FavoriteRestaurant>>(
      ENDPOINTS.favorites.root,
      { params },
    );
    return mapPaginated(data);
  },

  add: async (body: AddFavoriteDto): Promise<Favorite> => {
    const { data } = await apiClient.post<Favorite>(
      ENDPOINTS.favorites.root,
      body,
    );
    return data;
  },

  remove: async (restaurantId: string): Promise<void> => {
    await apiClient.delete(ENDPOINTS.favorites.byRestaurantId(restaurantId));
  },
};

import { apiClient } from '../../api/client';
import { ENDPOINTS } from '../../api/endpoints';
import { Paginated } from '../../api/types';
import { BackendPaginated, mapPaginated } from '../../api/pagination';
import { RestaurantListParams } from '../../api/queryKeys';
import {
  CreateRestaurantDto,
  Restaurant,
  RestaurantDetail,
  UpdateRestaurantDto,
} from './restaurants.types';

export const restaurantsApi = {
  list: async (
    params: RestaurantListParams,
  ): Promise<Paginated<Restaurant>> => {
    const { data } = await apiClient.get<BackendPaginated<Restaurant>>(
      ENDPOINTS.restaurants.list,
      { params },
    );
    return mapPaginated(data);
  },

  getById: async (id: string): Promise<RestaurantDetail> => {
    const { data } = await apiClient.get<RestaurantDetail>(
      ENDPOINTS.restaurants.byId(id),
    );
    return data;
  },

  getMine: async (): Promise<Restaurant> => {
    const { data } = await apiClient.get<Restaurant>(
      ENDPOINTS.restaurants.root,
    );
    return data;
  },

  create: async (body: CreateRestaurantDto): Promise<Restaurant> => {
    const { data } = await apiClient.post<Restaurant>(
      ENDPOINTS.restaurants.root,
      body,
    );
    return data;
  },

  update: async (body: UpdateRestaurantDto): Promise<Restaurant> => {
    const { data } = await apiClient.patch<Restaurant>(
      ENDPOINTS.restaurants.root,
      body,
    );
    return data;
  },

  // Pass an explicit `{ isActive }` to set the state deterministically; omit the
  // body to keep the legacy flip behaviour.
  toggleStatus: async (body?: { isActive: boolean }): Promise<Restaurant> => {
    const { data } = await apiClient.patch<Restaurant>(
      ENDPOINTS.restaurants.status,
      body,
    );
    return data;
  },

  remove: async (): Promise<void> => {
    await apiClient.delete(ENDPOINTS.restaurants.root);
  },
};

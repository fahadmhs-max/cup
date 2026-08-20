import { apiClient } from '../../api/client';
import { ENDPOINTS } from '../../api/endpoints';
import { Paginated } from '../../api/types';
import { BackendPaginated, mapPaginated } from '../../api/pagination';
import { CategoryListParams } from '../../api/queryKeys';
import { Category } from './categories.types';

export const categoriesApi = {
  list: async (params: CategoryListParams): Promise<Paginated<Category>> => {
    const { data } = await apiClient.get<BackendPaginated<Category>>(
      ENDPOINTS.categories.root,
      { params },
    );
    return mapPaginated(data);
  },

  getById: async (id: string): Promise<Category> => {
    const { data } = await apiClient.get<Category>(
      ENDPOINTS.categories.byId(id),
    );
    return data;
  },
};

import { useQuery } from '@tanstack/react-query';
import { CategoryListParams, categoryKeys } from '../../api/queryKeys';
import { categoriesApi } from './categories.api';

export const useCategories = (params: CategoryListParams = {}) =>
  useQuery({
    queryKey: categoryKeys.list(params),
    queryFn: () => categoriesApi.list(params),
  });

export const useCategory = (id: string | undefined) =>
  useQuery({
    queryKey: categoryKeys.detail(id ?? ''),
    queryFn: () => categoriesApi.getById(id as string),
    enabled: !!id,
  });

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppSelector } from '../../store/hooks';
import {
  PaginationParams,
  favoriteKeys,
  restaurantKeys,
} from '../../api/queryKeys';
import { favoritesApi } from './favorites.api';

type QC = ReturnType<typeof useQueryClient>;

export const useFavorites = (params: PaginationParams = {}) => {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);

  return useQuery({
    queryKey: favoriteKeys.list(params),
    queryFn: () => favoritesApi.list(params),
    enabled: isAuthenticated,
  });
};

type RestaurantLike = { id: string; isFavorited?: boolean };
type Page = { data: RestaurantLike[] };
type ListCache = Page | { pages: Page[]; pageParams: unknown[] };

const updateListCaches = (
  queryClient: QC,
  queryKey: readonly unknown[],
  transform: (data: RestaurantLike[]) => RestaurantLike[],
) => {
  queryClient
    .getQueriesData<ListCache>({ queryKey })
    .forEach(([key, cache]) => {
      if (!cache) return;

      if ('pages' in cache) {
        const next: ListCache = {
          ...cache,
          pages: cache.pages.map(page => ({
            ...page,
            data: transform(page?.data ?? []),
          })),
        };
        queryClient.setQueryData(key, next);
        return;
      }

      const next: ListCache = { ...cache, data: transform(cache.data ?? []) };
      queryClient.setQueryData(key, next);
    });
};

const setFavoritedInCaches = (
  queryClient: QC,
  restaurantId: string,
  value: boolean,
) => {
  updateListCaches(queryClient, restaurantKeys.lists(), data =>
    data.map(r => (r.id === restaurantId ? { ...r, isFavorited: value } : r)),
  );

  const detailKey = restaurantKeys.detail(restaurantId);
  const detail = queryClient.getQueryData<{ id: string }>(detailKey);

  if (detail) {
    queryClient.setQueryData(detailKey, { ...detail, isFavorited: value });
  }
};

const removeFromFavoriteLists = (queryClient: QC, restaurantId: string) => {
  updateListCaches(queryClient, favoriteKeys.lists(), data =>
    data.filter(f => f.id !== restaurantId),
  );
};

export const useAddFavorite = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (restaurantId: string) => favoritesApi.add({ restaurantId }),
    onMutate: (restaurantId: string) => {
      setFavoritedInCaches(queryClient, restaurantId, true);
    },
    onError: (_err, restaurantId) => {
      setFavoritedInCaches(queryClient, restaurantId, false);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: favoriteKeys.all });
    },
  });
};

export const useRemoveFavorite = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (restaurantId: string) => favoritesApi.remove(restaurantId),
    onMutate: async (restaurantId: string) => {
      await queryClient.cancelQueries({ queryKey: favoriteKeys.all });
      const previousFavorites = queryClient.getQueriesData({
        queryKey: favoriteKeys.lists(),
      });
      removeFromFavoriteLists(queryClient, restaurantId);
      setFavoritedInCaches(queryClient, restaurantId, false);
      return { previousFavorites };
    },
    onError: (_err, restaurantId, context) => {
      context?.previousFavorites?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
      setFavoritedInCaches(queryClient, restaurantId, true);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: favoriteKeys.all });
    },
  });
};

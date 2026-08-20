import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { resetApplication } from '../../store/slices/store-slice';
import {
  RestaurantListParams,
  offerKeys,
  restaurantKeys,
} from '../../api/queryKeys';
import { restaurantsApi } from './restaurants.api';
import { CreateRestaurantDto, UpdateRestaurantDto } from './restaurants.types';

const DEFAULT_LIMIT = 10;

// While the owner's application is still awaiting review, poll so an admin
// approve/reject lands without a re-login. Polling stops the moment a terminal
// decision (approved/rejected) is in the cache.
const PENDING_POLL_MS = 15_000;

export const useRestaurants = (params: RestaurantListParams = {}) =>
  useQuery({
    queryKey: restaurantKeys.list(params),
    queryFn: () => restaurantsApi.list(params),
  });

export const useInfiniteRestaurants = (
  params: Omit<RestaurantListParams, 'page'> = {},
) => {
  const limit = params.limit ?? DEFAULT_LIMIT;

  return useInfiniteQuery({
    queryKey: restaurantKeys.list(params),
    queryFn: ({ pageParam }) =>
      restaurantsApi.list({ ...params, page: pageParam, limit }),
    initialPageParam: 1,
    getNextPageParam: lastPage => {
      const { page, pages } = lastPage.pagination;
      return page < pages ? page + 1 : undefined;
    },
    placeholderData: keepPreviousData,
  });
};

export const useRestaurant = (
  id: string | undefined,
  // Poll so an offer's time-of-day `displayStatus` moves it between the
  // Upcoming/Active sections without the user reopening the screen. Pass
  // `false` (or omit) to disable; the detail screen gates this on focus.
  refetchInterval: number | false = false,
) =>
  useQuery({
    queryKey: restaurantKeys.detail(id ?? ''),
    queryFn: () => restaurantsApi.getById(id as string),
    enabled: !!id,
    refetchInterval,
    refetchIntervalInBackground: false,
  });

export const useMyRestaurant = () => {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);

  return useQuery({
    queryKey: restaurantKeys.mine(),
    queryFn: restaurantsApi.getMine,
    enabled: isAuthenticated,
    // Keep the approval status fresh in near-real-time: poll while pending, and
    // refetch whenever the app returns to the foreground / reconnects. A
    // RESTAURANT push also invalidates this query for an instant update.
    refetchInterval: query =>
      query.state.data?.approvalStatus === 'pending' ? PENDING_POLL_MS : false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};

export const useCreateRestaurant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateRestaurantDto) => restaurantsApi.create(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restaurantKeys.mine() });
      queryClient.invalidateQueries({ queryKey: restaurantKeys.lists() });
    },
  });
};

export const useUpdateRestaurant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateRestaurantDto) => restaurantsApi.update(body),
    onSuccess: restaurant => {
      queryClient.setQueryData(restaurantKeys.mine(), restaurant);
      queryClient.invalidateQueries({ queryKey: restaurantKeys.lists() });
    },
  });
};

export const useToggleRestaurantStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body?: { isActive: boolean }) =>
      restaurantsApi.toggleStatus(body),
    onSuccess: restaurant => {
      queryClient.setQueryData(restaurantKeys.mine(), restaurant);
      queryClient.setQueryData(
        restaurantKeys.detail(restaurant.id),
        restaurant,
      );
      queryClient.invalidateQueries({ queryKey: restaurantKeys.lists() });
      queryClient.invalidateQueries({ queryKey: restaurantKeys.details() });
      queryClient.invalidateQueries({ queryKey: offerKeys.discovers() });
    },
  });
};

export const useDeleteRestaurant = () => {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: restaurantsApi.remove,
    onSuccess: () => {
      dispatch(resetApplication());
      queryClient.removeQueries({ queryKey: restaurantKeys.mine() });
      queryClient.removeQueries({ queryKey: offerKeys.lists() });
      queryClient.invalidateQueries({ queryKey: restaurantKeys.lists() });
      queryClient.invalidateQueries({ queryKey: offerKeys.discovers() });
      queryClient.invalidateQueries({ queryKey: offerKeys.mapDiscovers() });
    },
  });
};

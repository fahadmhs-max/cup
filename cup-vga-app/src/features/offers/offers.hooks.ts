import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  DiscoverOffersParams,
  OfferListParams,
  offerKeys,
} from '../../api/queryKeys';
import { offersApi } from './offers.api';
import { CreateOfferDto, UpdateOfferDto } from './offers.types';

export const useOffers = (params: OfferListParams = {}) =>
  useQuery({
    queryKey: offerKeys.list(params),
    queryFn: () => offersApi.list(params),
  });

export const useDiscoverOffers = (
  params: DiscoverOffersParams = {},
  enabled = true,
  refetchInterval: number = 5 * 60 * 1000,
) =>
  useQuery({
    queryKey: offerKeys.discover(params),
    queryFn: () => offersApi.discover(params),
    enabled,
    refetchInterval,
    refetchIntervalInBackground: false,
  });

// For map view: auto-fetches all pages so no offer is hidden due to pagination
export const useDiscoverAllOffers = (
  params: Omit<DiscoverOffersParams, 'page'> = {},
  enabled = true,
  refetchInterval: number = 5 * 60 * 1000,
) =>
  useInfiniteQuery({
    queryKey: offerKeys.mapDiscover(params),
    queryFn: ({ pageParam }) =>
      offersApi.discover({ ...params, page: pageParam as number, limit: 100 }),
    initialPageParam: 1,
    getNextPageParam: lastPage => {
      const { page, pages } = lastPage.pagination;
      return page < pages ? page + 1 : undefined;
    },
    enabled,
    refetchInterval,
    refetchIntervalInBackground: false,
  });

export const useOffer = (id: string | undefined) =>
  useQuery({
    queryKey: offerKeys.detail(id ?? ''),
    queryFn: () => offersApi.getById(id as string),
    enabled: !!id,
  });

// Creating/editing/removing an offer changes what the customer feeds and the
// home map show, so refresh the owner list AND both discover feeds + the map's
// infinite query. Invalidating only `lists()` (as before) left a stale map/feed
// until the next focus/foreground/poll, so a just-created offer appeared to be
// "missing".
const invalidateOfferViews = (
  queryClient: ReturnType<typeof useQueryClient>,
) => {
  queryClient.invalidateQueries({ queryKey: offerKeys.lists() });
  queryClient.invalidateQueries({ queryKey: offerKeys.discovers() });
  queryClient.invalidateQueries({ queryKey: offerKeys.mapDiscovers() });
};

export const useCreateOffer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateOfferDto) => offersApi.create(body),
    onSuccess: () => {
      invalidateOfferViews(queryClient);
    },
  });
};

export const useUpdateOffer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOfferDto }) =>
      offersApi.update(id, data),
    onSuccess: offer => {
      queryClient.setQueryData(offerKeys.detail(offer.id), offer);
      invalidateOfferViews(queryClient);
    },
  });
};

export const useToggleOfferStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => offersApi.toggleStatus(id),
    onSuccess: offer => {
      queryClient.setQueryData(offerKeys.detail(offer.id), offer);
      invalidateOfferViews(queryClient);
    },
  });
};

export const useDeleteOffer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => offersApi.remove(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: offerKeys.detail(id) });
      invalidateOfferViews(queryClient);
    },
  });
};

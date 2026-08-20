import { useMutation, useQuery } from '@tanstack/react-query';
import { bannerKeys } from '../../api/queryKeys';
import { bannersApi } from './banners.api';

export const useBanners = () =>
  useQuery({
    queryKey: bannerKeys.list(),
    queryFn: bannersApi.list,
    staleTime: 5 * 60 * 1000,
  });

export const useTrackBannerClick = () =>
  useMutation({
    mutationFn: (id: string) => bannersApi.trackClick(id),
    onError: () => {},
  });

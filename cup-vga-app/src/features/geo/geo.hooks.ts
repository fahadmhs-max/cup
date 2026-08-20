import { useMutation, useQuery } from '@tanstack/react-query';
import { geoKeys } from '../../api/queryKeys';
import { LatLng } from '../../helpers/distance';
import { geoApi } from './geo.api';

const MIN_QUERY_LENGTH = 3;

export const useAutocomplete = (
  query: string,
  sessionToken: string,
  coords?: LatLng | null,
) => {
  const trimmed = query.trim();
  return useQuery({
    queryKey: geoKeys.autocomplete(trimmed),
    queryFn: () =>
      geoApi.autocomplete({
        q: trimmed,
        sessionToken,
        lat: coords?.latitude,
        lng: coords?.longitude,
      }),
    enabled: trimmed.length >= MIN_QUERY_LENGTH,
    staleTime: 60_000,
  });
};

export const usePlaceDetails = () =>
  useMutation({
    mutationFn: ({
      placeId,
      sessionToken,
    }: {
      placeId: string;
      sessionToken: string;
    }) => geoApi.placeDetails(placeId, sessionToken),
  });

export const useReverseGeocode = () =>
  useMutation({ mutationFn: (coords: LatLng) => geoApi.reverse(coords) });

export const useResolveMapsUrl = () =>
  useMutation({ mutationFn: (url: string) => geoApi.resolveUrl(url) });

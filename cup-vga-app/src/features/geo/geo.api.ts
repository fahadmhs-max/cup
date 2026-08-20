import { apiClient } from '../../api/client';
import { ENDPOINTS } from '../../api/endpoints';
import { LatLng } from '../../helpers/distance';
import {
  PlaceDetails,
  PlacePrediction,
  ResolvedUrl,
  ReverseGeocodeResult,
} from './geo.types';

interface AutocompleteParams {
  q: string;
  sessionToken: string;
  lat?: number;
  lng?: number;
}

export const geoApi = {
  autocomplete: async (
    params: AutocompleteParams,
  ): Promise<PlacePrediction[]> => {
    const { data } = await apiClient.get<{ predictions: PlacePrediction[] }>(
      ENDPOINTS.geo.autocomplete,
      { params },
    );
    return data.predictions ?? [];
  },

  placeDetails: async (
    placeId: string,
    sessionToken: string,
  ): Promise<PlaceDetails> => {
    const { data } = await apiClient.get<PlaceDetails>(
      ENDPOINTS.geo.place(placeId),
      { params: { sessionToken } },
    );
    return data;
  },

  reverse: async (coords: LatLng): Promise<ReverseGeocodeResult> => {
    const { data } = await apiClient.get<ReverseGeocodeResult>(
      ENDPOINTS.geo.reverse,
      { params: { lat: coords.latitude, lng: coords.longitude } },
    );
    return data;
  },

  resolveUrl: async (url: string): Promise<ResolvedUrl> => {
    const { data } = await apiClient.get<ResolvedUrl>(
      ENDPOINTS.geo.resolveUrl,
      {
        params: { url },
      },
    );
    return data;
  },
};

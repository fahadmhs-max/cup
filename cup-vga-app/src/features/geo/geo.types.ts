import { LatLng } from '../../helpers/distance';

export interface PlacePrediction {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
}

export interface PlaceDetails extends LatLng {
  placeId: string;
  formattedAddress: string;
  name?: string;
}

export interface ReverseGeocodeResult {
  formattedAddress: string;
  mapsUrl?: string;
}

export interface ResolvedUrl extends LatLng {
  formattedAddress?: string;
  mapsUrl?: string;
}

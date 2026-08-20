export interface LatLng {
  latitude: number;
  longitude: number;
}

const EARTH_RADIUS_KM = 6371;
const toRad = (deg: number): number => (deg * Math.PI) / 180;

export const distanceKm = (a: LatLng, b: LatLng): number => {
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
};

export const distanceKmOrNull = (
  from: LatLng | null | undefined,
  to: { latitude: number | null; longitude: number | null } | null | undefined,
): number | null => {
  if (!from || !to || to.latitude == null || to.longitude == null) {
    return null;
  }

  return distanceKm(from, { latitude: to.latitude, longitude: to.longitude });
};

export const formatDistance = (km: number | null): string => {
  if (km == null) return '';
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 10) return `${km.toFixed(1)} km`;

  return `${Math.round(km)} km`;
};

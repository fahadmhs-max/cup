import { LatLng } from './distance';

export const buildMapsUrl = (latitude: number, longitude: number): string =>
  `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

const COORD = '(-?\\d+(?:\\.\\d+)?)';

const PATTERNS = [
  new RegExp(`@${COORD},${COORD}`),
  new RegExp(`[?&](?:q|query|ll|daddr|destination)=${COORD},${COORD}`),
  new RegExp(`!3d${COORD}!4d${COORD}`),
  new RegExp(`^\\s*${COORD}\\s*,\\s*${COORD}\\s*$`),
];

const safeDecode = (s: string): string => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

const inRange = (lat: number, lng: number): boolean =>
  Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

export const parseMapsUrl = (input: string): LatLng | null => {
  const raw = input?.trim();
  if (!raw) return null;

  const candidates = [raw, safeDecode(raw)];

  for (const candidate of candidates) {
    for (const re of PATTERNS) {
      const m = candidate.match(re);

      if (!m) continue;

      const latitude = Number(m[1]);
      const longitude = Number(m[2]);

      if (
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        inRange(latitude, longitude)
      ) {
        return { latitude, longitude };
      }
    }
  }

  return null;
};

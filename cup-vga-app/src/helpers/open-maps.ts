import { Linking, Platform } from 'react-native';
import { toast } from './toast';
import { buildMapsUrl } from './maps-url';

interface OpenMapsOptions {
  latitude: number;
  longitude: number;
  label?: string;
  directions?: boolean;
}

export const openMaps = async ({
  latitude,
  longitude,
  label = 'Destination',
  directions = false,
}: OpenMapsOptions): Promise<void> => {
  const encodedLabel = encodeURIComponent(label);
  const latLng = `${latitude},${longitude}`;

  const appUrl = Platform.select({
    ios: directions
      ? `comgooglemaps://?daddr=${latLng}&directionsmode=driving`
      : `comgooglemaps://?q=${encodedLabel}@${latLng}`,
    android: directions
      ? `google.navigation:q=${latLng}`
      : `geo:${latLng}?q=${latLng}(${encodedLabel})`,
  });

  const webUrl = directions
    ? `https://www.google.com/maps/dir/?api=1&destination=${latLng}`
    : buildMapsUrl(latitude, longitude);

  try {
    if (appUrl) {
      const canOpen = await Linking.canOpenURL(appUrl);

      if (canOpen) {
        await Linking.openURL(appUrl);
        return;
      }
    }

    await Linking.openURL(webUrl);
  } catch (err) {
    console.error('openMaps error:', err);
    toast.error(
      'Please install Google Maps or try again later.',
      'Unable to open maps',
    );
  }
};

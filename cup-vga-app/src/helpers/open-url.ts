import { Linking } from 'react-native';

/**
 * Open an external URL (e.g. Terms / Privacy pages) in the system browser.
 * Fails silently — there is nothing actionable if the device can't open it.
 */
export const openUrl = async (url: string): Promise<void> => {
  try {
    await Linking.openURL(url);
  } catch {
    // no-op
  }
};

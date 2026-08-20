import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants';

export const onboardingStorage = {
  async hasSeenGetStarted(): Promise<boolean> {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.HAS_SEEN_GET_STARTED);
    return value === 'true';
  },

  async markGetStartedSeen(): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.HAS_SEEN_GET_STARTED, 'true');
  },

  async hasSeenLanguage(): Promise<boolean> {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.HAS_SEEN_LANGUAGE);
    return value === 'true';
  },

  async markLanguageSeen(): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.HAS_SEEN_LANGUAGE, 'true');
  },

  async hasSeenWelcome(): Promise<boolean> {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.HAS_SEEN_WELCOME);
    return value === 'true';
  },

  async markWelcomeSeen(): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.HAS_SEEN_WELCOME, 'true');
  },

  async resetAll(): Promise<void> {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.HAS_SEEN_GET_STARTED,
      STORAGE_KEYS.HAS_SEEN_LANGUAGE,
      STORAGE_KEYS.HAS_SEEN_WELCOME,
    ]);
  },
};

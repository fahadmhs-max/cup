import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as RNLocalize from 'react-native-localize';
import { I18nManager } from 'react-native';
import RNRestart from 'react-native-restart';
import { LanguageLocale } from './types';

import en from './locales/en.json';
import ar from './locales/ar.json';

const LANGUAGE_KEY = 'app_language';

const resources = {
  en: { translation: en },
  ar: { translation: ar },
};

const getDeviceLanguage = (): LanguageLocale => {
  const locales = RNLocalize.getLocales();
  if (locales.length > 0) {
    return locales[0].languageCode === 'ar' ? 'ar' : 'en';
  }
  return 'en';
};

export const setRTL = (locale: LanguageLocale): void => {
  const isRTL = locale === 'ar';
  I18nManager.allowRTL(isRTL);
  I18nManager.forceRTL(isRTL);
};

export const initI18n = async (): Promise<void> => {
  let savedLang = (await AsyncStorage.getItem(
    LANGUAGE_KEY,
  )) as LanguageLocale | null;

  if (!savedLang) {
    savedLang = getDeviceLanguage();
  }

  const shouldBeRTL = savedLang === 'ar';
  if (I18nManager.isRTL !== shouldBeRTL) {
    setRTL(savedLang);
  }

  await i18n.use(initReactI18next).init({
    compatibilityJSON: 'v4',
    resources,
    lng: savedLang,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });
};

initI18n();

export const changeLanguage = async (locale: LanguageLocale): Promise<void> => {
  const isRTL = locale === 'ar';
  const directionWillChange = I18nManager.isRTL !== isRTL;

  await AsyncStorage.setItem(LANGUAGE_KEY, locale);
  await i18n.changeLanguage(locale);

  if (directionWillChange) {
    setRTL(locale);

    setTimeout(() => {
      RNRestart.restart();
    }, 300);
  }
};

export const getCurrentLocale = (): LanguageLocale => {
  return (i18n.language as LanguageLocale) || 'en';
};

export const willLanguageChangeRequireRestart = (
  targetLocale: LanguageLocale,
): boolean => {
  const willBeRTL = targetLocale === 'ar';
  return I18nManager.isRTL !== willBeRTL;
};

export default i18n;

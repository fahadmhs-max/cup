import en from './locales/en.json';

type TranslationType = typeof en;

export type LanguageLocale = 'en' | 'ar';

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: {
      translation: TranslationType;
    };
  }
}

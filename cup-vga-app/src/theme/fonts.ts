import { I18nManager } from 'react-native';
import { PLATFORM_IOS } from './dimentions';

export const fonts = {
  Urbanist: {
    Black: 'Urbanist-Black',
    BlackItalic: 'Urbanist-BlackItalic',
    Bold: 'Urbanist-Bold',
    BoldItalic: 'Urbanist-BoldItalic',
    ExtraBold: 'Urbanist-ExtraBold',
    ExtraBoldItalic: 'Urbanist-ExtraBoldItalic',
    ExtraLight: 'Urbanist-ExtraLight',
    ExtraLightItalic: 'Urbanist-ExtraLightItalic',
    Italic: 'Urbanist-Italic',
    Light: 'Urbanist-Light',
    LightItalic: 'Urbanist-LightItalic',
    Medium: 'Urbanist-Medium',
    MediumItalic: 'Urbanist-MediumItalic',
    Regular: 'Urbanist-Regular',
    SemiBold: 'Urbanist-SemiBold',
    SemiBoldItalic: 'Urbanist-SemiBoldItalic',
    Thin: 'Urbanist-Thin',
    ThinItalic: 'Urbanist-ThinItalic',
  },
} as const;

type UrbanistWeight = keyof typeof fonts.Urbanist;
type FontWeight =
  | '100'
  | '200'
  | '300'
  | '400'
  | '500'
  | '600'
  | '700'
  | '800'
  | '900';

const weightToNumeric = (weight: UrbanistWeight): FontWeight => {
  const w = weight.replace('Italic', '') as UrbanistWeight;
  switch (w) {
    case 'Thin':
      return '100';
    case 'ExtraLight':
      return '200';
    case 'Light':
      return '300';
    case 'Regular':
      return '400';
    case 'Medium':
      return '500';
    case 'SemiBold':
      return '600';
    case 'Bold':
      return '700';
    case 'ExtraBold':
      return '800';
    case 'Black':
      return '900';
    default:
      return '400';
  }
};

const iosArabicFamily = (weight: UrbanistWeight): string => {
  const w = weight.replace('Italic', '') as UrbanistWeight;
  if (w === 'Bold' || w === 'ExtraBold' || w === 'Black' || w === 'SemiBold') {
    return 'GeezaPro-Bold';
  }
  return 'GeezaPro';
};

const androidArabicFamily = (weight: UrbanistWeight): string => {
  const w = weight.replace('Italic', '') as UrbanistWeight;
  if (w === 'Medium' || w === 'SemiBold') return 'sans-serif-medium';
  if (w === 'Light' || w === 'ExtraLight' || w === 'Thin')
    return 'sans-serif-light';
  return 'sans-serif';
};

export const getFontStyle = (weight: UrbanistWeight = 'Regular') => {
  if (!I18nManager.isRTL) {
    return {
      fontFamily: fonts.Urbanist[weight],
    };
  }

  if (PLATFORM_IOS) {
    return {
      fontFamily: iosArabicFamily(weight),
    };
  }

  return {
    fontFamily: androidArabicFamily(weight),
    fontWeight: weightToNumeric(weight),
  };
};

export const getFontFamily = (weight: UrbanistWeight = 'Regular'): string => {
  if (!I18nManager.isRTL) {
    return fonts.Urbanist[weight];
  }

  if (PLATFORM_IOS) {
    return iosArabicFamily(weight);
  }

  return androidArabicFamily(weight);
};

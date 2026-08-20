import MapIcon from '../assets/icons/map-icon.svg';
import MapFocusedIcon from '../assets/icons/map-focused-icon.svg';
import TrendingIcon from '../assets/icons/trending-icon.svg';
import TrendingFocusedIcon from '../assets/icons/trending-focused-icon.svg';
import FavoritesIcon from '../assets/icons/favorites-icon.svg';
import ProfileIcon from '../assets/icons/profile-icon.svg';
import ListIcon from '../assets/icons/list-icon.svg';
import ListFocusedIcon from '../assets/icons/list-focused-icon.svg';
import FavoritesFocusedIcon from '../assets/icons/favorites-focused-icon.svg';
import ProfileFocusedIcon from '../assets/icons/profile-focused-icon.svg';
import CupAppIcon from '../assets/icons/cup-app-icon.svg';
import LineHorizontalIcon from '../assets/icons/line-horizontal-icon.svg';
import GoogleIcon from '../assets/icons/google-icon.svg';
import AppleIcon from '../assets/icons/apple-icon.svg';
import PhoneNumberSeperatorIcon from '../assets/icons/phone-number-separator-icon.svg';
import KuwaitFlagIcon from '../assets/icons/kuwait-flag-icon.svg';
import BackIcon from '../assets/icons/back-icon.svg';
import ArrowRightIcon from '../assets/icons/arrow-right-icon.svg';
import LanguageIcon from '../assets/icons/language-icon.svg';
import CupAppHeaderIcon from '../assets/icons/cup-app-header-icon.svg';
import NotificationsIcon from '../assets/icons/notifications-icon.svg';
import NotificationsSmallIcon from '../assets/icons/notifications-small-icon.svg';
import ArrowRightWhiteIcon from '../assets/icons/arrow-right-white-icon.svg';
import StoreIcon from '../assets/icons/store-icon.svg';
import StorePlaceholderIcon from '../assets/icons/store-placeholder-icon.svg';
import LogoutIcon from '../assets/icons/logout-arrow-icon.svg';
import CameraIcon from '../assets/icons/camera-icon.svg';
import LocationIcon from '../assets/icons/location-icon.svg';
import HeartCircleIcon from '../assets/icons/heart-circle-icon.svg';
import HeartCircleFilledIcon from '../assets/icons/heart-circle-filled-icon.svg';
import ArrowDownIcon from '../assets/icons/arrow-down-icon.svg';
import BlackCrossIcon from '../assets/icons/black-cross-icon.svg';
import UploaderIcon from '../assets/icons/uploader-icon.svg';
import ClockIcon from '../assets/icons/clock-icon.svg';
import DocumentLinesIcon from '../assets/icons/document-lines-icon.svg';
import TrashIcon from '../assets/icons/trash-icon.svg';
import UploadBlackIcon from '../assets/icons/upload-black-icon.svg';
import HourGlassIcon from '../assets/icons/hour-glass-icon.svg';
import SettingsIcon from '../assets/icons/settings-icon.svg';
import PlusIcon from '../assets/icons/plus-icon.svg';
import CalendarIcon from '../assets/icons/calendar-icon.svg';
import FloatingPlusIcon from '../assets/icons/floating-plus-icon.svg';
import SearchIcon from '../assets/icons/search-icon.svg';
import CafeIcon from '../assets/icons/cafe-icon.svg';
import BakeryIcon from '../assets/icons/bakery-icon.svg';
import RestaurantIcon from '../assets/icons/restaurant-icon.svg';
import LocationPinIcon from '../assets/icons/location-pin-icon.svg';
import ChevronDownIcon from '../assets/icons/chevron-down-icon.svg';
import TagIcon from '../assets/icons/tag-icon.svg';
import ClockSmallIcon from '../assets/icons/clock-small-icon.svg';
import CalendarSmallIcon from '../assets/icons/calendar-small-icon.svg';
import MapNavigationIcon from '../assets/icons/map-navigation-icon.svg';
import GreenTickIcon from '../assets/icons/green-tick-icon.svg';
import HeartBlurIcon from '../assets/icons/heart-blur-icon.svg';
import HeartBlurFilledIcon from '../assets/icons/heart-blur-filled-icon.svg';
import BackHeaderIcon from '../assets/icons/back-header-icon.svg';
import ShareIcon from '../assets/icons/share-icon.svg';
import LocationGrayIcon from '../assets/icons/location-gray-icon.svg';
import ClockGrayIcon from '../assets/icons/clock-gray-icon.svg';
import WelcomeArrowIcon from '../assets/icons/welcome-arrow-icon.svg';
import GrayCrossIcon from '../assets/icons/gray-cross-icon.svg';
import LocationOrangeIcon from '../assets/icons/location-orange-icon.svg';
import LocationUpIcon from '../assets/icons/location-up-icon.svg';
import BackBlurIcon from '../assets/icons/back-blur-icon.svg';
import ContactUsIcon from '../assets/icons/contact-us-icon.svg';

import { Offer, Restaurant, RootStackParamsList } from '../types';

export const API_BASE_URL = __DEV__ ? '' : '';

export const STORAGE_KEYS = {
  HAS_SEEN_GET_STARTED: '@cup:hasSeenGetStarted',
  HAS_SEEN_LANGUAGE: '@cup:hasSeenLanguage',
  HAS_SEEN_WELCOME: '@cup:hasSeenWelcome',
  SELECTED_LANGUAGE: '@cup:selectedLanguage',
  FCM_TOKEN: '@cup:fcmToken',
  LOCATION_GRANTED: '@cup:locationGranted',
} as const;

export const ICONS = {
  MapIcon,
  BackBlurIcon,
  TrendingIcon,
  FavoritesIcon,
  ProfileIcon,
  MapFocusedIcon,
  ListIcon,
  ListFocusedIcon,
  TrendingFocusedIcon,
  FavoritesFocusedIcon,
  ProfileFocusedIcon,
  CupAppIcon,
  LineHorizontalIcon,
  GoogleIcon,
  AppleIcon,
  PhoneNumberSeperatorIcon,
  KuwaitFlagIcon,
  BackIcon,
  ArrowRightIcon,
  LanguageIcon,
  CupAppHeaderIcon,
  NotificationsIcon,
  NotificationsSmallIcon,
  ArrowRightWhiteIcon,
  StoreIcon,
  StorePlaceholderIcon,
  LogoutIcon,
  CameraIcon,
  LocationIcon,
  HeartCircleIcon,
  HeartCircleFilledIcon,
  ArrowDownIcon,
  BlackCrossIcon,
  UploaderIcon,
  ClockIcon,
  TrashIcon,
  DocumentLinesIcon,
  UploadBlackIcon,
  HourGlassIcon,
  SettingsIcon,
  PlusIcon,
  CalendarIcon,
  FloatingPlusIcon,
  SearchIcon,
  CafeIcon,
  BakeryIcon,
  RestaurantIcon,
  LocationPinIcon,
  ChevronDownIcon,
  TagIcon,
  ClockSmallIcon,
  CalendarSmallIcon,
  MapNavigationIcon,
  GreenTickIcon,
  HeartBlurIcon,
  HeartBlurFilledIcon,
  ShareIcon,
  BackHeaderIcon,
  LocationGrayIcon,
  ClockGrayIcon,
  WelcomeArrowIcon,
  GrayCrossIcon,
  LocationOrangeIcon,
  LocationUpIcon,
  ContactUsIcon,
};

export const IMAGES = {
  PROFILE_IMG: require('../assets/imgs/profile-img.png'),
  RESTAURANT_PROFILE_IMG: require('../assets/imgs/restaurant-profile-img.png'),
  COFFEE_IMG: require('../assets/imgs/coffee-img.png'),
  ONBOARDING_IMG_1: require('../assets/imgs/onboarding-img-1.png'),
  ONBOARDING_IMG_2: require('../assets/imgs/onboarding-img-2.png'),
  ONBOARDING_IMG_3: require('../assets/imgs/onborading-img-3.png'),
  RESTAURANT_BANNER_IMG: require('../assets/imgs/restaurant-banner-mock-img.png'),
  SPLASH_BG: require('../assets/imgs/splash-bg.jpg'),
  SPLASH_LOGO: require('../assets/imgs/splash-logo.png'),
  SPLASH_LOGO_COLOR: require('../assets/imgs/cup-logo-color.png'),
};

export const LANGUAGES_OPTIONS = [
  {
    locale: 'en',
    label: 'English',
    desc: 'Continue in English',
    value: 'English',
  },
  {
    locale: 'ar',
    label: 'العربية',
    desc: 'المتابعة بالعربية',
    value: 'Arabic',
  },
];

export const CATEGORIES_DATA = [
  { label: 'Restaurant', value: 'restaurant' },
  { label: 'Cafe', value: 'cafe' },
  { label: 'Fast Food', value: 'fast_food' },
  { label: 'Bakery', value: 'bakery' },
  { label: 'Dessert Shop', value: 'dessert_shop' },
];

export const RESTAURANTS: Restaurant[] = [
  {
    id: 1,
    title: 'Coffee Beans Tea',
    images: [
      'https://images.unsplash.com/photo-1601924582970-9238bcb495d9',
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe',
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe',
    ],
    address: 'P.O.Box: 3422; 13035 Safat, Kuwait City',
    distance: '0.8 Km',
    type: 'Fast Food',
    noOffers: 2,
    price: '$$$',
    isFavorited: true,
  },
  {
    id: 2,
    title: 'Al Coffee',
    images: [
      'https://images.unsplash.com/photo-1601924582970-9238bcb495d9',
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe',
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe',
    ],
    address: 'P.O.Box: 3422; 13035 Safat, Kuwait City',
    distance: '2 Km',
    type: 'Cafe',
    noOffers: 10,
    price: '$$$',
  },
  {
    id: 3,
    title: 'Al Pizza',
    images: [
      'https://images.unsplash.com/photo-1601924582970-9238bcb495d9',
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe',
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe',
    ],
    address: 'P.O.Box: 3422; 13035 Safat, Kuwait City',
    distance: '4.3 Km',
    type: 'Fast Food',
    noOffers: 3,
    price: '$$$',
  },
  {
    id: 4,
    title: 'Tim Hortons',
    images: [
      'https://images.unsplash.com/photo-1601924582970-9238bcb495d9',
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe',
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe',
    ],
    address: 'P.O.Box: 3422; 13035 Safat, Kuwait City',
    distance: '10 Km',
    type: 'Cafe',
    noOffers: 2,
    price: '$$$',
  },
];

export const RESTAURANT_SETTINGS: {
  id: number;
  title: string;
  route: Extract<
    keyof RootStackParamsList,
    | 'StoreBasicInfo'
    | 'OfferManagement'
    | 'StoreLocationAvailability'
    | 'StoreVerification'
  >;
}[] = [
  {
    id: 1,
    title: 'Restaurant Information',
    route: 'StoreBasicInfo',
  },
  {
    id: 2,
    title: 'Offer Management',
    route: 'OfferManagement',
  },
  {
    id: 3,
    title: 'Location & Availability',
    route: 'StoreLocationAvailability',
  },
  {
    id: 4,
    title: 'Documents',
    route: 'StoreVerification',
  },
];

export const DAYS_DATA = [
  { label: 'Monday', value: 'monday' },
  { label: 'Tuesday', value: 'tuesday' },
  { label: 'Wednesday', value: 'wednesday' },
  { label: 'Thursday', value: 'thursday' },
  { label: 'Friday', value: 'friday' },
  { label: 'Saturday', value: 'saturday' },
  { label: 'Sunday', value: 'sunday' },
];

export const MOCK_OFFERS: Offer[] = [
  {
    id: '1',
    title: 'Buy One Get One Free',
    description:
      'Applicable On All Pasta Dishes. Limited To One Free Item Per Order.',
    startTime: '9AM',
    endTime: '10PM',
    startDate: '20 Dec',
    endDate: '29 Dec',
    isActive: true,
  },
  {
    id: '2',
    title: 'Buy One Get One Free',
    description:
      'Applicable On All Pasta Dishes. Limited To One Free Item Per Order.',
    startTime: '9AM',
    endTime: '10PM',
    startDate: '20 Dec',
    endDate: '29 Dec',
    isActive: true,
  },
];

export const OFFER_STATUS_DATA = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'Expired', value: 'expired' },
];

export const PRICE_TIER_DATA = [
  { label: '$', value: '$' },
  { label: '$$', value: '$$' },
  { label: '$$$', value: '$$$' },
  { label: '$$$$', value: '$$$$' },
];

export const ONBOARDING_SLIDES_KEYS = [
  {
    id: '1',
    image: IMAGES.ONBOARDING_IMG_1,
    titleKey: 'welcome.slide1Title',
    descriptionKey: 'welcome.slide1Description',
  },
  {
    id: '2',
    image: IMAGES.ONBOARDING_IMG_2,
    titleKey: 'welcome.slide2Title',
    descriptionKey: 'welcome.slide2Description',
  },
  {
    id: '3',
    image: IMAGES.ONBOARDING_IMG_3,
    titleKey: 'welcome.slide3Title',
    descriptionKey: 'welcome.slide3Description',
  },
] as const;

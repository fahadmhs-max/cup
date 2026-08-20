import { NavigationProp } from '@react-navigation/native';
import { ImageSourcePropType } from 'react-native';
import { PriceTier } from '../features/restaurants/restaurants.types';

export type RootStackParamsList = {
  BottomNavigator: undefined;
  CheckState: undefined;
  Login: undefined;
  Register: undefined;
  ResetPassword: {
    type?: 'email' | 'phone';
  };
  SetPassword: {
    type: 'register' | 'forgot_password';
    verificationToken: string;
  };
  Verification: {
    field?: 'email' | 'phone';
    email?: string | null;
    phone?: string | null;
    countryCode?: string | null;
    type?: 'register' | 'forgot_password';
  };
  GetStarted: undefined;
  ChooseLanguage: undefined;
  Home: undefined;
  List: { categoryId?: string } | undefined;
  Trending: undefined;
  Favorites: undefined;
  Profile: undefined;
  Welcome: undefined;
  EditProfile: undefined;
  AppLanguage: undefined;
  SavedRestaurants: undefined;
  Notifications: undefined;
  ContactUs: undefined;
  RestaurantSettings: undefined;
  StoreBasicInfo: { mode?: 'edit' } | undefined;
  StoreLocationAvailability:
    | { basicInfo?: StoreBasicDraft; mode?: 'edit' }
    | undefined;
  StoreVerification:
    | {
        basicInfo?: StoreBasicDraft;
        location?: StoreLocationDraft;
        mode?: 'edit';
      }
    | undefined;
  ApplicationUnderReview: undefined;
  RestaurantHome: undefined;
  ActiveOffers: undefined;
  AddOffer: {
    mutationType?: 'create' | 'edit';
    offerId?: string;
  };
  RestaurantProfileSettings: undefined;
  OfferManagement: undefined;
  RestaurantDetails: {
    id?: string | null;
  };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamsList {}
  }
}

export type StackNavigation = NavigationProp<RootStackParamsList>;

export type ScreenNavigationProps = {
  navigation: StackNavigation;
};

export interface User {
  id: string;
  fullName: string;
  email: string;
  phoneNo: string;
  countryCode: string;
  profilePicture?: string;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  accessToken: string;
  refreshToken: string;
  user: User | null;
}

export interface DraftFile {
  uri: string;
  name: string;
  type: string;
}

export interface StoreBasicDraft {
  storeName: string;
  storeDescription: string;
  categoryId: string;
  priceTier?: PriceTier;
  phoneNumber: string;
  countryCode: string;
  email: string;
  logo?: DraftFile;
  coverImages: DraftFile[];
}

export interface StoreLocationDraft {
  locationUrl?: string;
  address: string;
  latitude: number;
  longitude: number;
  operatingHours: {
    day: string;
    openingTime: string;
    closingTime: string;
  }[];
}

export type StoreApplicationStatus =
  | 'none'
  | 'pending'
  | 'approved'
  | 'rejected';

export interface StoreApplicationState {
  status: StoreApplicationStatus;
}

export interface Restaurant {
  id: number;
  images: string[];
  title: string;
  address: string;
  type: string;
  price: string;
  noOffers: number;
  distance: string;
  isFavorited?: boolean;
}

export interface PickedFile {
  uri: string;
  name: string;
  size: number;
  type: string;
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export type CategoryValue = 'all' | 'cafe' | 'restaurant' | 'bakery';

export interface OnboardingSlide {
  id: string;
  image: ImageSourcePropType;
  title: string;
  description: string;
}

import {
  DayOfWeek,
  PriceTier,
  RestaurantApprovalStatus,
  RestaurantStatus,
} from '../enums';

export interface PublicOperatingHour {
  day: DayOfWeek;
  openingTime: string;
  closingTime: string;
}

export interface PublicCategoryRef {
  id: string;
  title: string;
}

export interface OfferRestaurantRef {
  id: string;
  storeName: string;
  restaurantLogoUrl: string;
  priceTier?: PriceTier;
  latitude: number | null;
  longitude: number | null;
}

export interface PublicRestaurant {
  id: string;
  ownerId: string;
  restaurantLogoUrl: string;
  storeName: string;
  storeDescription: string;
  categoryId: string;
  phoneNumber: string;
  countryCode: string;
  email: string;
  locationUrl?: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  coverImages: string[];
  priceTier?: PriceTier;
  operatingHours: PublicOperatingHour[];
  civilId: string;
  civilIdDocument: string;
  commercialLicense: string;
  commercialLicenseDocument: string;
  businessRegistrationNumber?: string;
  businessRegistrationNumberDocument?: string;
  isApproved: boolean;
  approvalStatus: RestaurantApprovalStatus;
  rejectionReason?: string;
  status: RestaurantStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicRestaurantSummary {
  id: string;
  restaurantLogoUrl: string;
  storeName: string;
  storeDescription: string;
  categoryId: string;
  phoneNumber: string;
  countryCode: string;
  email: string;
  locationUrl?: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  coverImages: string[];
  priceTier?: PriceTier;
  operatingHours: PublicOperatingHour[];
  status: RestaurantStatus;
  createdAt: Date;
  updatedAt: Date;
  category?: PublicCategoryRef;
  offersCount?: number;
  isFavorited?: boolean;
}

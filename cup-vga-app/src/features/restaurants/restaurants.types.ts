import { Offer } from '../offers/offers.types';

export type WeekDay =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export interface OperatingHour {
  day: WeekDay;
  openingTime: string; // "HH:mm"
  closingTime: string; // "HH:mm"
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type RestaurantStatus = 'active' | 'inactive';
export type PriceTier = '$' | '$$' | '$$$' | '$$$$';

export interface CategoryRef {
  id: string;
  title: string;
}

export interface Restaurant {
  id: string;
  ownerId?: string;
  restaurantLogoUrl: string;
  coverImages: string[];
  storeName: string;
  storeDescription: string;
  categoryId: string;
  category?: CategoryRef;
  phoneNumber: string;
  countryCode: string;
  email: string;
  address: string;
  locationUrl?: string;
  latitude: number | null;
  longitude: number | null;
  priceTier?: PriceTier;
  offersCount?: number;
  isFavorited?: boolean;
  operatingHours?: OperatingHour[];
  approvalStatus?: ApprovalStatus;
  rejectionReason?: string;
  status: RestaurantStatus;
  isActive?: boolean;
  createdAt: string;
  civilId?: string;
  civilIdDocument?: string;
  commercialLicense?: string;
  commercialLicenseDocument?: string;
  businessRegistrationNumber?: string;
  businessRegistrationNumberDocument?: string;
}

export interface RestaurantDetail extends Restaurant {
  offers: Offer[];
}

export interface CreateRestaurantDto {
  restaurantLogoUrl: string;
  storeName: string;
  storeDescription: string;
  categoryId: string;
  phoneNumber: string;
  countryCode: string;
  email: string;
  address: string;
  locationUrl?: string;
  latitude: number;
  longitude: number;
  coverImages?: string[];
  priceTier?: PriceTier;
  operatingHours?: OperatingHour[];
  civilId: string;
  civilIdDocument: string;
  commercialLicense: string;
  commercialLicenseDocument: string;
  businessRegistrationNumber?: string;
  businessRegistrationNumberDocument?: string;
}

export type UpdateRestaurantDto = Partial<CreateRestaurantDto>;

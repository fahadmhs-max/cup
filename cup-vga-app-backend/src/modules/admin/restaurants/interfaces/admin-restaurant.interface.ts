import { PublicOperatingHour } from '../../../restaurant/interfaces';
import {
  RestaurantApprovalStatus,
  RestaurantStatus,
} from '../../../restaurant/enums';
import { OfferSummary } from '../../../offer/interfaces';

export interface AdminRestaurant {
  id: string;
  ownerId: string;
  storeName: string;
  storeDescription: string;
  restaurantLogoUrl: string;
  categoryId: string;
  categoryName: string;
  phoneNumber: string;
  countryCode: string;
  email: string;
  address: string;
  locationUrl?: string;
  operatingHours: PublicOperatingHour[];
  civilId: string;
  civilIdDocument: string;
  commercialLicense: string;
  commercialLicenseDocument: string;
  businessRegistrationNumber?: string;
  businessRegistrationNumberDocument?: string;
  approvalStatus: RestaurantApprovalStatus;
  status: RestaurantStatus;
  rejectionReason?: string;
  offers: OfferSummary[];
  createdAt: Date;
  updatedAt: Date;
}

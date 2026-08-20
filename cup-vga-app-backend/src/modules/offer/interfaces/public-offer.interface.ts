import { EffectiveOfferStatus } from '../enums';
import { OfferRestaurantRef } from '../../restaurant/interfaces';

export interface PublicHappyHour {
  startTime: string;
  endTime: string;
}

export interface PublicOffer {
  id: string;
  restaurantId: string;
  restaurant?: OfferRestaurantRef;
  title: string;
  description: string;
  images: string[];
  isFree: boolean;
  discount?: number;
  startDate: Date;
  endDate: Date;
  happyHour: PublicHappyHour;
  latitude: number | null;
  longitude: number | null;
  status: EffectiveOfferStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface OfferSummary {
  id: string;
  title: string;
  description: string;
  discountLabel: string;
  isActive: boolean;
}

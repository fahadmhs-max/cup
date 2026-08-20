export interface HappyHour {
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
}

export type OfferStatusInput = 'active' | 'inactive';

export type OfferStatus = 'active' | 'inactive' | 'scheduled' | 'expired';

// Time-of-day aware status computed by the backend (in the app timezone,
// Asia/Kuwait). This is the single source of truth for placing an offer into
// the Upcoming / Active sections — the app must NOT derive it from the device
// clock. See `bucketOffersByDisplayStatus` in offers.utils.ts.
//   upcoming -> before today's start time            -> Upcoming section
//   active   -> inside today's window                 -> Active section
//   ended    -> after today's end time (back tomorrow)-> hidden
//   expired  -> campaign date range fully over        -> hidden
//   inactive -> owner turned the offer off            -> hidden
export type OfferDisplayStatus =
  | 'upcoming'
  | 'active'
  | 'ended'
  | 'expired'
  | 'inactive';

export interface OfferRestaurantRef {
  id: string;
  storeName: string;
  restaurantLogoUrl: string;
  priceTier?: string;
  status?: 'active' | 'inactive';
  isActive?: boolean;
  latitude: number | null;
  longitude: number | null;
}

export interface Offer {
  id: string;
  restaurantId: string;
  restaurant?: OfferRestaurantRef;
  title: string;
  description: string;
  images?: string[];
  isFree: boolean;
  discount?: number;
  startDate: string;
  endDate: string;
  happyHour: HappyHour;
  latitude: number | null;
  longitude: number | null;
  status: OfferStatus;
  // Time-of-day aware bucket for the Upcoming/Active sections. Optional so the
  // app degrades gracefully against a backend that predates this field (see
  // getOfferDisplayStatus in offers.utils.ts).
  displayStatus?: OfferDisplayStatus;
  createdAt: string;
}

export interface CreateOfferDto {
  title: string;
  description: string;
  images?: string[];
  isFree: boolean;
  discount?: number;
  startDate: string;
  endDate: string;
  happyHour: HappyHour;
  status?: OfferStatusInput;
}

export type UpdateOfferDto = Partial<CreateOfferDto>;

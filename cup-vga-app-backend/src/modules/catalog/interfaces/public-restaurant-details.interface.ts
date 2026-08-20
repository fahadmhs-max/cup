import { PublicRestaurantSummary } from '../../restaurant/interfaces';
import { PublicOffer } from '../../offer/interfaces';

export interface PublicRestaurantDetails extends PublicRestaurantSummary {
  offers: PublicOffer[];
}

import { Offer, OfferDisplayStatus } from './offers.types';

/**
 * The backend now returns a time-of-day aware `displayStatus` on every offer,
 * computed in the app timezone (Asia/Kuwait). It is the single source of truth
 * for the Upcoming / Active sections — never re-derive it from the device clock.
 *
 * `getOfferDisplayStatus` reads that field and, only when it is absent (a
 * backend that predates the field), falls back to the campaign-level `status`
 * so offers still appear during a staged rollout. The fallback never inspects
 * the device time.
 */
export const getOfferDisplayStatus = (offer: Offer): OfferDisplayStatus => {
  if (offer.displayStatus) return offer.displayStatus;

  switch (offer.status) {
    case 'scheduled':
      return 'upcoming';
    case 'expired':
      return 'expired';
    case 'inactive':
      return 'inactive';
    case 'active':
    default:
      return 'active';
  }
};

export interface BucketedOffers {
  activeOffers: Offer[];
  upcomingOffers: Offer[];
}

/**
 * Split an offers array into the two visible buckets by `displayStatus`.
 * `ended`, `expired` and `inactive` offers land in neither bucket (hidden).
 */
export const bucketOffersByDisplayStatus = (
  offers: Offer[],
): BucketedOffers => {
  const activeOffers: Offer[] = [];
  const upcomingOffers: Offer[] = [];

  for (const offer of offers) {
    const displayStatus = getOfferDisplayStatus(offer);
    if (displayStatus === 'active') {
      activeOffers.push(offer);
    } else if (displayStatus === 'upcoming') {
      upcomingOffers.push(offer);
    }
    // 'ended' | 'expired' | 'inactive' -> rendered in neither section
  }

  return { activeOffers, upcomingOffers };
};

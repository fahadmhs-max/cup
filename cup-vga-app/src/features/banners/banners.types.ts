export type BannerTargetType =
  | 'offers'
  | 'restaurant'
  | 'category'
  | 'external';

export interface Banner {
  id: string;
  imageUrl: string;
  targetType: BannerTargetType;
  /** Present for `restaurant` (restaurantId) and `category` (categoryId). */
  targetId?: string;
  /** Present only for `external` — a real web URL opened in the browser. */
  linkUrl?: string;
  order: number;
  isActive: boolean;
}

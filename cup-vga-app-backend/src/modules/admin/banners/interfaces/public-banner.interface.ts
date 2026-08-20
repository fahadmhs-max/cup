export interface PublicBanner {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  targetUrl?: string;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Trimmed shape returned by the public GET /banners endpoint (mobile Trending
// tab). `linkUrl` is the customer-facing alias of the admin `targetUrl`.
export interface CustomerBanner {
  id: string;
  imageUrl: string;
  linkUrl: string;
  order: number;
  isActive: boolean;
}

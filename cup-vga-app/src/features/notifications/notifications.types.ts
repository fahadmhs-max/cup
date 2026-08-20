export type DevicePlatform = 'ios' | 'android';

export type NotificationType = 'OFFER' | 'RESTAURANT' | 'SYSTEM';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: string; // "OFFER" | "RESTAURANT" | "SYSTEM" (deep-link routing)
  isRead: boolean;
  createdAt: string;
}

export interface RegisterDeviceTokenDto {
  token: string;
  platform: DevicePlatform;
  // Last-known device location, sent both-or-neither. The backend piggybacks
  // this onto token registration to power "new restaurant near you" pushes.
  lat?: number;
  lng?: number;
}

export interface RemoveDeviceTokenDto {
  token: string;
}

export interface MessageResponse {
  message: string;
}

/**
 * The `data` part of an FCM push, used for deep-link routing. FCM data payloads
 * are string-only, so every value arrives as a string.
 */
export interface PushDataPayload {
  type?: string; // NotificationType
  offerId?: string;
  restaurantId?: string;
  approvalStatus?: string; // "approved" | "rejected"
  [key: string]: string | undefined;
}

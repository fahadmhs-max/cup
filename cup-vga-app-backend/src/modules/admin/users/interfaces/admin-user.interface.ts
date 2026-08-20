export interface AdminUser {
  id: string;
  fullName: string;
  email?: string;
  phoneNo?: string;
  countryCode?: string;
  profilePicture?: string;
  isVerified: boolean;
  isActive: boolean;
  notificationsEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

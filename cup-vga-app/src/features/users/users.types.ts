import { User } from '../../types';

export type { User as PublicUser };

export interface UpdateProfileDto {
  fullName?: string;
  phoneNo?: string;
  countryCode?: string;
  profilePicture?: string;
}

export interface UserSettings {
  notificationsEnabled: boolean;
}

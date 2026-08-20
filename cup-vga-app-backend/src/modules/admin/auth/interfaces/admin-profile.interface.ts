import { AdminLanguage } from '../enums';

export interface AdminProfile {
  id: string;
  fullName: string;
  email: string;
  profilePicture?: string;
  language: AdminLanguage;
  role: 'admin';
}

export interface AdminTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AdminAuthResult {
  accessToken: string;
  refreshToken: string;
  user: AdminProfile;
}

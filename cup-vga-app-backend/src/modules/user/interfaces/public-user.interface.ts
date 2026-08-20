export interface PublicUser {
  id: string;
  fullName: string;
  email?: string;
  phoneNo?: string;
  countryCode?: string;
  profilePicture?: string;
  isVerified: boolean;
}

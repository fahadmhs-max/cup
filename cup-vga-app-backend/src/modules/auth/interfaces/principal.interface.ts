import { UserDocument } from '../../user/models/user.schema';
import { OtpPurpose } from '../enums';

export interface VerificationPrincipal {
  user: UserDocument;
  purpose: OtpPurpose;
}

export interface RefreshTokenPrincipal {
  user: UserDocument;
  refreshToken: string;
}

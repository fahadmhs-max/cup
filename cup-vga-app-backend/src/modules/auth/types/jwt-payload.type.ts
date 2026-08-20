import { OtpPurpose, TokenType } from '../enums';

export interface AccessJwtPayload {
  sub: string;
  type: TokenType.ACCESS;
}

export interface RefreshJwtPayload {
  sub: string;
  type: TokenType.REFRESH;
}

export interface VerificationJwtPayload {
  sub: string;
  type: TokenType.VERIFICATION;
  purpose: OtpPurpose;
}

export type AnyJwtPayload =
  | AccessJwtPayload
  | RefreshJwtPayload
  | VerificationJwtPayload;

import { User } from '../../types';

export type { User as PublicUser };

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export type OtpPurpose = 'signup' | 'reset';

export interface SmsRequest {
  url: string;
  recipient: string;
}

// Any auth response that may carry the OTP-SMS gateway URL the app must fire.
// `smsRequest` is the canonical contract; `sms_url` is only a defensive fallback.
export interface OtpSmsCarrier {
  smsRequest?: SmsRequest;
  sms_url?: string;
  recipient?: string;
}

export interface Identifier {
  email?: string;
  phoneNo?: string;
  countryCode?: string;
}

export interface SignupRequest extends Identifier {
  fullName: string;
}

export interface SignupResponse {
  otp?: string;
  identifier: string;
  smsRequest?: SmsRequest;
  sms_url?: string;
}

export interface VerifyOtpRequest extends Identifier {
  otp: string;
  purpose: OtpPurpose;
}

export interface VerifyOtpResponse {
  verificationToken: string;
}

export interface SetPasswordRequest {
  password: string;
  verificationToken: string;
}

export interface AuthSessionResponse {
  tokens: AuthTokens;
  user: User;
}

export interface SigninRequest extends Identifier {
  password: string;
}

export interface GoogleAuthRequest {
  idToken: string;
}

export interface AppleAuthRequest {
  identityToken: string;
  fullName?: string;
}

export type ForgotPasswordRequest = Identifier;

export interface ForgotPasswordResponse {
  message: string;
  otp?: string;
  identifier?: string;
  smsRequest?: SmsRequest;
  sms_url?: string;
}

export interface ResetPasswordRequest {
  password: string;
  confirmPassword?: string;
  verificationToken: string;
}
export interface MessageResponse {
  message: string;
}

export interface ResendOtpRequest extends Identifier {
  purpose: OtpPurpose;
}

export interface ResendOtpResponse {
  otp?: string;
  identifier: string;
  smsRequest?: SmsRequest;
  sms_url?: string;
}

export interface RefreshResponse {
  tokens: AuthTokens;
}

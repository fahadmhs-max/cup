import { apiClient } from '../../api/client';
import { ENDPOINTS } from '../../api/endpoints';
import {
  AppleAuthRequest,
  AuthSessionResponse,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  GoogleAuthRequest,
  MessageResponse,
  ResendOtpRequest,
  ResendOtpResponse,
  ResetPasswordRequest,
  SetPasswordRequest,
  SigninRequest,
  SignupRequest,
  SignupResponse,
  VerifyOtpRequest,
  VerifyOtpResponse,
} from './auth.types';

export const authApi = {
  signup: async (body: SignupRequest): Promise<SignupResponse> => {
    const { data } = await apiClient.post<SignupResponse>(
      ENDPOINTS.auth.signup,
      body,
    );
    return data;
  },

  verifyOtp: async (body: VerifyOtpRequest): Promise<VerifyOtpResponse> => {
    const { data } = await apiClient.post<VerifyOtpResponse>(
      ENDPOINTS.auth.verifyOtp,
      body,
    );
    return data;
  },

  setPassword: async ({
    password,
    verificationToken,
  }: SetPasswordRequest): Promise<AuthSessionResponse> => {
    const { data } = await apiClient.post<AuthSessionResponse>(
      ENDPOINTS.auth.setPassword,
      { password, confirmPassword: password },
      { headers: { Authorization: `Bearer ${verificationToken}` } },
    );
    return data;
  },

  signin: async (body: SigninRequest): Promise<AuthSessionResponse> => {
    const { data } = await apiClient.post<AuthSessionResponse>(
      ENDPOINTS.auth.signin,
      body,
    );
    return data;
  },

  google: async (body: GoogleAuthRequest): Promise<AuthSessionResponse> => {
    const { data } = await apiClient.post<AuthSessionResponse>(
      ENDPOINTS.auth.google,
      body,
    );
    return data;
  },

  apple: async (body: AppleAuthRequest): Promise<AuthSessionResponse> => {
    const { data } = await apiClient.post<AuthSessionResponse>(
      ENDPOINTS.auth.apple,
      body,
    );
    return data;
  },

  forgotPassword: async (
    body: ForgotPasswordRequest,
  ): Promise<ForgotPasswordResponse> => {
    const { data } = await apiClient.post<ForgotPasswordResponse>(
      ENDPOINTS.auth.forgotPassword,
      body,
    );
    return data;
  },

  resetPassword: async ({
    verificationToken,
    password,
    confirmPassword,
  }: ResetPasswordRequest): Promise<MessageResponse> => {
    const { data } = await apiClient.post<MessageResponse>(
      ENDPOINTS.auth.resetPassword,
      { password, confirmPassword: confirmPassword ?? password },
      { headers: { Authorization: `Bearer ${verificationToken}` } },
    );
    return data;
  },

  resendOtp: async (body: ResendOtpRequest): Promise<ResendOtpResponse> => {
    const { data } = await apiClient.post<ResendOtpResponse>(
      ENDPOINTS.auth.resendOtp,
      body,
    );
    return data;
  },

  logout: async (): Promise<MessageResponse> => {
    const { data } = await apiClient.post<MessageResponse>(
      ENDPOINTS.auth.logout,
    );
    return data;
  },
};

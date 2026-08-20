import { Identifier, OtpPurpose } from './auth.types';

export const DEFAULT_COUNTRY_CODE = '+965';

export const buildIdentifier = (input: {
  field?: 'email' | 'phone' | null;
  email?: string | null;
  phone?: string | null;
  countryCode?: string | null;
}): Identifier => {
  if (input.field === 'phone' || (!input.email && input.phone)) {
    return {
      phoneNo: input.phone ?? undefined,
      countryCode: input.countryCode ?? DEFAULT_COUNTRY_CODE,
    };
  }

  return { email: input.email ?? undefined };
};

export const purposeFromType = (
  type?: 'register' | 'forgot_password',
): OtpPurpose => (type === 'forgot_password' ? 'reset' : 'signup');

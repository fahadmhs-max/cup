export const REGEX = {
  PHONE_NO: /^[0-9]{6,15}$/,
  COUNTRY_CODE: /^\+[0-9]{1,4}$/,
  OTP: /^[0-9]{6}$/,
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).+$/,
  TIME_HHMM: /^([01]\d|2[0-3]):[0-5]\d$/,
};

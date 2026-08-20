import { OtpSmsCarrier, SmsRequest } from './auth.types';

const SMS_FETCH_TIMEOUT_MS = 15_000;

// Pull the real, fireable gateway URL out of an auth response, whether the
// backend sends it structured (`smsRequest: { url, recipient }`) or as a flat
// `sms_url` string. We never touch `safe_url` — that one is credential-masked
// (password=***) and would not actually trigger the SMS if fired.
export const extractOtpSmsRequest = (
  response?: OtpSmsCarrier,
): SmsRequest | undefined => {
  if (response?.smsRequest?.url) return response.smsRequest;
  if (response?.sms_url) {
    return { url: response.sms_url, recipient: response.recipient ?? '' };
  }
  return undefined;
};

export type OtpSmsResult =
  | { ok: true }
  | { ok: false; reason: 'network' | 'rejected' };

export const smsAccepted = (httpOk: boolean, body: string): boolean => {
  if (!httpOk) return false;
  const inner = body.replace(/<[^>]*>/g, '').trim();
  const n = Number(inner);
  return Number.isFinite(n) && n > 0;
};

export const sendOtpSms = async (
  smsRequest?: SmsRequest,
): Promise<OtpSmsResult> => {
  const url = smsRequest?.url;
  if (!url) return { ok: true };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SMS_FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(url, { method: 'GET', signal: controller.signal });
    const body = (await res.text()).trim();
    return smsAccepted(res.ok, body)
      ? { ok: true }
      : { ok: false, reason: 'rejected' };
  } catch {
    return { ok: false, reason: 'network' };
  } finally {
    clearTimeout(timeout);
  }
};

let pendingSmsRequest: SmsRequest | undefined;

export const stashOtpSmsRequest = (request?: SmsRequest): void => {
  pendingSmsRequest = request;
};

export const consumeOtpSmsRequest = (): SmsRequest | undefined => {
  const request = pendingSmsRequest;
  pendingSmsRequest = undefined;
  return request;
};

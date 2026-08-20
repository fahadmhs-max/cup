import { useCallback, useState } from 'react';
import { SmsRequest } from './auth.types';
import { sendOtpSms } from './otpSms';

export type OtpSmsStatus = 'idle' | 'sending' | 'sent' | 'error';

export const useOtpSmsDelivery = () => {
  const [status, setStatus] = useState<OtpSmsStatus>('idle');

  const deliver = useCallback(async (request?: SmsRequest): Promise<void> => {
    if (!request?.url) {
      setStatus('idle');
      return;
    }

    setStatus('sending');
    const result = await sendOtpSms(request);
    setStatus(result.ok ? 'sent' : 'error');
  }, []);

  return { status, deliver };
};

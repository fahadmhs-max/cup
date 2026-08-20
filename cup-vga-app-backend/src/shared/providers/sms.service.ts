import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/** ISO country dialing code the SMSBox gateway is provisioned for. */
const KUWAIT_COUNTRY_CODE = '+965';

/** Outcome of a send attempt. `raw` is the gateway's body, kept for diagnosis. */
export interface SmsSendResult {
  ok: boolean;
  /** True when delivery was skipped because the number is not supported. */
  skipped: boolean;
  raw?: string;
}

/**
 * Thin client over the SMSBox HTTP gateway (`Messaging.asmx/Http_SendSMS`).
 *
 * The account is provisioned for Kuwait (+965) only — the gateway will not
 * deliver to other countries — so we short-circuit any non-Kuwait number
 * instead of paying for a round-trip that can never succeed.
 *
 * Failures never throw: OTP delivery is best-effort and the caller decides
 * what to do (e.g. surface the code another way) based on the boolean result.
 */
@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  private readonly baseUrl: string;
  private readonly username: string;
  private readonly password: string;
  private readonly customerId: string;
  private readonly sender: string;
  private readonly otpBrand: string;
  private readonly defDate: string;
  private readonly isBlink: boolean;
  private readonly isFlash: boolean;
  private readonly timeoutMs: number;

  constructor(private readonly config: ConfigService) {
    this.baseUrl = this.config.getOrThrow<string>('SMS_BASE_URL');
    this.username = this.config.getOrThrow<string>('SMS_USERNAME');
    this.password = this.config.getOrThrow<string>('SMS_PASSWORD');
    this.customerId = this.config.getOrThrow<string>('SMS_CUSTOMERID');
    this.sender = this.config.getOrThrow<string>('SMS_SENDER');
    this.otpBrand = this.config.get<string>('SMS_OTP_BRAND') ?? this.sender;
    this.defDate = this.config.get<string>('SMS_DEFDATE') ?? '';
    this.isBlink = this.config.get<boolean>('SMS_ISBLINK') ?? false;
    this.isFlash = this.config.get<boolean>('SMS_ISFLASH') ?? false;
    this.timeoutMs = this.config.get<number>('SMS_TIMEOUT_MS') ?? 15_000;
  }

  /** Only Kuwait numbers are deliverable through this gateway. */
  isSupportedCountry(countryCode?: string): boolean {
    return countryCode === KUWAIT_COUNTRY_CODE;
  }

  /**
   * Send a one-time-password SMS. Builds a branded message from the configured
   * OTP brand and delegates to {@link send}.
   */
  sendOtp(
    phoneNo: string,
    countryCode: string | undefined,
    otp: string,
  ): Promise<SmsSendResult> {
    const message =
      `${this.otpBrand}: ${otp} is your verification code. ` +
      `It expires in 5 minutes. Do not share this code with anyone.`;

    return this.send(phoneNo, countryCode, message);
  }

  /**
   * Send an arbitrary SMS to a single recipient. Returns `{ skipped: true }`
   * (without contacting the gateway) for unsupported countries, and
   * `{ ok: false }` for any transport or gateway-level failure.
   */
  async send(
    phoneNo: string,
    countryCode: string | undefined,
    message: string,
  ): Promise<SmsSendResult> {
    if (!this.isSupportedCountry(countryCode)) {
      this.logger.warn(
        `Skipping SMS to "${countryCode ?? '<none>'}" — the gateway only ` +
          `delivers to Kuwait (${KUWAIT_COUNTRY_CODE}).`,
      );

      return { ok: false, skipped: true };
    }

    const recipient = this.toMsisdn(phoneNo, countryCode!);
    const url = this.buildUrl(recipient, message);

    try {
      const response = await fetch(url, {
        method: 'GET',
        signal: AbortSignal.timeout(this.timeoutMs),
      });

      const raw = (await response.text()).trim();

      if (!response.ok) {
        this.logger.error(
          `SMS gateway HTTP ${response.status} for ${recipient}: ${raw}`,
        );

        return { ok: false, skipped: false, raw };
      }

      const ok = this.isSuccessBody(raw);

      if (ok) {
        this.logger.log(`SMS sent to ${recipient} (gateway: ${raw})`);
      } else {
        this.logger.error(`SMS rejected for ${recipient} (gateway: ${raw})`);
      }

      return { ok, skipped: false, raw };
    } catch (err) {
      this.logger.error(
        `SMS send to ${recipient} failed: ${(err as Error).message}`,
      );

      return { ok: false, skipped: false };
    }
  }

  /** Compose the international MSISDN the gateway expects, e.g. `96598000000`. */
  private toMsisdn(phoneNo: string, countryCode: string): string {
    const dialingCode = countryCode.replace(/\D/g, '');
    const national = phoneNo.replace(/\D/g, '');

    return `${dialingCode}${national}`;
  }

  /** Assemble the Http_SendSMS GET URL with all gateway parameters. */
  private buildUrl(recipient: string, message: string): string {
    const params = new URLSearchParams({
      username: this.username,
      password: this.password,
      customerId: this.customerId,
      senderText: this.sender,
      messageBody: message,
      recipientNumbers: recipient,
      defdate: this.defDate,
      isBlink: String(this.isBlink),
      isFlash: String(this.isFlash),
    });

    return `${this.baseUrl}?${params.toString()}`;
  }

  /**
   * The gateway answers with an XML-wrapped string. A positive number is a
   * message id (success); zero/negative numbers and anything non-numeric are
   * failures. We unwrap any `<string>…</string>` envelope before checking.
   */
  private isSuccessBody(body: string): boolean {
    const inner = body.replace(/<[^>]*>/g, '').trim();
    const numeric = Number(inner);

    return Number.isFinite(numeric) && numeric > 0;
  }
}

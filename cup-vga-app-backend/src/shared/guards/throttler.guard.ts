import { ExecutionContext, Injectable } from '@nestjs/common';
import {
  ThrottlerException,
  ThrottlerGuard,
  ThrottlerLimitDetail,
} from '@nestjs/throttler';
import { I18nContext } from 'nestjs-i18n';

@Injectable()
export class I18nThrottlerGuard extends ThrottlerGuard {
  protected throwThrottlingException(
    _context: ExecutionContext,
    _throttlerLimitDetail: ThrottlerLimitDetail,
  ): Promise<void> {
    const message =
      I18nContext.current()?.t('common.TOO_MANY_REQUESTS') ??
      'Too many requests.';
    throw new ThrottlerException(message);
  }
}

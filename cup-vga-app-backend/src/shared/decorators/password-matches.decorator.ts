import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { I18nContext } from 'nestjs-i18n';

@ValidatorConstraint({ name: 'PasswordMatches', async: false })
export class PasswordMatchesConstraint implements ValidatorConstraintInterface {
  validate(confirm: unknown, args: ValidationArguments): boolean {
    const obj = args.object as { password?: string };
    return typeof confirm === 'string' && confirm === obj.password;
  }

  defaultMessage(): string {
    const ctx = I18nContext.current();
    return (
      ctx?.t('validation.PASSWORD_CONFIRM_MISMATCH') ??
      'confirmPassword must match password.'
    );
  }
}

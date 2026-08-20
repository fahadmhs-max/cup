import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export function IsEmailOrPhone(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isEmailOrPhone',
      target: object.constructor,
      propertyName,
      options: {
        message: i18nValidationMessage('validation.IDENTIFIER_REQUIRED'),
        ...validationOptions,
      },
      validator: {
        validate(_value: unknown, args: ValidationArguments) {
          const obj = args.object as { email?: string; phoneNo?: string };
          const hasEmail = !!obj.email;
          const hasPhone = !!obj.phoneNo;
          return hasEmail !== hasPhone;
        },
      },
    });
  };
}

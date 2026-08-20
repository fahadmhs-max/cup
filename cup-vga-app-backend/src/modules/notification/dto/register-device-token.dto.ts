import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { DevicePlatform } from '../enums';

export class RegisterDeviceTokenDto {
  @ApiProperty({ example: 'fcmExampleToken_abc123' })
  @IsString({
    message: i18nValidationMessage('validation.DEVICE_TOKEN_TYPE'),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.DEVICE_TOKEN_REQUIRED'),
  })
  @MaxLength(4096, {
    message: i18nValidationMessage('validation.DEVICE_TOKEN_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  token: string;

  @ApiProperty({ enum: DevicePlatform, example: DevicePlatform.IOS })
  @IsEnum(DevicePlatform, {
    message: i18nValidationMessage('validation.DEVICE_PLATFORM_INVALID'),
  })
  platform: DevicePlatform;
}

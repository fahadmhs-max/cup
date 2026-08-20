import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  Min,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class CreateBannerDto {
  @ApiProperty({ example: 'Summer Sale' })
  @IsString({ message: i18nValidationMessage('validation.BANNER_TITLE_TYPE') })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.BANNER_TITLE_REQUIRED'),
  })
  @MaxLength(120, {
    message: i18nValidationMessage('validation.BANNER_TITLE_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  title: string;

  @ApiProperty({ required: false, example: 'Up to 50% off this weekend.' })
  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.BANNER_DESCRIPTION_TYPE'),
  })
  @MaxLength(300, {
    message: i18nValidationMessage('validation.BANNER_DESCRIPTION_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description?: string;

  @ApiProperty({ example: 'https://cdn.example.com/banners/summer.png' })
  @IsString({ message: i18nValidationMessage('validation.BANNER_IMAGE_TYPE') })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.BANNER_IMAGE_REQUIRED'),
  })
  imageUrl: string;

  @ApiProperty({ required: false, example: 'https://app.cup.com/offers' })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value,
  )
  @IsUrl(
    { require_protocol: true },
    { message: i18nValidationMessage('validation.BANNER_TARGET_URL_INVALID') },
  )
  targetUrl?: string;

  @ApiProperty({
    required: false,
    default: 0,
    description: 'Display order on the customer Trending tab (ascending).',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: i18nValidationMessage('validation.BANNER_ORDER_INVALID') })
  @Min(0, { message: i18nValidationMessage('validation.BANNER_ORDER_INVALID') })
  order?: number;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean({
    message: i18nValidationMessage('validation.BANNER_IS_ACTIVE_TYPE'),
  })
  isActive?: boolean;
}

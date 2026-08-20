import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { HappyHourDto } from './happy-hour.dto';
import { OfferStatus } from '../enums';

export class CreateOfferDto {
  @ApiProperty({ example: 'Weekend Combo Deal' })
  @IsString({
    message: i18nValidationMessage('validation.OFFER_TITLE_TYPE'),
  })
  @MinLength(3, {
    message: i18nValidationMessage('validation.OFFER_TITLE_MIN'),
  })
  @MaxLength(120, {
    message: i18nValidationMessage('validation.OFFER_TITLE_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  title: string;

  @ApiProperty({ example: 'Buy one burger and get a free drink this weekend.' })
  @IsString({
    message: i18nValidationMessage('validation.OFFER_DESCRIPTION_TYPE'),
  })
  @MinLength(10, {
    message: i18nValidationMessage('validation.OFFER_DESCRIPTION_MIN'),
  })
  @MaxLength(1000, {
    message: i18nValidationMessage('validation.OFFER_DESCRIPTION_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description: string;

  @ApiProperty({
    required: false,
    type: [String],
    example: ['https://cdn.example.com/offers/combo.png'],
    description: 'Image URLs. Plain strings for now; S3 integration later.',
  })
  @IsOptional()
  @IsArray({
    message: i18nValidationMessage('validation.OFFER_IMAGES_TYPE'),
  })
  @ArrayMaxSize(10, {
    message: i18nValidationMessage('validation.OFFER_IMAGES_MAX'),
  })
  @IsString({
    each: true,
    message: i18nValidationMessage('validation.OFFER_IMAGE_TYPE'),
  })
  images?: string[];

  @ApiProperty({ example: false })
  @IsBoolean({
    message: i18nValidationMessage('validation.OFFER_IS_FREE_TYPE'),
  })
  isFree: boolean;

  @ApiProperty({
    required: false,
    example: 25,
    description: 'Discount percentage (0-100). Required when isFree is false.',
  })
  @IsOptional()
  @IsNumber(
    {},
    { message: i18nValidationMessage('validation.OFFER_DISCOUNT_TYPE') },
  )
  @Min(0, { message: i18nValidationMessage('validation.OFFER_DISCOUNT_MIN') })
  @Max(100, { message: i18nValidationMessage('validation.OFFER_DISCOUNT_MAX') })
  discount?: number;

  @ApiProperty({ example: '2026-06-01T00:00:00.000Z' })
  @Type(() => Date)
  @IsDate({
    message: i18nValidationMessage('validation.OFFER_START_DATE_INVALID'),
  })
  startDate: Date;

  @ApiProperty({ example: '2026-06-30T23:59:59.000Z' })
  @Type(() => Date)
  @IsDate({
    message: i18nValidationMessage('validation.OFFER_END_DATE_INVALID'),
  })
  endDate: Date;

  @ApiProperty({ type: HappyHourDto })
  @ValidateNested()
  @Type(() => HappyHourDto)
  happyHour: HappyHourDto;

  @ApiProperty({
    required: false,
    enum: OfferStatus,
    default: OfferStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(OfferStatus, {
    message: i18nValidationMessage('validation.OFFER_STATUS_INVALID'),
  })
  status?: OfferStatus;
}

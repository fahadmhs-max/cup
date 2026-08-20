import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEmail,
  IsEnum,
  IsLatitude,
  IsLongitude,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { REGEX } from '../../../shared/constants';
import { PriceTier } from '../enums';
import { OperatingHourDto } from './operating-hour.dto';

export class CreateRestaurantDto {
  @ApiProperty({ example: 'https://cdn.example.com/restaurants/logo.png' })
  @IsUrl(
    { require_protocol: true },
    {
      message: i18nValidationMessage('validation.RESTAURANT_LOGO_URL_INVALID'),
    },
  )
  @MaxLength(2048, {
    message: i18nValidationMessage('validation.RESTAURANT_LOGO_URL_MAX'),
  })
  restaurantLogoUrl: string;

  @ApiProperty({ example: 'Burger Hub' })
  @IsString({
    message: i18nValidationMessage('validation.STORE_NAME_TYPE'),
  })
  @MinLength(2, {
    message: i18nValidationMessage('validation.STORE_NAME_MIN'),
  })
  @MaxLength(120, {
    message: i18nValidationMessage('validation.STORE_NAME_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  storeName: string;

  @ApiProperty({ example: 'Best burgers in town.' })
  @IsString({
    message: i18nValidationMessage('validation.STORE_DESCRIPTION_TYPE'),
  })
  @MinLength(2, {
    message: i18nValidationMessage('validation.STORE_DESCRIPTION_MIN'),
  })
  @MaxLength(1000, {
    message: i18nValidationMessage('validation.STORE_DESCRIPTION_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  storeDescription: string;

  @ApiProperty({ example: '65f8b1c2a1b2c3d4e5f60718' })
  @IsMongoId({
    message: i18nValidationMessage('validation.CATEGORY_ID_INVALID'),
  })
  categoryId: string;

  @ApiProperty({ example: '98000000' })
  @IsString()
  @Matches(REGEX.PHONE_NO, {
    message: i18nValidationMessage('validation.PHONE_INVALID'),
  })
  phoneNumber: string;

  @ApiProperty({ example: '+965' })
  @IsString()
  @Matches(REGEX.COUNTRY_CODE, {
    message: i18nValidationMessage('validation.COUNTRY_CODE_INVALID'),
  })
  countryCode: string;

  @ApiProperty({ example: 'contact@burgerhub.com' })
  @IsEmail({}, { message: i18nValidationMessage('validation.EMAIL_INVALID') })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email: string;

  @ApiProperty({
    required: false,
    example: 'https://maps.google.com/?q=29.3,48.0',
  })
  @IsOptional()
  @IsUrl(
    { require_protocol: true },
    {
      message: i18nValidationMessage('validation.LOCATION_URL_INVALID'),
    },
  )
  @MaxLength(2048, {
    message: i18nValidationMessage('validation.LOCATION_URL_MAX'),
  })
  locationUrl?: string;

  @ApiProperty({ example: 'Block 1, Salmiya, Kuwait' })
  @IsString({
    message: i18nValidationMessage('validation.ADDRESS_TYPE'),
  })
  @MinLength(2, { message: i18nValidationMessage('validation.ADDRESS_MIN') })
  @MaxLength(300, { message: i18nValidationMessage('validation.ADDRESS_MAX') })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  address: string;

  @ApiProperty({
    example: 29.3759,
    description: 'Latitude (WGS84). Stored as a GeoJSON Point for maps/nearby.',
  })
  @Type(() => Number)
  @IsNumber(
    {},
    { message: i18nValidationMessage('validation.LATITUDE_INVALID') },
  )
  @IsLatitude({ message: i18nValidationMessage('validation.LATITUDE_INVALID') })
  latitude: number;

  @ApiProperty({
    example: 47.9774,
    description:
      'Longitude (WGS84). Stored as a GeoJSON Point for maps/nearby.',
  })
  @Type(() => Number)
  @IsNumber(
    {},
    { message: i18nValidationMessage('validation.LONGITUDE_INVALID') },
  )
  @IsLongitude({
    message: i18nValidationMessage('validation.LONGITUDE_INVALID'),
  })
  longitude: number;

  @ApiProperty({
    required: false,
    type: [String],
    example: ['https://cdn.example.com/restaurants/cover-1.png'],
    description: 'Cover/gallery image URLs (max 10).',
  })
  @IsOptional()
  @IsArray({
    message: i18nValidationMessage('validation.COVER_IMAGES_TYPE'),
  })
  @ArrayMaxSize(10, {
    message: i18nValidationMessage('validation.COVER_IMAGES_MAX'),
  })
  @IsString({
    each: true,
    message: i18nValidationMessage('validation.COVER_IMAGE_TYPE'),
  })
  coverImages?: string[];

  @ApiProperty({
    required: false,
    enum: PriceTier,
    example: PriceTier.THREE,
    description: 'Display-only price tier shown on cards.',
  })
  @IsOptional()
  @IsEnum(PriceTier, {
    message: i18nValidationMessage('validation.PRICE_TIER_INVALID'),
  })
  priceTier?: PriceTier;

  @ApiProperty({
    required: false,
    type: [OperatingHourDto],
    description: 'Days the restaurant is open with opening/closing times.',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(7, {
    message: i18nValidationMessage('validation.OPERATING_HOURS_MAX'),
  })
  @ValidateNested({ each: true })
  @Type(() => OperatingHourDto)
  operatingHours?: OperatingHourDto[];

  @ApiProperty({ example: '123456789012' })
  @IsString({
    message: i18nValidationMessage('validation.CIVIL_ID_TYPE'),
  })
  @MinLength(2, { message: i18nValidationMessage('validation.CIVIL_ID_MIN') })
  @MaxLength(50, { message: i18nValidationMessage('validation.CIVIL_ID_MAX') })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  civilId: string;

  @ApiProperty({
    example: 'documents/8f1c2a3b-4d5e-6789-0abc-def012345678.pdf',
    description:
      'S3 object key returned by POST /v1/uploads/document (a legacy full URL is also accepted).',
  })
  @IsString({
    message: i18nValidationMessage('validation.DOCUMENT_URL_INVALID'),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.DOCUMENT_URL_INVALID'),
  })
  @MaxLength(2048, {
    message: i18nValidationMessage('validation.DOCUMENT_URL_MAX'),
  })
  civilIdDocument: string;

  @ApiProperty({ example: 'CL-2024-0001' })
  @IsString({
    message: i18nValidationMessage('validation.COMMERCIAL_LICENSE_TYPE'),
  })
  @MinLength(2, {
    message: i18nValidationMessage('validation.COMMERCIAL_LICENSE_MIN'),
  })
  @MaxLength(80, {
    message: i18nValidationMessage('validation.COMMERCIAL_LICENSE_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  commercialLicense: string;

  @ApiProperty({
    example: 'documents/3a2b1c0d-9e8f-7654-3210-fedcba987654.pdf',
    description:
      'S3 object key returned by POST /v1/uploads/document (a legacy full URL is also accepted).',
  })
  @IsString({
    message: i18nValidationMessage('validation.DOCUMENT_URL_INVALID'),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.DOCUMENT_URL_INVALID'),
  })
  @MaxLength(2048, {
    message: i18nValidationMessage('validation.DOCUMENT_URL_MAX'),
  })
  commercialLicenseDocument: string;

  @ApiProperty({ required: false, example: 'BR-2024-0001' })
  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.BUSINESS_REG_TYPE'),
  })
  @MinLength(2, {
    message: i18nValidationMessage('validation.BUSINESS_REG_MIN'),
  })
  @MaxLength(80, {
    message: i18nValidationMessage('validation.BUSINESS_REG_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  businessRegistrationNumber?: string;

  @ApiProperty({
    required: false,
    example: 'documents/5c4d3e2f-1a0b-9c8d-7e6f-5a4b3c2d1e0f.pdf',
    description:
      'S3 object key returned by POST /v1/uploads/document (a legacy full URL is also accepted).',
  })
  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.DOCUMENT_URL_INVALID'),
  })
  @MaxLength(2048, {
    message: i18nValidationMessage('validation.DOCUMENT_URL_MAX'),
  })
  businessRegistrationNumberDocument?: string;
}

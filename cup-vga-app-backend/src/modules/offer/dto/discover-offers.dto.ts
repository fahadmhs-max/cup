import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsLatitude,
  IsLongitude,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { PaginationDto } from '../../../shared/dto';

export class DiscoverOffersDto extends PaginationDto {
  @ApiProperty({
    required: false,
    example: 'happy hour',
    description: 'Search term matched against offer title and description.',
  })
  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.OFFER_SEARCH_TYPE'),
  })
  @MaxLength(120, {
    message: i18nValidationMessage('validation.OFFER_SEARCH_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  search?: string;

  @ApiProperty({
    required: false,
    example: '65f8b1c2a1b2c3d4e5f60718',
    description: 'Restrict to offers from restaurants in this category.',
  })
  @IsOptional()
  @IsMongoId({
    message: i18nValidationMessage('validation.CATEGORY_ID_INVALID'),
  })
  categoryId?: string;

  @ApiProperty({
    required: false,
    example: 29.3759,
    description:
      'Latitude for nearby search (send together with lng+radiusKm).',
  })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude({ message: i18nValidationMessage('validation.LATITUDE_INVALID') })
  lat?: number;

  @ApiProperty({
    required: false,
    example: 47.9774,
    description:
      'Longitude for nearby search (send together with lat+radiusKm).',
  })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude({
    message: i18nValidationMessage('validation.LONGITUDE_INVALID'),
  })
  lng?: number;

  @ApiProperty({
    required: false,
    example: 5,
    description: 'Search radius in kilometers (used with lat+lng).',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber(
    {},
    { message: i18nValidationMessage('validation.RADIUS_KM_INVALID') },
  )
  @IsPositive({
    message: i18nValidationMessage('validation.RADIUS_KM_INVALID'),
  })
  radiusKm?: number;
}

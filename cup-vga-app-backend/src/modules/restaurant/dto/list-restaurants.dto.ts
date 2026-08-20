import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsLatitude,
  IsLongitude,
  IsMongoId,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { PaginationDto } from '../../../shared/dto';

export class ListRestaurantsDto extends PaginationDto {
  @ApiProperty({
    required: false,
    example: 'burger',
    description:
      'Search term matched against store name, description, address.',
  })
  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.RESTAURANT_SEARCH_TYPE'),
  })
  @MaxLength(120, {
    message: i18nValidationMessage('validation.RESTAURANT_SEARCH_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  search?: string;

  @ApiProperty({
    required: false,
    example: '65f8b1c2a1b2c3d4e5f60718',
    description: 'Filter restaurants by category id.',
  })
  @IsOptional()
  @IsMongoId({
    message: i18nValidationMessage('validation.CATEGORY_ID_INVALID'),
  })
  categoryId?: string;

  @ApiProperty({
    required: false,
    example: 37.785,
    description:
      'Device latitude. When sent with lng, results are sorted nearest-first.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude({ message: i18nValidationMessage('validation.LATITUDE_INVALID') })
  lat?: number;

  @ApiProperty({
    required: false,
    example: -122.405,
    description:
      'Device longitude. When sent with lat, results are sorted nearest-first.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude({
    message: i18nValidationMessage('validation.LONGITUDE_INVALID'),
  })
  lng?: number;
}

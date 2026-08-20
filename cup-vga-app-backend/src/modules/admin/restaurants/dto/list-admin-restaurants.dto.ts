import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { PaginationDto } from '../../../../shared/dto';
import { ApprovalStatusFilter, RestaurantStatusFilter } from '../enums';

export class ListAdminRestaurantsDto extends PaginationDto {
  @ApiProperty({ required: false, description: 'Matches storeName or email.' })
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
    enum: ApprovalStatusFilter,
    default: ApprovalStatusFilter.ALL,
  })
  @IsOptional()
  @IsEnum(ApprovalStatusFilter, {
    message: i18nValidationMessage('validation.APPROVAL_STATUS_INVALID'),
  })
  approvalStatus?: ApprovalStatusFilter = ApprovalStatusFilter.ALL;

  @ApiProperty({
    required: false,
    enum: RestaurantStatusFilter,
    default: RestaurantStatusFilter.ALL,
  })
  @IsOptional()
  @IsEnum(RestaurantStatusFilter, {
    message: i18nValidationMessage(
      'validation.RESTAURANT_STATUS_FILTER_INVALID',
    ),
  })
  status?: RestaurantStatusFilter = RestaurantStatusFilter.ALL;

  @ApiProperty({
    required: false,
    description: 'Category id, or "all".',
    default: 'all',
  })
  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.CATEGORY_ID_INVALID'),
  })
  categoryId?: string = 'all';
}

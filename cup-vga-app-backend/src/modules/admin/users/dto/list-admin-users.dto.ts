import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { PaginationDto } from '../../../../shared/dto';
import { UserStatusFilter, UserVerifiedFilter } from '../enums';

export class ListAdminUsersDto extends PaginationDto {
  @ApiProperty({
    required: false,
    description: 'Matches fullName, email or phoneNo.',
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
    enum: UserStatusFilter,
    default: UserStatusFilter.ALL,
  })
  @IsOptional()
  @IsEnum(UserStatusFilter, {
    message: i18nValidationMessage('validation.USER_STATUS_FILTER_INVALID'),
  })
  status?: UserStatusFilter = UserStatusFilter.ALL;

  @ApiProperty({
    required: false,
    enum: UserVerifiedFilter,
    default: UserVerifiedFilter.ALL,
  })
  @IsOptional()
  @IsEnum(UserVerifiedFilter, {
    message: i18nValidationMessage('validation.USER_VERIFIED_FILTER_INVALID'),
  })
  verified?: UserVerifiedFilter = UserVerifiedFilter.ALL;
}

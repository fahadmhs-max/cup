import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { PaginationDto } from '../../../shared/dto';

export class ListCategoriesDto extends PaginationDto {
  @ApiProperty({ example: 12, default: 12, required: false })
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  limit: number = 12;

  @ApiProperty({ required: false, description: 'Matches the category title.' })
  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.RESTAURANT_SEARCH_TYPE'),
  })
  @MaxLength(120, {
    message: i18nValidationMessage('validation.RESTAURANT_SEARCH_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  search?: string;
}

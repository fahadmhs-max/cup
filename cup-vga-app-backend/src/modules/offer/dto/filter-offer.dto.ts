import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { PaginationDto } from '../../../shared/dto';
import { OfferStatus } from '../enums';

export class FilterOfferDto extends PaginationDto {
  @ApiProperty({
    required: false,
    enum: OfferStatus,
    description: 'Filter offers by status.',
  })
  @IsOptional()
  @IsEnum(OfferStatus, {
    message: i18nValidationMessage('validation.OFFER_STATUS_INVALID'),
  })
  status?: OfferStatus;
}

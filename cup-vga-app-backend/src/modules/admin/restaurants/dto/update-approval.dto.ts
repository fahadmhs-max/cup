import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { RestaurantApprovalStatus } from '../../../restaurant/enums';

export class UpdateApprovalDto {
  @ApiProperty({ enum: RestaurantApprovalStatus })
  @IsEnum(RestaurantApprovalStatus, {
    message: i18nValidationMessage('validation.APPROVAL_STATUS_INVALID'),
  })
  approvalStatus: RestaurantApprovalStatus;

  @ApiProperty({
    required: false,
    description: 'Required when approvalStatus is "rejected".',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, {
    message: i18nValidationMessage('validation.REJECTION_REASON_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  rejectionReason?: string;
}

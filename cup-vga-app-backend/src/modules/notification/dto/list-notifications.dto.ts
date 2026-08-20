import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';
import { PaginationDto } from '../../../shared/dto';

export class ListNotificationsDto extends PaginationDto {
  @ApiProperty({
    example: 20,
    default: 20,
    required: false,
    description: 'Number of notifications to return per page.',
  })
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  limit: number = 20;
}

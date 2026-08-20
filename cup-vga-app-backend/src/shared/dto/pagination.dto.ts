import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional } from 'class-validator';

export class PaginationDto {
  @ApiProperty({
    example: 1,
    default: 1,
    required: false,
    description: 'Page number to paginate on.',
  })
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  page: number = 1;

  @ApiProperty({
    example: 10,
    default: 10,
    required: false,
    description: 'Number of items to limit.',
  })
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  limit: number = 10;
}

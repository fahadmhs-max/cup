import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, Matches } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { REGEX } from '../../../shared/constants';
import { DayOfWeek } from '../enums';

export class OperatingHourDto {
  @ApiProperty({ enum: DayOfWeek, example: DayOfWeek.MONDAY })
  @IsEnum(DayOfWeek, {
    message: i18nValidationMessage('validation.OPERATING_DAY_INVALID'),
  })
  day: DayOfWeek;

  @ApiProperty({ example: '09:00', description: '24-hour HH:mm format.' })
  @IsString()
  @Matches(REGEX.TIME_HHMM, {
    message: i18nValidationMessage('validation.OPERATING_TIME_INVALID'),
  })
  openingTime: string;

  @ApiProperty({ example: '22:00', description: '24-hour HH:mm format.' })
  @IsString()
  @Matches(REGEX.TIME_HHMM, {
    message: i18nValidationMessage('validation.OPERATING_TIME_INVALID'),
  })
  closingTime: string;
}

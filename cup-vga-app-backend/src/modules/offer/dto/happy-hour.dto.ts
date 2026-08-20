import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { REGEX } from '../../../shared/constants';

export class HappyHourDto {
  @ApiProperty({ example: '14:00', description: '24-hour HH:mm format.' })
  @IsString()
  @Matches(REGEX.TIME_HHMM, {
    message: i18nValidationMessage('validation.HAPPY_HOUR_TIME_INVALID'),
  })
  startTime: string;

  @ApiProperty({ example: '17:00', description: '24-hour HH:mm format.' })
  @IsString()
  @Matches(REGEX.TIME_HHMM, {
    message: i18nValidationMessage('validation.HAPPY_HOUR_TIME_INVALID'),
  })
  endTime: string;
}

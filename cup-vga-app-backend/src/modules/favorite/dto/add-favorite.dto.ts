import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class AddFavoriteDto {
  @ApiProperty({ example: '65f8b1c2a1b2c3d4e5f60718' })
  @IsMongoId({
    message: i18nValidationMessage('validation.FAVORITE_RESTAURANT_ID_INVALID'),
  })
  restaurantId: string;
}

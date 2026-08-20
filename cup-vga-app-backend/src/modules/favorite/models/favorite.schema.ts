import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { AbstractDocument } from '../../database';
import { UserDocument } from '../../user/models/user.schema';
import { RestaurantDocument } from '../../restaurant/models/restaurant.schema';

@Schema({ timestamps: true, versionKey: false })
export class FavoriteDocument extends AbstractDocument {
  @Prop({
    type: Types.ObjectId,
    ref: UserDocument.name,
    required: true,
    index: true,
  })
  userId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: RestaurantDocument.name,
    required: true,
    index: true,
  })
  restaurantId: Types.ObjectId;
}

export const FavoriteSchema = SchemaFactory.createForClass(FavoriteDocument);

FavoriteSchema.index({ userId: 1, restaurantId: 1 }, { unique: true });

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { AbstractDocument } from '../../database';
import { RestaurantDocument } from '../../restaurant/models/restaurant.schema';
import { HappyHour, HappyHourSchema } from './happy-hour.schema';
import { OfferStatus } from '../enums';

@Schema({ timestamps: true, versionKey: false })
export class OfferDocument extends AbstractDocument {
  @Prop({
    type: Types.ObjectId,
    ref: RestaurantDocument.name,
    required: true,
    index: true,
  })
  restaurantId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, trim: true })
  description: string;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ required: true, default: false })
  isFree: boolean;

  @Prop({ type: Number, required: false, default: null, min: 0, max: 100 })
  discount?: number | null;

  @Prop({ required: true })
  startDate: Date;

  @Prop({ required: true })
  endDate: Date;

  @Prop({ type: HappyHourSchema, required: true })
  happyHour: HappyHour;

  @Prop({
    required: true,
    enum: Object.values(OfferStatus),
    default: OfferStatus.ACTIVE,
  })
  status: OfferStatus;
}

export const OfferSchema = SchemaFactory.createForClass(OfferDocument);

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { DayOfWeek } from '../enums';

@Schema({ _id: false, versionKey: false })
export class OperatingHour {
  @Prop({ required: true, enum: Object.values(DayOfWeek) })
  day: DayOfWeek;

  @Prop({ required: true, trim: true })
  openingTime: string;

  @Prop({ required: true, trim: true })
  closingTime: string;
}

export const OperatingHourSchema = SchemaFactory.createForClass(OperatingHour);

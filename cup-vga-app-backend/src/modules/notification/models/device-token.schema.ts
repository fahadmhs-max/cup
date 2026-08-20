import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { AbstractDocument } from '../../database';
import { UserDocument } from '../../user/models/user.schema';
import { DevicePlatform } from '../enums';

@Schema({ timestamps: true, versionKey: false })
export class DeviceTokenDocument extends AbstractDocument {
  @Prop({
    type: Types.ObjectId,
    ref: UserDocument.name,
    required: true,
    index: true,
  })
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true, unique: true })
  token: string;

  @Prop({ required: true, enum: Object.values(DevicePlatform) })
  platform: DevicePlatform;
}

export const DeviceTokenSchema =
  SchemaFactory.createForClass(DeviceTokenDocument);

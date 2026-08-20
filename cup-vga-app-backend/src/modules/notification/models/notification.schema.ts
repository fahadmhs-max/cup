import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { AbstractDocument } from '../../database';
import { UserDocument } from '../../user/models/user.schema';
import { NotificationType } from '../enums';

@Schema({ timestamps: true, versionKey: false })
export class NotificationDocument extends AbstractDocument {
  @Prop({
    type: Types.ObjectId,
    ref: UserDocument.name,
    required: true,
    index: true,
  })
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, trim: true })
  body: string;

  @Prop({ required: true, trim: true, default: NotificationType.SYSTEM })
  type: string;

  @Prop({ default: false })
  isRead: boolean;
}

export const NotificationSchema =
  SchemaFactory.createForClass(NotificationDocument);

NotificationSchema.index({ userId: 1, createdAt: -1 });

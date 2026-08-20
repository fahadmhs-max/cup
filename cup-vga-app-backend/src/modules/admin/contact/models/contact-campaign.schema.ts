import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { AbstractDocument } from '../../../database';
import { UserDocument } from '../../../user/models/user.schema';
import { ContactAudience } from '../enums';

@Schema({ timestamps: true, versionKey: false })
export class ContactCampaignDocument extends AbstractDocument {
  @Prop({ required: true, trim: true })
  subject: string;

  @Prop({ required: true, trim: true })
  body: string;

  @Prop({ required: true, enum: Object.values(ContactAudience) })
  audience: ContactAudience;

  @Prop({ type: [Types.ObjectId], ref: UserDocument.name, default: [] })
  userIds: Types.ObjectId[];

  @Prop({ required: true, default: 0 })
  recipientCount: number;
}

export const ContactCampaignSchema = SchemaFactory.createForClass(
  ContactCampaignDocument,
);

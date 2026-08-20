import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AbstractDocument } from '../../../database';
import { AdminLanguage } from '../enums';

@Schema({ timestamps: true, versionKey: false })
export class AdminDocument extends AbstractDocument {
  @Prop({ required: true, trim: true })
  fullName: string;

  @Prop({ required: true, lowercase: true, trim: true, unique: true })
  email: string;

  @Prop({ required: true, select: false })
  password: string;

  @Prop({ required: false, trim: true })
  profilePicture?: string;

  @Prop({
    required: true,
    enum: Object.values(AdminLanguage),
    default: AdminLanguage.EN,
  })
  language: AdminLanguage;

  @Prop({ required: false, select: false })
  refreshTokenHash?: string;

  @Prop({ required: true, default: 'admin' })
  role: string;
}

export const AdminSchema = SchemaFactory.createForClass(AdminDocument);

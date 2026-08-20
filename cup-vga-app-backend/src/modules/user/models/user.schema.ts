import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AbstractDocument } from '../../database';

@Schema({ timestamps: true, versionKey: false })
export class UserDocument extends AbstractDocument {
  @Prop({ required: true, trim: true })
  fullName: string;

  @Prop({
    required: false,
    lowercase: true,
    trim: true,
    sparse: true,
    unique: true,
  })
  email?: string;

  @Prop({ required: false, trim: true })
  phoneNo?: string;

  @Prop({ required: false, trim: true })
  countryCode?: string;

  @Prop({ required: false, trim: true })
  profilePicture?: string;

  @Prop({ required: false, select: false })
  password?: string;

  @Prop({ default: false })
  isVerified: boolean;

  @Prop({ default: true, index: true })
  isActive: boolean;

  @Prop({ default: true })
  notificationsEnabled: boolean;

  @Prop({ required: false, select: false })
  refreshTokenHash?: string;
}

export const UserSchema = SchemaFactory.createForClass(UserDocument);

UserSchema.index(
  { phoneNo: 1, countryCode: 1 },
  {
    unique: true,
    partialFilterExpression: {
      phoneNo: { $type: 'string' },
      countryCode: { $type: 'string' },
    },
  },
);

// Admin lists sort by newest first; overview counts users created per period.
UserSchema.index({ createdAt: -1 });

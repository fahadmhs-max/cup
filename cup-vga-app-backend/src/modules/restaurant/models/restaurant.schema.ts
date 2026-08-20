import { Prop, raw, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { AbstractDocument } from '../../database';
import { CategoryDocument } from '../../category/models/category.schema';
import { UserDocument } from '../../user/models/user.schema';
import { OperatingHour, OperatingHourSchema } from './operating-hour.schema';
import {
  PriceTier,
  RestaurantApprovalStatus,
  RestaurantStatus,
} from '../enums';

export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number];
}

@Schema({ timestamps: true, versionKey: false })
export class RestaurantDocument extends AbstractDocument {
  @Prop({
    type: Types.ObjectId,
    ref: UserDocument.name,
    required: true,
    unique: true,
  })
  ownerId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  restaurantLogoUrl: string;

  @Prop({ required: true, trim: true })
  storeName: string;

  @Prop({ required: true, trim: true })
  storeDescription: string;

  @Prop({ type: Types.ObjectId, ref: CategoryDocument.name, required: true })
  categoryId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  phoneNumber: string;

  @Prop({ required: true, trim: true })
  countryCode: string;

  @Prop({ required: true, trim: true, lowercase: true })
  email: string;

  @Prop({ required: false, trim: true })
  locationUrl?: string;

  @Prop(
    raw({
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: undefined },
    }),
  )
  location?: GeoPoint;

  @Prop({ type: [String], default: [] })
  coverImages: string[];

  @Prop({ required: false, trim: true, enum: Object.values(PriceTier) })
  priceTier?: PriceTier;

  @Prop({ required: true, trim: true })
  address: string;

  @Prop({ type: [OperatingHourSchema], default: [] })
  operatingHours: OperatingHour[];

  @Prop({ required: true, trim: true })
  civilId: string;

  @Prop({ required: true, trim: true })
  civilIdDocument: string;

  @Prop({ required: true, trim: true })
  commercialLicense: string;

  @Prop({ required: true, trim: true })
  commercialLicenseDocument: string;

  @Prop({ required: false, trim: true })
  businessRegistrationNumber?: string;

  @Prop({ required: false, trim: true })
  businessRegistrationNumberDocument?: string;

  @Prop({ default: false })
  isApproved: boolean;

  @Prop({
    required: true,
    enum: Object.values(RestaurantApprovalStatus),
    default: RestaurantApprovalStatus.PENDING,
    index: true,
  })
  approvalStatus: RestaurantApprovalStatus;

  @Prop({ required: false, trim: true })
  rejectionReason?: string;

  @Prop({
    required: true,
    enum: Object.values(RestaurantStatus),
    default: RestaurantStatus.ACTIVE,
  })
  status: RestaurantStatus;
}

export const RestaurantSchema =
  SchemaFactory.createForClass(RestaurantDocument);

RestaurantSchema.index({ status: 1, isApproved: 1, categoryId: 1 });
RestaurantSchema.index({ createdAt: -1 });
RestaurantSchema.index({ location: '2dsphere' });

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AbstractDocument } from '../../../database';

@Schema({ timestamps: true, versionKey: false })
export class BannerDocument extends AbstractDocument {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: false, trim: true })
  description?: string;

  @Prop({ required: true, trim: true })
  imageUrl: string;

  @Prop({ required: false, trim: true })
  targetUrl?: string;

  @Prop({ default: 0, index: true })
  order: number;

  @Prop({ default: true, index: true })
  isActive: boolean;
}

export const BannerSchema = SchemaFactory.createForClass(BannerDocument);

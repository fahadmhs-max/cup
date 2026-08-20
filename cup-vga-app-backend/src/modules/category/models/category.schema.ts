import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AbstractDocument } from '../../database';

@Schema({ timestamps: true, versionKey: false })
export class CategoryDocument extends AbstractDocument {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, trim: true })
  logoUrl: string;
}

export const CategorySchema = SchemaFactory.createForClass(CategoryDocument);

CategorySchema.index({ title: 1 }, { unique: true });

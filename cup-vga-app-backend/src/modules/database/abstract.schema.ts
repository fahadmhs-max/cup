import { Schema } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema()
export class AbstractDocument {
  declare _id: Types.ObjectId;
  declare createdAt: Date;
  declare updatedAt: Date;
}

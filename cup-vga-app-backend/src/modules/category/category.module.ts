import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database';
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { CategoryDocument, CategorySchema } from './models/category.schema';

@Module({
  imports: [
    DatabaseModule.forFeature([
      { name: CategoryDocument.name, schema: CategorySchema },
    ]),
  ],
  controllers: [CategoryController],
  providers: [CategoryService],
  exports: [CategoryService],
})
export class CategoryModule {}

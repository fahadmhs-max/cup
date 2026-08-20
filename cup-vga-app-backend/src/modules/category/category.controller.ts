import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CategoryService } from './category.service';
import { CreateCategoryDto, ListCategoriesDto, UpdateCategoryDto } from './dto';
import { Public } from '../auth/decorators';
import { UserOrAdminAccessGuard } from '../../shared/guards';
import { AdminAuth } from '../admin/common';

@ApiTags('Categories')
@Controller({ path: 'categories', version: '1' })
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  // ---- Reads: any authenticated customer OR admin ----

  @Get()
  @Public()
  @UseGuards(UserOrAdminAccessGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List categories (paginated, search).' })
  findAll(@Query() dto: ListCategoriesDto) {
    return this.categoryService.findAll(dto);
  }

  @Get(':id')
  @Public()
  @UseGuards(UserOrAdminAccessGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get a category by id.' })
  findOne(@Param('id') id: string) {
    return this.categoryService.findOneById(id);
  }

  // ---- Writes: admins only ----

  @Post()
  @AdminAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a category (admin).' })
  create(@Body() dto: CreateCategoryDto) {
    return this.categoryService.create(dto);
  }

  @Patch(':id')
  @AdminAuth()
  @ApiOperation({ summary: 'Update a category by id (admin).' })
  update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.categoryService.update(id, dto);
  }

  @Delete(':id')
  @AdminAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a category by id (admin).' })
  remove(@Param('id') id: string) {
    return this.categoryService.remove(id);
  }
}

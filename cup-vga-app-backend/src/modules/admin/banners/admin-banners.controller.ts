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
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminBannersService } from './admin-banners.service';
import { CreateBannerDto, UpdateBannerDto } from './dto';
import { AdminAuth } from '../common';

@ApiTags('Admin Banners')
@AdminAuth()
@Controller({ path: 'admin/banners', version: '1' })
export class AdminBannersController {
  constructor(private readonly adminBannersService: AdminBannersService) {}

  @Get()
  @ApiOperation({ summary: 'List all banners (array).' })
  findAll() {
    return this.adminBannersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a banner by id.' })
  findOne(@Param('id') id: string) {
    return this.adminBannersService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a banner (max 3 active).' })
  create(@Body() dto: CreateBannerDto) {
    return this.adminBannersService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a banner (max 3 active).' })
  update(@Param('id') id: string, @Body() dto: UpdateBannerDto) {
    return this.adminBannersService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a banner.' })
  remove(@Param('id') id: string) {
    return this.adminBannersService.remove(id);
  }
}

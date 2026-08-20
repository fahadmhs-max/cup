import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators';
import { AdminBannersService } from '../admin/banners/admin-banners.service';

@ApiTags('Banners')
@Controller({ path: 'banners', version: '1' })
export class BannerController {
  constructor(private readonly bannersService: AdminBannersService) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'List active banners (Trending tab), ordered ascending.',
  })
  async findAll() {
    const data = await this.bannersService.findActivePublic();
    return { data };
  }
}

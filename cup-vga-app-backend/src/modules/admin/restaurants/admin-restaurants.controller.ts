import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminRestaurantsService } from './admin-restaurants.service';
import { ListAdminRestaurantsDto, UpdateApprovalDto } from './dto';
import { AdminAuth } from '../common';

@ApiTags('Admin Restaurants')
@AdminAuth()
@Controller({ path: 'admin/restaurants', version: '1' })
export class AdminRestaurantsController {
  constructor(
    private readonly adminRestaurantsService: AdminRestaurantsService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'List restaurants (paginated, search, approval/status/category).',
  })
  findAll(@Query() dto: ListAdminRestaurantsDto) {
    return this.adminRestaurantsService.list(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get restaurant detail (with offers).' })
  findOne(@Param('id') id: string) {
    return this.adminRestaurantsService.getById(id);
  }

  @Patch(':id/approval')
  @ApiOperation({ summary: 'Approve / reject a restaurant.' })
  setApproval(@Param('id') id: string, @Body() dto: UpdateApprovalDto) {
    return this.adminRestaurantsService.setApproval(id, dto);
  }
}

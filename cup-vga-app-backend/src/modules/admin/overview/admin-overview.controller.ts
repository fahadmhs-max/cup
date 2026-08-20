import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminOverviewService } from './admin-overview.service';
import { AdminAuth } from '../common';

@ApiTags('Admin Overview')
@AdminAuth()
@Controller({ path: 'admin/overview', version: '1' })
export class AdminOverviewController {
  constructor(private readonly adminOverviewService: AdminOverviewService) {}

  @Get()
  @ApiOperation({
    summary: 'Dashboard stats, recent activity and weekly chart.',
  })
  getOverview() {
    return this.adminOverviewService.getOverview();
  }
}

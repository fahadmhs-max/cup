import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminUsersService } from './admin-users.service';
import { ListAdminUsersDto, ToggleUserStatusDto } from './dto';
import { AdminAuth } from '../common';

@ApiTags('Admin Users')
@AdminAuth()
@Controller({ path: 'admin/users', version: '1' })
export class AdminUsersController {
  constructor(private readonly adminUsersService: AdminUsersService) {}

  @Get()
  @ApiOperation({ summary: 'List app users (paginated, search, filters).' })
  findAll(@Query() dto: ListAdminUsersDto) {
    return this.adminUsersService.list(dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Enable/disable a user (toggle or explicit).' })
  setStatus(@Param('id') id: string, @Body() dto: ToggleUserStatusDto) {
    return this.adminUsersService.setStatus(id, dto);
  }
}

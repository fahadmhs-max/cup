import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminContactService } from './admin-contact.service';
import { CreateCampaignDto } from './dto';
import { AdminAuth } from '../common';

@ApiTags('Admin Contact')
@AdminAuth()
@Controller({ path: 'admin/contact', version: '1' })
export class AdminContactController {
  constructor(private readonly adminContactService: AdminContactService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send an email campaign to users.' })
  send(@Body() dto: CreateCampaignDto) {
    return this.adminContactService.send(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Campaign history (most recent first).' })
  history() {
    return this.adminContactService.history();
  }
}

import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Public } from '../../../auth/decorators';
import { AdminAccessTokenGuard } from '../guards';

export const AdminAuth = () =>
  applyDecorators(Public(), UseGuards(AdminAccessTokenGuard), ApiBearerAuth());

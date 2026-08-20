import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentAdmin = createParamDecorator(
  <T = unknown>(_data: unknown, ctx: ExecutionContext): T => {
    const request = ctx.switchToHttp().getRequest<{ user: T }>();
    return request.user;
  },
);

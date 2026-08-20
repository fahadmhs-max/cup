import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import type { LoggerService } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { I18nContext, I18nValidationException } from 'nestjs-i18n';
import { Request, Response } from 'express';
import { Error as MongooseError } from 'mongoose';
import type { ValidationError } from 'class-validator';

interface ErrorResponseBody {
  statusCode: number;
  message: string | string[];
  error: string;
  path: string;
  timestamp: string;
  requestId?: string;
}

function isDuplicateKeyError(
  e: unknown,
): e is { code: number; keyValue?: Record<string, unknown> } {
  return (
    typeof e === 'object' &&
    e !== null &&
    (e as { name?: string }).name === 'MongoServerError' &&
    (e as { code?: number }).code === 11000
  );
}

function t(key: string, args?: Record<string, unknown>): string {
  return I18nContext.current()?.t(key, { args }) ?? key;
}

function flattenValidationErrors(errors: ValidationError[]): string[] {
  const out: string[] = [];
  const walk = (list: ValidationError[]) => {
    for (const err of list) {
      if (err.constraints) {
        out.push(...Object.values(err.constraints));
      }
      if (err.children?.length) walk(err.children);
    }
  };
  walk(errors);
  return out;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request & { id?: string }>();
    const response = ctx.getResponse<Response>();

    const { status, message, error } = this.normalize(exception);

    const body: ErrorResponseBody = {
      statusCode: status,
      message,
      error,
      path: request.url,
      timestamp: new Date().toISOString(),
      requestId: request.id,
    };

    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.url} → ${status}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    } else {
      this.logger.warn(
        `${request.method} ${request.url} → ${status}: ${
          Array.isArray(message) ? message.join('; ') : message
        }`,
      );
    }

    response.status(status).json(body);
  }

  private normalize(exception: unknown): {
    status: number;
    message: string | string[];
    error: string;
  } {
    if (exception instanceof I18nValidationException) {
      return {
        status: HttpStatus.BAD_REQUEST,
        message: flattenValidationErrors(exception.errors),
        error: 'ValidationError',
      };
    }

    if (exception instanceof HttpException) {
      const res = exception.getResponse();
      const status = exception.getStatus();

      if (typeof res === 'string') {
        return { status, message: res, error: exception.name };
      }

      const obj = res as { message?: string | string[]; error?: string };

      return {
        status,
        message: obj.message ?? exception.message,
        error: obj.error ?? exception.name,
      };
    }

    if (isDuplicateKeyError(exception)) {
      const field = Object.keys(exception.keyValue ?? {}).join(', ') || 'field';

      return {
        status: HttpStatus.CONFLICT,
        message: t('common.DUPLICATE_VALUE', { field }),
        error: 'ConflictError',
      };
    }

    if (exception instanceof MongooseError.ValidationError) {
      return {
        status: HttpStatus.BAD_REQUEST,
        message: Object.values(exception.errors).map((e) => e.message),
        error: 'ValidationError',
      };
    }

    if (exception instanceof MongooseError.CastError) {
      return {
        status: HttpStatus.BAD_REQUEST,
        message: t('common.INVALID_FIELD', {
          field: exception.path,
          value: String(exception.value),
        }),
        error: 'CastError',
      };
    }

    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: t('common.INTERNAL_SERVER_ERROR'),
      error: 'InternalServerError',
    };
  }
}

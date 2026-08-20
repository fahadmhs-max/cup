import { hostname } from 'os';
import { ClsServiceManager } from 'nestjs-cls';
import { ConfigService } from '@nestjs/config';
import { utilities as nestWinstonUtils } from 'nest-winston';
import { format, transport, transports } from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import type { WinstonModuleOptions } from 'nest-winston';

const SENSITIVE_KEYS = [
  'password',
  'newpassword',
  'oldpassword',
  'confirmpassword',
  'token',
  'accesstoken',
  'refreshtoken',
  'verificationtoken',
  'authorization',
  'cookie',
  'secret',
  'otp',
];

const redact = format((info) => {
  const mask = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(mask);
    if (value && typeof value === 'object') {
      const out: Record<string, unknown> = {};
      for (const [key, val] of Object.entries(
        value as Record<string, unknown>,
      )) {
        out[key] = SENSITIVE_KEYS.includes(key.toLowerCase())
          ? '[REDACTED]'
          : mask(val);
      }
      return out;
    }
    return value;
  };
  return mask(info) as typeof info;
});

const withRequestContext = format((info) => {
  try {
    const cls = ClsServiceManager.getClsService();
    if (cls.isActive()) {
      const requestId = cls.get<string>('requestId');
      const userId = cls.get<string>('userId');
      if (requestId) info.requestId = requestId;
      if (userId) info.userId = userId;
    }
  } catch {
    // CLS not initialised yet (eg. during bootstrap) — skip silently
  }
  return info;
});

const baseFormat = format.combine(
  format.timestamp(),
  format.errors({ stack: true }),
  format.splat(),
  withRequestContext(),
  redact(),
);

const jsonFormat = format.combine(
  baseFormat,
  format.json({ deterministic: false }),
);

const prettyFormat = format.combine(
  baseFormat,
  format.ms(),
  nestWinstonUtils.format.nestLike('Cup', {
    colors: true,
    prettyPrint: true,
    processId: true,
  }),
);

export const buildLoggerOptions = (
  configService: ConfigService,
): WinstonModuleOptions => {
  const env = configService.get<string>('NODE_ENV') ?? 'development';
  const level =
    configService.get<string>('LOG_LEVEL') ??
    (env === 'production' ? 'info' : 'debug');
  const isProd = env === 'production';

  const list: transport[] = [
    new transports.Console({
      handleExceptions: true,
      handleRejections: true,
      format: isProd ? jsonFormat : prettyFormat,
    }),
  ];

  if (isProd) {
    list.push(
      new DailyRotateFile({
        dirname: 'logs',
        filename: 'app-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxSize: '20m',
        maxFiles: '14d',
        level,
        format: jsonFormat,
      }),
      new DailyRotateFile({
        dirname: 'logs',
        filename: 'error-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxSize: '20m',
        maxFiles: '30d',
        level: 'error',
        format: jsonFormat,
        handleExceptions: true,
        handleRejections: true,
      }),
    );
  }

  return {
    level,
    defaultMeta: {
      service: 'cup-backend',
      env,
      host: hostname(),
      pid: process.pid,
    },
    exitOnError: false,
    transports: list,
  };
};

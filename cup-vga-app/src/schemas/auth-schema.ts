import { z } from 'zod';
import { TFunction } from 'i18next';

const kuwaitLocalPhoneRegex = /^[569]\d{7}$/;
const emailRegex = /\S+@\S+\.\S+/;

export const createLoginSchema = (t: TFunction) =>
  z
    .object({
      loginType: z.enum(['email', 'phone']),
      email: z.string().optional(),
      phone: z.string().optional(),
      password: z.string().min(1, t('validation.passwordRequired')),
    })
    .superRefine((data, ctx) => {
      if (data.loginType === 'email') {
        if (!data.email) {
          ctx.addIssue({
            path: ['email'],
            message: t('validation.emailRequired'),
            code: 'custom',
          });
        } else if (!emailRegex.test(data.email)) {
          ctx.addIssue({
            path: ['email'],
            message: t('validation.emailInvalid'),
            code: 'custom',
          });
        }
      }
      if (data.loginType === 'phone') {
        if (!data.phone) {
          ctx.addIssue({
            path: ['phone'],
            message: t('validation.phoneRequired'),
            code: 'custom',
          });
        } else if (!kuwaitLocalPhoneRegex.test(data.phone)) {
          ctx.addIssue({
            path: ['phone'],
            message: t('validation.phoneInvalidKuwait'),
            code: 'custom',
          });
        }
      }
    });

export const createRegisterSchema = (t: TFunction) =>
  z
    .object({
      registerType: z.enum(['email', 'phone']),
      fullName: z.string().min(1, t('validation.fullNameRequired')),
      email: z.string().optional(),
      phone: z.string().optional(),
    })
    .superRefine((data, ctx) => {
      if (data.registerType === 'email') {
        if (!data.email) {
          ctx.addIssue({
            path: ['email'],
            message: t('validation.emailRequired'),
            code: 'custom',
          });
        } else if (!emailRegex.test(data.email)) {
          ctx.addIssue({
            path: ['email'],
            message: t('validation.emailInvalid'),
            code: 'custom',
          });
        }
      }

      if (data.registerType === 'phone') {
        if (!data.phone) {
          ctx.addIssue({
            path: ['phone'],
            message: t('validation.phoneRequired'),
            code: 'custom',
          });
        } else if (!kuwaitLocalPhoneRegex.test(data.phone)) {
          ctx.addIssue({
            path: ['phone'],
            message: t('validation.phoneInvalidKuwait'),
            code: 'custom',
          });
        }
      }
    });

export const createResetSchema = (t: TFunction) =>
  z
    .object({
      type: z.enum(['email', 'phone']),
      email: z.string().optional(),
      phone: z.string().optional(),
    })
    .superRefine((data, ctx) => {
      if (data.type === 'email') {
        if (!data.email) {
          ctx.addIssue({
            path: ['email'],
            message: t('validation.emailRequired'),
            code: 'custom',
          });
        } else if (!emailRegex.test(data.email)) {
          ctx.addIssue({
            path: ['email'],
            message: t('validation.emailInvalid'),
            code: 'custom',
          });
        }
      }

      if (data.type === 'phone') {
        if (!data.phone) {
          ctx.addIssue({
            path: ['phone'],
            message: t('validation.phoneRequired'),
            code: 'custom',
          });
        } else if (!kuwaitLocalPhoneRegex.test(data.phone)) {
          ctx.addIssue({
            path: ['phone'],
            message: t('validation.phoneInvalidKuwait'),
            code: 'custom',
          });
        }
      }
    });

export const createSetPasswordSchema = (t: TFunction) =>
  z
    .object({
      newPassword: z
        .string()
        .min(8, t('validation.passwordMinLength'))
        .regex(/[A-Z]/, t('validation.passwordUppercase'))
        .regex(/[a-z]/, t('validation.passwordLowercase'))
        .regex(/[0-9]/, t('validation.passwordNumber'))
        .regex(/[^A-Za-z0-9]/, t('validation.passwordSpecial')),

      confirmPassword: z
        .string()
        .min(1, t('validation.confirmPasswordRequired')),
    })
    .refine(data => data.newPassword === data.confirmPassword, {
      message: t('validation.passwordsMismatch'),
      path: ['confirmPassword'],
    });

export const createProfileSchema = (t: TFunction) =>
  z.object({
    fullName: z.string().min(3, t('validation.fullNameRequired')),
    phone: z
      .string()
      .trim()
      .refine(val => kuwaitLocalPhoneRegex.test(val), {
        message: t('validation.phoneInvalidKuwaitDetailed'),
      }),
  });

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;
export type RegisterFormValues = z.infer<
  ReturnType<typeof createRegisterSchema>
>;
export type ResetFormValues = z.infer<ReturnType<typeof createResetSchema>>;
export type SetPasswordFormValues = z.infer<
  ReturnType<typeof createSetPasswordSchema>
>;
export type ProfileFormValues = z.infer<ReturnType<typeof createProfileSchema>>;

import { z } from 'zod';
import { TFunction } from 'i18next';

export const createStoreBasicInfoSchema = (t: TFunction) =>
  z.object({
    storeName: z
      .string()
      .trim()
      .min(1, t('validation.storeNameRequired'))
      .min(2, t('validation.storeNameMinLength')),
    storeDescription: z
      .string()
      .trim()
      .min(1, t('validation.storeDescriptionRequired'))
      .min(10, t('validation.descriptionMinLength')),
    category: z.string().min(1, t('validation.categoryRequired')),
    priceTier: z.enum(['$', '$$', '$$$', '$$$$']).optional().or(z.literal('')),
    phoneNumber: z
      .string()
      .min(1, t('validation.phoneRequired'))
      .regex(/^[0-9]+$/, t('validation.phoneDigitsOnly'))
      .min(7, t('validation.phoneValid')),
    email: z.email(t('validation.emailInvalid')),
  });

const scheduleEntrySchema = z.object({
  openingTime: z.date().optional(),
  closingTime: z.date().optional(),
});

export const createStoreLocationSchema = (t: TFunction) =>
  z
    .object({
      location: z
        .url({ error: t('validation.locationUrlInvalid') })
        .optional()
        .or(z.literal('')),
      address: z
        .string()
        .trim()
        .min(1, t('validation.addressRequired'))
        .min(5, t('validation.addressMinLength')),
      daysOpen: z.array(z.string()).optional(),
      schedule: z.record(z.string(), scheduleEntrySchema).optional(),
    })
    .superRefine((data, ctx) => {
      (data.daysOpen ?? []).forEach(day => {
        const entry = data.schedule?.[day];

        if (!entry?.openingTime) {
          ctx.addIssue({
            code: 'custom',
            message: t('validation.openingTimeRequired'),
            path: ['schedule', day, 'openingTime'],
          });
        }

        if (!entry?.closingTime) {
          ctx.addIssue({
            code: 'custom',
            message: t('validation.closingTimeRequired'),
            path: ['schedule', day, 'closingTime'],
          });
        }

        if (
          entry?.openingTime &&
          entry?.closingTime &&
          entry.closingTime.getTime() <= entry.openingTime.getTime()
        ) {
          ctx.addIssue({
            code: 'custom',
            message: t('validation.closingTimeAfterOpening'),
            path: ['schedule', day, 'closingTime'],
          });
        }
      });
    });

export const createStoreVerificationSchema = (t: TFunction) =>
  z.object({
    civilId: z
      .string()
      .trim()
      .min(1, t('validation.civilIdRequired'))
      .regex(/^[0-9]+$/, t('validation.civilIdDigitsOnly')),
    commercialLicense: z
      .string()
      .trim()
      .min(1, t('validation.commercialLicenseRequired')),
    businessRegistrationNumber: z.string().trim().optional(),
  });

export const createAddOfferSchema = (t: TFunction) =>
  z
    .object({
      title: z
        .string()
        .trim()
        .min(1, t('validation.offerTitleRequired'))
        .min(3, t('validation.titleMinLength')),
      description: z
        .string()
        .trim()
        .min(1, t('validation.descriptionRequired'))
        .min(10, t('validation.descriptionMinLength')),
      isFree: z.boolean(),
      discount: z.string().trim().optional(),
      startDate: z.date({ error: t('validation.startDateRequired') }),
      endDate: z.date({ error: t('validation.endDateRequired') }),
      startTime: z.date({ error: t('validation.startTimeRequired') }),
      endTime: z.date({ error: t('validation.endTimeRequired') }),
      status: z.string().min(1, t('validation.statusRequired')),
    })
    .refine(
      data =>
        data.isFree || (!!data.discount && data.discount.trim().length > 0),
      {
        message: t('validation.discountRequired'),
        path: ['discount'],
      },
    )
    .refine(data => data.endDate.getTime() >= data.startDate.getTime(), {
      message: t('validation.endDateAfterStart'),
      path: ['endDate'],
    });

export type CreateStoreBasicInfoFormValues = z.infer<
  ReturnType<typeof createStoreBasicInfoSchema>
>;
export type StoreLocationFormValues = z.infer<
  ReturnType<typeof createStoreLocationSchema>
>;
export type StoreVerificationFormValues = z.infer<
  ReturnType<typeof createStoreVerificationSchema>
>;
export type AddOfferFormValues = z.infer<
  ReturnType<typeof createAddOfferSchema>
>;

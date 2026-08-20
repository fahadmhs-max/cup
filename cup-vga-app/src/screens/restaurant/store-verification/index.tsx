import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import {
  PickedFile,
  RootStackParamsList,
  ScreenNavigationProps,
} from '../../../types';
import CommonHeader from '../../../components/common-header';
import PrimaryButton from '../../../components/primary-button';
import {
  StoreVerificationFormValues,
  createStoreVerificationSchema,
} from '../../../schemas/store-schema';
import DocumentAttachmentField from '../../../components/document-attached-field';
import { useAppDispatch } from '../../../store/hooks';
import { setApplicationStatus } from '../../../store/slices/store-slice';
import {
  useCreateRestaurant,
  useMyRestaurant,
  useUpdateRestaurant,
} from '../../../features/restaurants/restaurants.hooks';
import {
  useUploadImage,
  useUploadDocument,
} from '../../../features/uploads/uploads.hooks';
import {
  CreateRestaurantDto,
  UpdateRestaurantDto,
} from '../../../features/restaurants/restaurants.types';
import { parseApiError } from '../../../api/parseApiError';
import { toast } from '../../../helpers/toast';
import { env } from '../../../config/env';
import { isRemoteUri } from '../../../features/uploads/upload.helpers';

// Documents are persisted as S3 keys (e.g. `documents/<id>.pdf`); already-absolute
// URLs are used as-is, bare keys resolve against the asset bucket.
const resolveDocUrl = (value?: string): string | undefined => {
  if (!value) return undefined;
  return isRemoteUri(value)
    ? value
    : `${env.ASSET_BASE_URL}/${value.replace(/^\/+/, '')}`;
};

const StoreVerificationScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const { params } =
    useRoute<RouteProp<RootStackParamsList, 'StoreVerification'>>();
  const isEdit = params?.mode === 'edit';

  const civilIdRef = useRef<TextInput>(null);
  const commercialLicenseRef = useRef<TextInput>(null);
  const businessRegRef = useRef<TextInput>(null);

  const [civilIdFile, setCivilIdFile] = useState<PickedFile | null>(null);
  const [commercialFile, setCommercialFile] = useState<PickedFile | null>(null);
  const [businessFile, setBusinessFile] = useState<PickedFile | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const createRestaurant = useCreateRestaurant();
  const updateRestaurant = useUpdateRestaurant();
  const { data: myRestaurant } = useMyRestaurant();
  const { mutateAsync: uploadImage } = useUploadImage();
  const { mutateAsync: uploadDocument } = useUploadDocument();

  const schema = useMemo(
    () => createStoreVerificationSchema(t),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, i18n.language],
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { isValid },
  } = useForm<StoreVerificationFormValues>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      civilId: '',
      commercialLicense: '',
      businessRegistrationNumber: '',
    },
  });

  // Prefill identity fields in edit mode (documents are re-uploaded only if
  // the owner picks new files; existing keys are kept otherwise).
  const prefilled = useRef(false);
  useEffect(() => {
    if (!isEdit || prefilled.current || !myRestaurant) return;
    prefilled.current = true;
    reset({
      civilId: myRestaurant.civilId ?? '',
      commercialLicense: myRestaurant.commercialLicense ?? '',
      businessRegistrationNumber: myRestaurant.businessRegistrationNumber ?? '',
    });
  }, [isEdit, myRestaurant, reset]);

  const onSaveEdit = useCallback(
    async (data: StoreVerificationFormValues) => {
      try {
        setSubmitting(true);

        // Re-upload only the documents the owner changed; keep existing keys.
        const civilDoc = civilIdFile
          ? (await uploadDocument({ file: civilIdFile })).key
          : myRestaurant?.civilIdDocument;
        const commercialDoc = commercialFile
          ? (await uploadDocument({ file: commercialFile })).key
          : myRestaurant?.commercialLicenseDocument;
        const businessDoc = businessFile
          ? (await uploadDocument({ file: businessFile })).key
          : myRestaurant?.businessRegistrationNumberDocument;

        const dto: UpdateRestaurantDto = {
          civilId: data.civilId,
          commercialLicense: data.commercialLicense,
          businessRegistrationNumber:
            data.businessRegistrationNumber || undefined,
        };
        if (civilDoc) dto.civilIdDocument = civilDoc;
        if (commercialDoc) dto.commercialLicenseDocument = commercialDoc;
        if (businessDoc) dto.businessRegistrationNumberDocument = businessDoc;

        await updateRestaurant.mutateAsync(dto);
        toast.success(t('common.saved'));
        navigation.goBack();
      } catch (err) {
        toast.error(parseApiError(err).message);
      } finally {
        setSubmitting(false);
      }
    },
    [
      civilIdFile,
      commercialFile,
      businessFile,
      myRestaurant,
      uploadDocument,
      updateRestaurant,
      navigation,
      t,
    ],
  );

  const onSubmit = useCallback(
    async (data: StoreVerificationFormValues) => {
      if (!civilIdFile || !commercialFile) return;

      const basicInfo = params?.basicInfo;
      const location = params?.location;
      if (!basicInfo || !location) {
        toast.error(t('storeVerification.uploadFailed'));
        return;
      }

      try {
        setSubmitting(true);

        // 1) Upload images (logo + cover gallery).
        const logoRes = basicInfo.logo
          ? await uploadImage({ file: basicInfo.logo, folder: 'restaurants' })
          : null;
        const coverResults = await Promise.all(
          basicInfo.coverImages.map(file =>
            uploadImage({ file, folder: 'restaurants' }),
          ),
        );

        // 2) Upload verification documents.
        const [civilDoc, commercialDoc, businessDoc] = await Promise.all([
          uploadDocument({ file: civilIdFile }),
          uploadDocument({ file: commercialFile }),
          businessFile ? uploadDocument({ file: businessFile }) : null,
        ]);

        // 3) Assemble and submit.
        const dto: CreateRestaurantDto = {
          restaurantLogoUrl: logoRes?.url ?? '',
          storeName: basicInfo.storeName,
          storeDescription: basicInfo.storeDescription,
          categoryId: basicInfo.categoryId,
          priceTier: basicInfo.priceTier,
          phoneNumber: basicInfo.phoneNumber,
          countryCode: basicInfo.countryCode,
          email: basicInfo.email,
          address: location.address,
          locationUrl: location.locationUrl,
          latitude: location.latitude,
          longitude: location.longitude,
          coverImages: coverResults.map(r => r.url),
          operatingHours: location.operatingHours as CreateRestaurantDto['operatingHours'],
          civilId: data.civilId,
          civilIdDocument: civilDoc.key,
          commercialLicense: data.commercialLicense,
          commercialLicenseDocument: commercialDoc.key,
          businessRegistrationNumber:
            data.businessRegistrationNumber || undefined,
          businessRegistrationNumberDocument: businessDoc?.key,
        };

        const created = await createRestaurant.mutateAsync(dto);
        dispatch(
          setApplicationStatus(
            created.approvalStatus === 'approved' ? 'approved' : 'pending',
          ),
        );
        navigation.reset({
          index: 0,
          routes: [{ name: 'ApplicationUnderReview' }],
        });
      } catch (err) {
        toast.error(parseApiError(err).message);
      } finally {
        setSubmitting(false);
      }
    },
    [
      civilIdFile,
      commercialFile,
      businessFile,
      params,
      uploadImage,
      uploadDocument,
      createRestaurant,
      dispatch,
      navigation,
      t,
    ],
  );

  const areFilesSelected = !!civilIdFile && !!commercialFile;

  return (
    <View style={styles.container}>
      <CommonHeader
        label={t('storeVerification.title')}
        onPress={() => navigation.goBack()}
        rightLabel={isEdit ? undefined : '3/3'}
      />

      <KeyboardAwareScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        enableOnAndroid
        enableResetScrollToCoords={false}
        extraScrollHeight={24}
        extraHeight={120}
      >
        <DocumentAttachmentField
          ref={civilIdRef}
          control={control}
          name="civilId"
          label={t('storeVerification.civilId')}
          placeholder={t('storeVerification.typeCivilId')}
          keyboardType="number-pad"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => commercialLicenseRef.current?.focus()}
          file={civilIdFile}
          onFileChange={setCivilIdFile}
          existingUrl={
            isEdit ? resolveDocUrl(myRestaurant?.civilIdDocument) : undefined
          }
          documentTitle={
            civilIdFile || (isEdit && myRestaurant?.civilIdDocument)
              ? t('storeVerification.civilIdDocument')
              : undefined
          }
        />

        <DocumentAttachmentField
          ref={commercialLicenseRef}
          control={control}
          name="commercialLicense"
          label={t('storeVerification.commercialLicense')}
          placeholder={t('storeVerification.typeCommercialLicense')}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => businessRegRef.current?.focus()}
          file={commercialFile}
          onFileChange={setCommercialFile}
          existingUrl={
            isEdit
              ? resolveDocUrl(myRestaurant?.commercialLicenseDocument)
              : undefined
          }
          documentTitle={
            commercialFile || (isEdit && myRestaurant?.commercialLicenseDocument)
              ? t('storeVerification.commercialLicenseDocument')
              : undefined
          }
        />

        <DocumentAttachmentField
          ref={businessRegRef}
          control={control}
          name="businessRegistrationNumber"
          label={`${t('storeVerification.businessRegNumber')} (${t(
            'common.optional',
          )})`}
          placeholder={t('storeVerification.typeBusinessRegNumber')}
          returnKeyType="done"
          file={businessFile}
          onFileChange={setBusinessFile}
          existingUrl={
            isEdit
              ? resolveDocUrl(myRestaurant?.businessRegistrationNumberDocument)
              : undefined
          }
          documentTitle={
            businessFile ||
            (isEdit && myRestaurant?.businessRegistrationNumberDocument)
              ? t('storeVerification.businessRegCertificate')
              : undefined
          }
        />
      </KeyboardAwareScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <PrimaryButton
          title={
            isEdit ? t('common.save') : t('storeVerification.submitForReview')
          }
          onPress={handleSubmit(isEdit ? onSaveEdit : onSubmit)}
          loading={submitting}
          disabled={
            isEdit
              ? !isValid || submitting
              : !isValid || !areFilesSelected || submitting
          }
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    gap: 18,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors.background,
  },
});

export default StoreVerificationScreen;

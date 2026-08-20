import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Asset } from 'react-native-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { RouteProp, useRoute } from '@react-navigation/native';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { RootStackParamsList, ScreenNavigationProps } from '../../../types';
import CommonHeader from '../../../components/common-header';
import InputField from '../../../components/input-field';
import TextAreaField from '../../../components/text-area-field';
import DropdownField from '../../../components/dropdown-field';
import OfferImagesUploader from '../../../components/offer-images-uploader';
import DatePickerField from '../../../components/date-picker-field';
import TimePickerField from '../../../components/time-picker-field';
import PrimaryButton from '../../../components/primary-button';
import { OFFER_STATUS_DATA } from '../../../constants';
import {
  AddOfferFormValues,
  createAddOfferSchema,
} from '../../../schemas/store-schema';
import {
  useCreateOffer,
  useUpdateOffer,
  useOffer,
} from '../../../features/offers/offers.hooks';
import { useUploadImage } from '../../../features/uploads/uploads.hooks';
import {
  CreateOfferDto,
  OfferStatusInput,
} from '../../../features/offers/offers.types';
import { parseApiError } from '../../../api/parseApiError';
import { toast } from '../../../helpers/toast';
import { toHHmm, hhmmToDate } from '../../../helpers/datetime';

const isRemote = (uri?: string): boolean => !!uri && /^https?:\/\//.test(uri);
const toStatusInput = (s: string): OfferStatusInput =>
  s === 'inactive' ? 'inactive' : 'active';

const AddOfferScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const { params } = useRoute<RouteProp<RootStackParamsList, 'AddOffer'>>();
  const isCreateMode = params?.mutationType !== 'edit';
  const offerId = params?.offerId;

  const titleRef = useRef<TextInput>(null);
  const descriptionRef = useRef<TextInput>(null);
  const discountRef = useRef<TextInput>(null);

  const [images, setImages] = useState<Asset[]>([]);
  const [imagesError, setImagesError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState<boolean>(false);

  const { data: existingOffer } = useOffer(isCreateMode ? undefined : offerId);
  const createOffer = useCreateOffer();
  const updateOffer = useUpdateOffer();
  const { mutateAsync: uploadImage } = useUploadImage();

  const schema = useMemo(
    () => createAddOfferSchema(t),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, i18n.language],
  );

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { isValid },
  } = useForm<AddOfferFormValues>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      title: '',
      description: '',
      isFree: false,
      discount: '',
      status: 'active',
    },
  });

  // Prefill in edit mode once the offer loads.
  useEffect(() => {
    if (isCreateMode || !existingOffer) return;
    reset({
      title: existingOffer.title,
      description: existingOffer.description,
      isFree: existingOffer.isFree,
      discount: existingOffer.isFree
        ? 'Free'
        : String(existingOffer.discount ?? ''),
      startDate: new Date(existingOffer.startDate),
      endDate: new Date(existingOffer.endDate),
      startTime: hhmmToDate(existingOffer.happyHour.startTime),
      endTime: hhmmToDate(existingOffer.happyHour.endTime),
      status: existingOffer.status,
    });
    setImages((existingOffer.images ?? []).map(uri => ({ uri } as Asset)));
  }, [existingOffer, isCreateMode, reset]);

  const startDate = watch('startDate');
  const isFree = watch('isFree');

  useEffect(() => {
    if (isFree) {
      setValue('discount', 'Free', { shouldValidate: true });
    } else if (watch('discount') === 'Free') {
      setValue('discount', '', { shouldValidate: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFree, setValue]);

  const uploadImages = useCallback(async (): Promise<string[]> => {
    const urls: string[] = [];
    for (const asset of images) {
      if (isRemote(asset.uri)) {
        urls.push(asset.uri as string);
      } else if (asset.uri) {
        const res = await uploadImage({
          file: {
            uri: asset.uri,
            name: asset.fileName ?? `offer-${urls.length}.jpg`,
            type: asset.type ?? 'image/jpeg',
          },
          folder: 'offers',
        });
        urls.push(res.url);
      }
    }
    return urls;
  }, [images, uploadImage]);

  const onAddOffer = useCallback(
    async (data: AddOfferFormValues) => {
      if (images.length === 0) {
        setImagesError(t('addOffer.offerImageRequired'));
        return;
      }
      setImagesError(undefined);

      try {
        setSubmitting(true);
        const imageUrls = await uploadImages();

        const body: CreateOfferDto = {
          title: data.title,
          description: data.description,
          images: imageUrls,
          isFree: data.isFree,
          discount: data.isFree
            ? undefined
            : Number(String(data.discount).replace(/[^0-9.]/g, '')),
          startDate: data.startDate.toISOString(),
          endDate: data.endDate.toISOString(),
          happyHour: {
            startTime: toHHmm(data.startTime),
            endTime: toHHmm(data.endTime),
          },
          status: toStatusInput(data.status),
        };

        if (isCreateMode) {
          await createOffer.mutateAsync(body);
        } else if (offerId) {
          await updateOffer.mutateAsync({ id: offerId, data: body });
        }
        toast.success(t('common.offerSaved'));
        navigation.goBack();
      } catch (err) {
        toast.error(parseApiError(err).message);
      } finally {
        setSubmitting(false);
      }
    },
    [
      images,
      t,
      uploadImages,
      isCreateMode,
      offerId,
      createOffer,
      updateOffer,
      navigation,
    ],
  );

  const handleCancel = () => navigation.goBack();

  const headerTxt = isCreateMode
    ? t('addOffer.titleCreate')
    : t('addOffer.titleEdit');
  const subtitleTxt = isCreateMode
    ? t('addOffer.subtitleCreate')
    : t('addOffer.subtitleEdit');
  const btnTxt = isCreateMode
    ? t('addOffer.buttonCreate')
    : t('addOffer.buttonEdit');

  // All required info present → show the dark-brown "ready to submit" button.
  const isReady = isValid && images.length > 0;

  return (
    <View style={styles.container}>
      <CommonHeader label={headerTxt} onPress={() => navigation.goBack()} />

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
        <Text style={styles.sectionTitle}>{subtitleTxt}</Text>

        <InputField
          ref={titleRef}
          control={control}
          name="title"
          label={t('addOffer.offerTitle')}
          required
          placeholder={t('addOffer.offerTitlePlaceholder')}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => descriptionRef.current?.focus()}
        />

        <TextAreaField
          ref={descriptionRef}
          control={control}
          name="description"
          label={t('addOffer.description')}
          required
          placeholder={t('addOffer.describePlaceholder')}
        />

        <OfferImagesUploader
          label={t('addOffer.offerImages')}
          required
          images={images}
          onChange={imgs => {
            setImages(imgs);
            if (imgs.length > 0) setImagesError(undefined);
          }}
          error={imagesError}
        />

        <View style={styles.freeRow}>
          <Text style={styles.freeLabel}>{t('addOffer.freeOffer')}</Text>
          <Switch
            value={isFree}
            onValueChange={val =>
              setValue('isFree', val, { shouldValidate: true })
            }
            trackColor={{
              false: colors.lightBorderColor,
              true: colors.palette.primary,
            }}
            thumbColor={colors.palette.white}
          />
        </View>

        {!isFree && (
          <InputField
            ref={discountRef}
            control={control}
            name="discount"
            label={t('addOffer.discount')}
            required
            placeholder={t('addOffer.discountPlaceholder')}
            keyboardType="number-pad"
            returnKeyType="done"
          />
        )}

        <View style={styles.row}>
          <DatePickerField
            control={control}
            name="startDate"
            label={t('addOffer.startDate')}
            required
            containerStyle={styles.col}
            minimumDate={new Date()}
          />
          <DatePickerField
            control={control}
            name="endDate"
            label={t('addOffer.endDate')}
            required
            containerStyle={styles.col}
            minimumDate={startDate ?? new Date()}
          />
        </View>

        <Text style={styles.fieldLabel}>{t('addOffer.happyHour')}</Text>

        <View style={styles.row}>
          <TimePickerField
            control={control}
            name="startTime"
            label={t('addOffer.startTime')}
            required
            containerStyle={styles.col}
            minuteInterval={5}
          />
          <TimePickerField
            control={control}
            name="endTime"
            label={t('addOffer.endTime')}
            required
            containerStyle={styles.col}
            minuteInterval={5}
          />
        </View>

        <DropdownField
          control={control}
          name="status"
          label={t('addOffer.status')}
          required
          placeholder={t('addOffer.selectStatus')}
          data={OFFER_STATUS_DATA}
        />
      </KeyboardAwareScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <PrimaryButton
          title={t('common.cancel')}
          onPress={handleCancel}
          variant="outline"
          style={styles.footerButton}
        />
        <PrimaryButton
          title={btnTxt}
          onPress={handleSubmit(onAddOffer)}
          loading={submitting}
          disabled={!isReady || submitting}
          style={StyleSheet.flatten([
            styles.footerButton,
            !isReady && styles.addOfferButton,
          ])}
          textStyle={isReady ? undefined : styles.addOfferText}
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
    gap: 16,
  },
  sectionTitle: {
    fontSize: 18,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
    marginBottom: 2,
  },
  fieldLabel: {
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
    marginBottom: -8,
  },
  freeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.palette.halfWhite,
  },
  freeLabel: {
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  col: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors.background,
  },
  footerButton: {
    flex: 1,
  },
  addOfferButton: {
    backgroundColor: '#FCE8D4',
    borderWidth: 0,
  },
  addOfferText: {
    color: colors.palette.primary,
  },
});

export default AddOfferScreen;

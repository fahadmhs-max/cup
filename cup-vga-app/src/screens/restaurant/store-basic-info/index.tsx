import { FC, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  KeyboardAwareScrollView,
  KeyboardStickyView,
} from 'react-native-keyboard-controller';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Asset } from 'react-native-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import {
  DraftFile,
  RootStackParamsList,
  ScreenNavigationProps,
  StoreBasicDraft,
} from '../../../types';
import CommonHeader from '../../../components/common-header';
import InputField from '../../../components/input-field';
import DropdownField from '../../../components/dropdown-field';
import TextAreaField from '../../../components/text-area-field';
import { PRICE_TIER_DATA } from '../../../constants';
import LogoUploader from '../../../components/logo-uploader';
import CoverImagesUploader from '../../../components/cover-images-uploader';
import PrimaryButton from '../../../components/primary-button';
import {
  CreateStoreBasicInfoFormValues,
  createStoreBasicInfoSchema,
} from '../../../schemas/store-schema';
import { useCategories } from '../../../features/categories/categories.hooks';
import {
  useMyRestaurant,
  useUpdateRestaurant,
} from '../../../features/restaurants/restaurants.hooks';
import { uploadAssets } from '../../../features/uploads/upload.helpers';
import { parseApiError } from '../../../api/parseApiError';
import { toast } from '../../../helpers/toast';

const BUTTON_AREA_HEIGHT = 80;

const toDraftFile = (a: Asset): DraftFile => ({
  uri: a.uri ?? '',
  name: a.fileName ?? 'image.jpg',
  type: a.type ?? 'image/jpeg',
});

const StoreBasicInfoScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const { params } =
    useRoute<RouteProp<RootStackParamsList, 'StoreBasicInfo'>>();
  const isEdit = params?.mode === 'edit';

  const [logo, setLogo] = useState<Asset | undefined>();
  const [coverImages, setCoverImages] = useState<Asset[]>([]);
  const [coverError, setCoverError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState<boolean>(false);

  const { data: categoriesPage } = useCategories({ limit: 20 });
  const { data: myRestaurant } = useMyRestaurant();
  const updateRestaurant = useUpdateRestaurant();

  const categoryData = useMemo(
    () =>
      (categoriesPage?.data ?? []).map(c => ({ label: c.title, value: c.id })),
    [categoriesPage],
  );

  const schema = useMemo(
    () => createStoreBasicInfoSchema(t),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, i18n.language],
  );

  const { control, handleSubmit, reset, formState } =
    useForm<CreateStoreBasicInfoFormValues>({
      resolver: zodResolver(schema),
      mode: 'onChange',
      defaultValues: {
        storeName: '',
        storeDescription: '',
        category: '',
        priceTier: '',
        phoneNumber: '',
        email: '',
      },
    });
  const { isValid } = formState;

  // Prefill from the owner's existing restaurant in edit mode.
  const prefilled = useRef(false);
  useEffect(() => {
    if (!isEdit || prefilled.current || !myRestaurant) return;
    prefilled.current = true;
    reset({
      storeName: myRestaurant.storeName,
      storeDescription: myRestaurant.storeDescription,
      category: myRestaurant.categoryId,
      priceTier: myRestaurant.priceTier ?? '',
      phoneNumber: myRestaurant.phoneNumber,
      email: myRestaurant.email,
    });
    if (myRestaurant.restaurantLogoUrl) {
      setLogo({ uri: myRestaurant.restaurantLogoUrl } as Asset);
    }
    setCoverImages(
      (myRestaurant.coverImages ?? []).map(uri => ({ uri } as Asset)),
    );
  }, [isEdit, myRestaurant, reset]);

  const validateImages = (): boolean => {
    if (!logo?.uri || coverImages.length === 0) {
      if (coverImages.length === 0) {
        setCoverError(t('storeBasicInfo.coverImageRequired'));
      }
      return false;
    }
    setCoverError(undefined);
    return true;
  };

  const onNext = (data: CreateStoreBasicInfoFormValues): void => {
    if (!validateImages() || !logo) return;

    const basicInfo: StoreBasicDraft = {
      storeName: data.storeName,
      storeDescription: data.storeDescription,
      categoryId: data.category,
      priceTier: data.priceTier || undefined,
      phoneNumber: data.phoneNumber,
      countryCode: '+965',
      email: data.email,
      logo: toDraftFile(logo),
      coverImages: coverImages.map(toDraftFile),
    };

    navigation.navigate('StoreLocationAvailability', { basicInfo });
  };

  const onSave = async (
    data: CreateStoreBasicInfoFormValues,
  ): Promise<void> => {
    if (!validateImages()) return;
    try {
      setSubmitting(true);
      const [logoUrl] = await uploadAssets([logo!], 'restaurants', 'logo');
      const coverUrls = await uploadAssets(coverImages, 'restaurants', 'cover');
      await updateRestaurant.mutateAsync({
        storeName: data.storeName,
        storeDescription: data.storeDescription,
        categoryId: data.category,
        priceTier: data.priceTier || undefined,
        phoneNumber: data.phoneNumber,
        email: data.email,
        restaurantLogoUrl: logoUrl,
        coverImages: coverUrls,
      });
      toast.success(t('common.saved'));
      navigation.goBack();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <CommonHeader
        label={t('storeBasicInfo.title')}
        onPress={() => navigation.goBack()}
        rightLabel={isEdit ? undefined : '1/3'}
      />

      <KeyboardAwareScrollView
        style={styles.flex}
        contentContainerStyle={[styles.scrollContent]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        bottomOffset={BUTTON_AREA_HEIGHT + 30}
      >
        <LogoUploader
          label={t('storeBasicInfo.uploadLogo')}
          image={logo}
          onImageSelected={setLogo}
        />

        <InputField
          control={control}
          name="storeName"
          label={t('storeBasicInfo.storeName')}
          placeholder={t('storeBasicInfo.typeStoreName')}
        />

        <CoverImagesUploader
          label={t('storeBasicInfo.coverImages')}
          required
          images={coverImages}
          onChange={imgs => {
            setCoverImages(imgs);
            if (imgs.length > 0) setCoverError(undefined);
          }}
          error={coverError}
        />

        <TextAreaField
          control={control}
          name="storeDescription"
          label={t('storeBasicInfo.storeDescription')}
          placeholder={t('storeBasicInfo.typeStoreDescription')}
        />

        <DropdownField
          control={control}
          name="category"
          label={t('storeBasicInfo.category')}
          placeholder={t('storeBasicInfo.selectCategory')}
          data={categoryData}
        />

        <DropdownField
          control={control}
          name="priceTier"
          label={`${t('storeBasicInfo.priceTier')} (${t('common.optional')})`}
          placeholder={t('storeBasicInfo.selectPriceTier')}
          data={PRICE_TIER_DATA}
        />

        <InputField
          control={control}
          name="phoneNumber"
          label={t('auth.phoneNumber')}
          placeholder={t('storeBasicInfo.typePhoneNumber')}
          keyboardType="phone-pad"
          countryCode="+965"
          maxLength={8}
          required
        />

        <InputField
          control={control}
          name="email"
          label={t('auth.email')}
          placeholder={t('storeBasicInfo.typeEmail')}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </KeyboardAwareScrollView>

      <KeyboardStickyView offset={{ closed: 0, opened: 0 }}>
        <View
          style={[
            styles.btnContainer,
            { paddingBottom: Math.max(insets.bottom - 15, 16) },
          ]}
        >
          <PrimaryButton
            title={isEdit ? t('common.save') : t('storeBasicInfo.next')}
            onPress={handleSubmit(isEdit ? onSave : onNext)}
            loading={submitting}
            disabled={
              !isValid || coverImages.length === 0 || !logo || submitting
            }
          />
        </View>
      </KeyboardStickyView>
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
  btnContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors.background,
  },
});

export default StoreBasicInfoScreen;

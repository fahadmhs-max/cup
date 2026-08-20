import { FC, JSX, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Keyboard,
  Animated,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import {
  launchImageLibrary,
  launchCamera,
  ImagePickerResponse,
} from 'react-native-image-picker';
import { colors } from '../../../theme/colors';
import PrimaryButton from '../../../components/primary-button';
import InputField from '../../../components/input-field';
import { PLATFORM_IOS } from '../../../theme/dimentions';
import {
  ProfileFormValues,
  createProfileSchema,
} from '../../../schemas/auth-schema';
import CommonHeader from '../../../components/common-header';
import SelectImageModal from '../../../components/modals/select-image-modal';
import { ScreenNavigationProps } from '../../../types';
import { ICONS, IMAGES } from '../../../constants';
import { useMe, useUpdateProfile } from '../../../features/users/users.hooks';
import { useUploadImage } from '../../../features/uploads/uploads.hooks';
import { DEFAULT_COUNTRY_CODE } from '../../../features/auth/auth.utils';
import { parseApiError } from '../../../api/parseApiError';
import { toast } from '../../../helpers/toast';

const EditProfileScreen: FC<ScreenNavigationProps> = ({
  navigation,
}): JSX.Element => {
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [pickerVisible, setPickerVisible] = useState<boolean>(false);
  const [pickedAsset, setPickedAsset] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);
  const keyboardOffset = useRef(new Animated.Value(0)).current;

  const { data: user } = useMe();
  const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfile();
  const { mutateAsync: uploadImage, isPending: isUploading } = useUploadImage();

  const profileSchema = useMemo(
    () => createProfileSchema(t),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, i18n.language],
  );

  const { control, handleSubmit, reset } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    mode: 'onChange',
    defaultValues: {
      fullName: '',
      phone: '',
    },
  });

  useEffect(() => {
    if (user) {
      reset({ fullName: user.fullName, phone: user.phoneNo });
      if (user.profilePicture) setImageUri(user.profilePicture);
    }
  }, [user, reset]);

  const handleAsset = (response: ImagePickerResponse): void => {
    const asset = response.assets?.[0];
    if (!asset?.uri) return;
    setImageUri(asset.uri);
    setPickedAsset({
      uri: asset.uri,
      name: asset.fileName ?? `avatar-${user?.id ?? 'me'}.jpg`,
      type: asset.type ?? 'image/jpeg',
    });
  };

  const AVATAR_PICKER_OPTIONS = {
    mediaType: 'photo',
    quality: 0.7,
    maxWidth: 800,
    maxHeight: 800,
  } as const;

  const pickImage = (): void => {
    setPickerVisible(false);
    launchImageLibrary(AVATAR_PICKER_OPTIONS, handleAsset);
  };

  const openCamera = (): void => {
    setPickerVisible(false);
    launchCamera(AVATAR_PICKER_OPTIONS, handleAsset);
  };

  const handlePickImage = (): void => setPickerVisible(true);

  const onSubmit = async (values: ProfileFormValues): Promise<void> => {
    try {
      let profilePicture: string | undefined;

      // Upload the newly picked avatar first (if any) to get a hosted URL.
      if (pickedAsset) {
        const uploaded = await uploadImage({
          file: pickedAsset,
          folder: 'avatars',
        });
        profilePicture = uploaded.url;
      }

      updateProfile(
        {
          fullName: values.fullName,
          phoneNo: values.phone,
          countryCode: DEFAULT_COUNTRY_CODE,
          ...(profilePicture ? { profilePicture } : {}),
        },
        {
          onSuccess: () => {
            toast.success(t('common.profileUpdated'));
            navigation.goBack();
          },
          onError: error => toast.error(parseApiError(error).message),
        },
      );
    } catch (error) {
      toast.error(parseApiError(error).message);
    }
  };

  const isSaving = isUploading || isUpdating;

  useEffect(() => {
    const showEvent = PLATFORM_IOS ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = PLATFORM_IOS ? 'keyboardWillHide' : 'keyboardDidHide';

    const keyboardShow = Keyboard.addListener(showEvent, event => {
      Animated.timing(keyboardOffset, {
        toValue: event.endCoordinates.height,
        duration: 250,
        useNativeDriver: true,
      }).start();
    });

    const keyboardHide = Keyboard.addListener(hideEvent, () => {
      Animated.timing(keyboardOffset, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start();
    });

    return () => {
      keyboardShow.remove();
      keyboardHide.remove();
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.root}>
      <CommonHeader
        label={t('profile.editProfile')}
        onPress={() => navigation.goBack()}
      />
      <KeyboardAvoidingView
        style={styles.keyboardWrapper}
        behavior={PLATFORM_IOS ? 'padding' : undefined}
        keyboardVerticalOffset={80}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.imageWrapper}>
            <View style={styles.imageContainer}>
              <Image
                source={imageUri ? { uri: imageUri } : IMAGES.PROFILE_IMG}
                style={styles.image}
                resizeMethod="resize"
              />

              <TouchableOpacity
                style={styles.cameraButton}
                onPress={handlePickImage}
                activeOpacity={0.8}
              >
                <ICONS.CameraIcon />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.container}>
            <View style={styles.form}>
              <InputField
                control={control}
                name="fullName"
                label={t('auth.fullName')}
                placeholder={t('auth.enterFullName')}
                required
              />
              <InputField
                control={control}
                name="phone"
                label={t('auth.phoneNumber')}
                placeholder={t('auth.typePhoneNumber')}
                keyboardType="phone-pad"
                countryCode={DEFAULT_COUNTRY_CODE}
                maxLength={8}
                required
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <Animated.View
        style={[
          styles.footer,
          {
            paddingBottom: insets.bottom || 16,
            transform: [{ translateY: Animated.multiply(keyboardOffset, -1) }],
          },
        ]}
      >
        <PrimaryButton
          onPress={handleSubmit(onSubmit)}
          title={t('profile.updateProfile')}
          loading={isSaving}
          disabled={isSaving}
        />
      </Animated.View>

      <SelectImageModal
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onCamera={openCamera}
        onGallery={pickImage}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: 20,
  },
  form: {
    gap: 16,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 10,
  },
  keyboardWrapper: {
    flex: 1,
  },
  scroll: {
    paddingTop: 20,
    paddingBottom: 120,
  },
  imageWrapper: {
    alignItems: 'center',
    marginBottom: 30,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#eee',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.palette.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#fff',
  },
  cameraIcon: {
    width: 16,
    height: 16,
    tintColor: '#fff',
  },
});

export default EditProfileScreen;

import { FC, JSX, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  TouchableOpacity,
  I18nManager,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import InputField from '../../../components/input-field';
import PrimaryButton from '../../../components/primary-button';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { PLATFORM_IOS } from '../../../theme/dimentions';
import { RootStackParamsList, ScreenNavigationProps } from '../../../types';
import {
  ResetFormValues,
  createResetSchema,
} from '../../../schemas/auth-schema';
import { ICONS } from '../../../constants';
import { useForgotPassword } from '../../../features/auth/auth.hooks';
import {
  extractOtpSmsRequest,
  stashOtpSmsRequest,
} from '../../../features/auth/otpSms';
import {
  DEFAULT_COUNTRY_CODE,
  buildIdentifier,
} from '../../../features/auth/auth.utils';
import { parseApiError } from '../../../api/parseApiError';
import { toast } from '../../../helpers/toast';

const ResetPasswordScreen: FC<ScreenNavigationProps> = ({
  navigation,
}): JSX.Element => {
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();

  const { params } =
    useRoute<RouteProp<RootStackParamsList, 'ResetPassword'>>();

  const resetSchema = useMemo(
    () => createResetSchema(t),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, i18n.language],
  );

  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
    mode: 'onChange',
    defaultValues: {
      type: params.type,
      email: '',
      phone: '',
    },
  });

  const { mutate: forgotPassword, isPending } = useForgotPassword();

  const onSubmit = (values: ResetFormValues): void => {
    const identifier = buildIdentifier({
      field: params.type,
      email: values.email,
      phone: values.phone,
      countryCode: DEFAULT_COUNTRY_CODE,
    });

    forgotPassword(identifier, {
      onSuccess: response => {
        if (__DEV__ && response.otp) {
          toast.info(`Dev OTP: ${response.otp}`);
        }

        stashOtpSmsRequest(extractOtpSmsRequest(response));

        navigation.navigate('Verification', {
          type: 'forgot_password',
          field: params.type,
          email: values?.email,
          phone: values.phone,
          countryCode: DEFAULT_COUNTRY_CODE,
        });
      },
      onError: error => {
        toast.error(parseApiError(error).message);
      },
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={PLATFORM_IOS ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.container, { paddingTop: insets.top }]}>
          <View style={styles.iconContainer}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <View style={styles.backIconWrapper}>
                <ICONS.BackIcon />
              </View>
            </TouchableOpacity>
          </View>

          <View>
            <Text style={styles.title}>{t('auth.resetPassword')}</Text>
            <Text style={styles.subtitle}>
              {params.type === 'email'
                ? t('auth.resetPasswordEmailSubtitle')
                : t('auth.resetPasswordPhoneSubtitle')}
            </Text>

            <View style={styles.inpContainer}>
              {params.type === 'email' ? (
                <InputField
                  control={control}
                  name="email"
                  label={t('auth.email')}
                  placeholder={t('auth.enterEmail')}
                  required
                  autoCapitalize="none"
                />
              ) : (
                <InputField
                  control={control}
                  name="phone"
                  label={t('auth.phoneNumber')}
                  placeholder={t('auth.typePhone')}
                  keyboardType="phone-pad"
                  countryCode="+965"
                  required
                  autoCapitalize="none"
                />
              )}
            </View>
          </View>
          <View style={styles.btnContainer}>
            <PrimaryButton
              title={t('auth.sendCode')}
              disabled={!isValid}
              loading={isPending}
              onPress={handleSubmit(onSubmit)}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: 24,
    textAlign: 'center',
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
    marginBottom: 10,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 30,
    color: colors.palette.grayMedium,
    fontSize: 16,
    ...getFontStyle('Regular'),
  },
  btnContainer: {
    marginBottom: 30,
  },
  iconContainer: {
    marginBottom: 40,
  },
  backIconWrapper: {
    transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }],
    alignSelf: 'flex-start',
  },
  inpContainer: {
    marginBottom: 50,
  },
});

export default ResetPasswordScreen;

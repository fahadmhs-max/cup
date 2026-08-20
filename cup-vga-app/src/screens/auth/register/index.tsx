import { FC, JSX, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import PrimaryButton from '../../../components/primary-button';
import InputField from '../../../components/input-field';
import SocialButton from '../../../components/social-button';
import { ICONS } from '../../../constants';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { ScreenNavigationProps } from '../../../types';
import { PLATFORM_IOS } from '../../../theme/dimentions';
import {
  RegisterFormValues,
  createRegisterSchema,
} from '../../../schemas/auth-schema';
import SegmentedToggle from '../../../components/segmented-toggle';
import { useSignup } from '../../../features/auth/auth.hooks';
import {
  extractOtpSmsRequest,
  stashOtpSmsRequest,
} from '../../../features/auth/otpSms';
import { useSocialAuth } from '../../../features/auth/socialAuth.hooks';
import {
  DEFAULT_COUNTRY_CODE,
  buildIdentifier,
} from '../../../features/auth/auth.utils';
import { parseApiError } from '../../../api/parseApiError';
import { toast } from '../../../helpers/toast';
import { env } from '../../../config/env';
import { openUrl } from '../../../helpers/open-url';

const RegisterScreen: FC<ScreenNavigationProps> = ({
  navigation,
}): JSX.Element => {
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();

  const [registerType, setRegisterType] = useState<'email' | 'phone'>('email');

  const registerSchema = useMemo(
    () => createRegisterSchema(t),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, i18n.language],
  );

  const {
    control,
    handleSubmit,
    setValue,
    formState: { isValid },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
    defaultValues: {
      registerType: 'email',
      fullName: '',
      email: '',
      phone: '',
    },
  });

  const onToggle = (type: 'email' | 'phone'): void => {
    setRegisterType(type);
    setValue('registerType', type);

    if (type === 'email') setValue('phone', '');
    else setValue('email', '');
  };

  const { mutate: signup, isPending } = useSignup();

  const {
    onGooglePress,
    onApplePress,
    isGooglePending,
    isApplePending,
    isAppleSupported,
    isGoogleSupported,
  } = useSocialAuth(navigation);

  const onSubmit = (values: RegisterFormValues): void => {
    const identifier = buildIdentifier({
      field: values.registerType,
      email: values.email,
      phone: values.phone,
      countryCode: DEFAULT_COUNTRY_CODE,
    });

    signup(
      { fullName: values.fullName, ...identifier },
      {
        onSuccess: response => {
          if (__DEV__ && response.otp) {
            toast.info(`Dev OTP: ${response.otp}`);
          }

          stashOtpSmsRequest(extractOtpSmsRequest(response));

          navigation.navigate('Verification', {
            type: 'register',
            field: values.registerType,
            email: values?.email,
            phone: values?.phone,
            countryCode: DEFAULT_COUNTRY_CODE,
          });
        },
        onError: error => {
          toast.error(parseApiError(error).message);
        },
      },
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.rootContainer}
      behavior={PLATFORM_IOS ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.container, { paddingTop: insets.top }]}>
          <View>
            <View style={styles.iconContainer}>
              <ICONS.CupAppIcon />
            </View>

            <Text style={styles.title}>{t('auth.signUp')}</Text>

            <SegmentedToggle<'email' | 'phone'>
              value={registerType}
              onChange={onToggle}
              options={[
                { label: t('auth.email'), value: 'email' },
                { label: t('auth.phoneNumber'), value: 'phone' },
              ]}
            />

            <View style={styles.inpContainer}>
              <InputField
                control={control}
                name="fullName"
                label={t('auth.fullName')}
                placeholder={t('auth.writeName')}
                required
              />
            </View>

            {registerType === 'phone' ? (
              <View style={styles.inpContainer}>
                <InputField
                  control={control}
                  name="phone"
                  label={t('auth.phoneNumber')}
                  placeholder={t('auth.typePhoneNumber')}
                  keyboardType="phone-pad"
                  countryCode="+965"
                  maxLength={8}
                  required
                  autoCapitalize="none"
                />
              </View>
            ) : (
              <View style={styles.inpContainer}>
                <InputField
                  control={control}
                  name="email"
                  label={t('auth.email')}
                  placeholder={t('auth.writeEmail')}
                  required
                  autoCapitalize="none"
                />
              </View>
            )}
          </View>

          <View>
            <View style={styles.loginBtnContainer}>
              <PrimaryButton
                title={t('auth.continue')}
                disabled={!isValid}
                loading={isPending}
                onPress={handleSubmit(onSubmit)}
              />
            </View>

            <View style={styles.continueContainer}>
              <ICONS.LineHorizontalIcon />
              <Text style={styles.continueTxt}>{t('auth.orContinueWith')}</Text>
              <ICONS.LineHorizontalIcon />
            </View>

            <View style={styles.socialBtnsWrapper}>
              {isGoogleSupported && (
                <SocialButton
                  title={t('social.google')}
                  icon={<ICONS.GoogleIcon />}
                  onPress={onGooglePress}
                  loading={isGooglePending}
                  disabled={isApplePending}
                  style={styles.socialBtnStyles}
                />
              )}
              {isAppleSupported && (
                <SocialButton
                  title={t('social.apple')}
                  icon={<ICONS.AppleIcon />}
                  onPress={onApplePress}
                  loading={isApplePending}
                  disabled={isGooglePending}
                  style={styles.socialBtnStyles}
                />
              )}
            </View>
          </View>

          <View style={styles.bottomContainer}>
            <View style={styles.signInWrapper}>
              <Text style={styles.alreadyText}>
                {t('auth.alreadyHaveAccount')}
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.signInText}> {t('auth.signIn')}</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.privacyText}>
              <Text style={styles.p1Txt}>{t('auth.byContinuing')}</Text>
              <Text
                style={styles.linkText}
                onPress={() => openUrl(env.TERMS_URL)}
              >
                {t('auth.termsOfService')}
              </Text>
              <Text style={styles.p1Txt}> {t('common.and')} </Text>
              <Text
                style={styles.linkText}
                onPress={() => openUrl(env.PRIVACY_URL)}
              >
                {t('auth.privacyPolicy')}
              </Text>
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    textAlign: 'center',
    color: colors.palette.primary,
    ...getFontStyle('Bold'),
    marginBottom: 30,
  },
  inpContainer: {
    marginBottom: 16,
  },
  toggle: {
    flexDirection: 'row',
    backgroundColor: colors.palette.primaryLight,
    borderRadius: 42,
    padding: 4,
    marginBottom: 20,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 30,
  },
  activeBtn: {
    backgroundColor: colors.palette.primary,
  },
  toggleText: {
    fontSize: 15,
  },
  loginBtnContainer: {
    marginTop: 25,
  },
  continueContainer: {
    marginTop: 25,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  continueTxt: {
    fontSize: 14,
    ...getFontStyle('Medium'),
    color: colors.palette.grayUltraLight,
  },
  socialBtnsWrapper: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  socialBtnStyles: {
    flex: 1,
  },
  bottomContainer: {
    marginTop: 'auto',
    paddingBottom: 20,
  },
  signInWrapper: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  alreadyText: {
    color: colors.palette.grayDark,
    fontSize: 15,
    ...getFontStyle('Regular'),
  },
  signInText: {
    color: colors.palette.primary,
    fontSize: 15,
    ...getFontStyle('Bold'),
  },
  privacyText: {
    textAlign: 'center',
    marginTop: 4,
    flexWrap: 'wrap',
  },
  p1Txt: {
    fontSize: 10,
    ...getFontStyle('SemiBold'),
    color: colors.palette.grayLight,
  },
  linkText: {
    fontSize: 10,
    ...getFontStyle('Bold'),
    color: colors.palette.primary,
  },
});

export default RegisterScreen;

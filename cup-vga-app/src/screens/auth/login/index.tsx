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
import {
  LoginFormValues,
  createLoginSchema,
} from '../../../schemas/auth-schema';
import PrimaryButton from '../../../components/primary-button';
import InputField from '../../../components/input-field';
import SocialButton from '../../../components/social-button';
import { ICONS } from '../../../constants';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { ScreenNavigationProps } from '../../../types';
import { PLATFORM_IOS } from '../../../theme/dimentions';
import SegmentedToggle from '../../../components/segmented-toggle';
import { CommonActions } from '@react-navigation/native';
import { useSignin } from '../../../features/auth/auth.hooks';
import { useSocialAuth } from '../../../features/auth/socialAuth.hooks';
import { env } from '../../../config/env';
import { openUrl } from '../../../helpers/open-url';
import {
  DEFAULT_COUNTRY_CODE,
  buildIdentifier,
} from '../../../features/auth/auth.utils';
import { parseApiError } from '../../../api/parseApiError';
import { toast } from '../../../helpers/toast';

const LoginScreen: FC<ScreenNavigationProps> = ({
  navigation,
}): JSX.Element => {
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();

  const [loginType, setLoginType] = useState<'email' | 'phone'>('email');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const loginSchema = useMemo(() => createLoginSchema(t), [t, i18n.language]);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { isValid },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: {
      loginType: 'email',
      email: '',
      phone: '',
      password: '',
    },
  });

  const onToggle = (type: 'email' | 'phone'): void => {
    setLoginType(type);
    setValue('loginType', type);

    if (type === 'email') setValue('phone', '');
    else setValue('email', '');
  };

  const { mutate: signin, isPending } = useSignin();

  const {
    onGooglePress,
    onApplePress,
    isGooglePending,
    isApplePending,
    isAppleSupported,
    isGoogleSupported,
  } = useSocialAuth(navigation);

  const onSubmit = (values: LoginFormValues): void => {
    const identifier = buildIdentifier({
      field: values.loginType,
      email: values.email,
      phone: values.phone,
      countryCode: DEFAULT_COUNTRY_CODE,
    });

    signin(
      { ...identifier, password: values.password },
      {
        onSuccess: () => {
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'BottomNavigator' }],
            }),
          );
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

            <Text style={styles.title}>{t('auth.welcomeBack')}</Text>
            <Text style={styles.subtitle}>
              {loginType === 'email'
                ? t('auth.enterEmailToContinue')
                : t('auth.enterPhoneToContinue')}
            </Text>

            <SegmentedToggle<'email' | 'phone'>
              value={loginType}
              onChange={onToggle}
              options={[
                { label: t('auth.email'), value: 'email' },
                { label: t('auth.phoneNumber'), value: 'phone' },
              ]}
            />

            {loginType === 'phone' ? (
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

            <InputField
              control={control}
              name="password"
              label={t('auth.password')}
              placeholder={t('auth.typePassword')}
              isPassword
              required
            />

            <View style={styles.optionsRow}>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('ResetPassword', {
                    type: loginType,
                  })
                }
              >
                <Text style={styles.forgotPasswordTxt}>
                  {t('auth.forgotPassword')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View>
            <View style={styles.loginBtnContainer}>
              <PrimaryButton
                title={t('common.login')}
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
                {t('auth.dontHaveAccount')}
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={styles.signInText}> {t('auth.signUp')}</Text>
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
    padding: 20,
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
    marginBottom: 20,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 30,
    color: colors.palette.grayMedium,
    fontSize: 18,
    ...getFontStyle('Regular'),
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
    padding: 10,
    alignItems: 'center',
    borderRadius: 30,
  },
  activeBtn: {
    backgroundColor: colors.palette.primary,
  },
  toggleText: {
    fontSize: 16,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  forgotPasswordTxt: {
    color: colors.palette.primary,
    fontSize: 13,
    ...getFontStyle('Medium'),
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
    marginBottom: 5,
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
    marginTop: 5,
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
  inpContainer: {
    marginBottom: 16,
  },
});

export default LoginScreen;

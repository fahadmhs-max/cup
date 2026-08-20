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
import { RouteProp, useRoute, CommonActions } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import InputField from '../../../components/input-field';
import PrimaryButton from '../../../components/primary-button';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { PLATFORM_IOS } from '../../../theme/dimentions';
import { RootStackParamsList, ScreenNavigationProps } from '../../../types';
import {
  SetPasswordFormValues,
  createSetPasswordSchema,
} from '../../../schemas/auth-schema';
import { ICONS } from '../../../constants';
import PasswordCriteria from '../../../components/password-criteria';
import {
  useResetPassword,
  useSetPassword,
} from '../../../features/auth/auth.hooks';
import { parseApiError } from '../../../api/parseApiError';
import { toast } from '../../../helpers/toast';

const SetPasswordScreen: FC<ScreenNavigationProps> = ({
  navigation,
}): JSX.Element => {
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const { params } = useRoute<RouteProp<RootStackParamsList, 'SetPassword'>>();

  const setPasswordSchema = useMemo(
    () => createSetPasswordSchema(t),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, i18n.language],
  );

  const {
    control,
    handleSubmit,
    watch,
    formState: { isValid },
  } = useForm<SetPasswordFormValues>({
    resolver: zodResolver(setPasswordSchema),
    mode: 'onChange',
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });

  const { mutate: setPassword, isPending: isSettingPassword } =
    useSetPassword();
  const { mutate: resetPassword, isPending: isResetting } = useResetPassword();

  const isPending = isSettingPassword || isResetting;

  const goToApp = (): void => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'BottomNavigator' }],
      }),
    );
  };

  const onError = (error: unknown): void => {
    toast.error(parseApiError(error).message);
  };

  const onSubmit = (values: SetPasswordFormValues): void => {
    if (params.type === 'register') {
      // Sets the password AND logs the user in (returns { tokens, user }).
      setPassword(
        {
          password: values.newPassword,
          verificationToken: params.verificationToken,
        },
        { onSuccess: goToApp, onError },
      );
    } else {
      resetPassword(
        {
          password: values.newPassword,
          confirmPassword: values.confirmPassword,
          verificationToken: params.verificationToken,
        },
        {
          onSuccess: () => navigation.navigate('Login'),
          onError,
        },
      );
    }
  };

  const password = watch('newPassword');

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
            <Text style={styles.title}>{t('auth.setNewPassword')}</Text>
            <Text style={styles.subtitle}>
              {t('auth.setNewPasswordSubtitle')}
            </Text>

            <View style={styles.inpContainer}>
              <InputField
                control={control}
                name="newPassword"
                label={t('auth.newPassword')}
                placeholder={t('auth.typePassword')}
                isPassword
                required
              />
            </View>

            <View style={styles.inpContainer}>
              <InputField
                control={control}
                name="confirmPassword"
                label={t('auth.confirmPassword')}
                placeholder={t('auth.typePassword')}
                isPassword
                required
              />
            </View>
          </View>

          <View style={styles.btnContainer}>
            <PrimaryButton
              title={t('auth.savePassword')}
              disabled={!isValid}
              loading={isPending}
              onPress={handleSubmit(onSubmit)}
            />
          </View>

          <PasswordCriteria password={password} />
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
    marginTop: 10,
    marginBottom: 20,
  },
  iconContainer: {
    marginBottom: 40,
  },
  backIconWrapper: {
    transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }],
    alignSelf: 'flex-start',
  },
  inpContainer: {
    marginBottom: 20,
  },
});

export default SetPasswordScreen;

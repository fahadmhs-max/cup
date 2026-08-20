import React, { FC, useEffect, useState } from 'react';
import {
  Text,
  StyleSheet,
  ScrollView,
  View,
  TouchableOpacity,
  I18nManager,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useOtpTimer } from '../../../hooks/useOtpTimer';
import OTPInput from '../../../components/otp-input';
import PrimaryButton from '../../../components/primary-button';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { RootStackParamsList, ScreenNavigationProps } from '../../../types';
import { ICONS } from '../../../constants';
import { useResendOtp, useVerifyOtp } from '../../../features/auth/auth.hooks';
import { useOtpSmsDelivery } from '../../../features/auth/otpSms.hooks';
import {
  consumeOtpSmsRequest,
  extractOtpSmsRequest,
} from '../../../features/auth/otpSms';
import {
  buildIdentifier,
  purposeFromType,
} from '../../../features/auth/auth.utils';
import { parseApiError } from '../../../api/parseApiError';
import { toast } from '../../../helpers/toast';

const VerificationScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { params } = useRoute<RouteProp<RootStackParamsList, 'Verification'>>();

  const { t } = useTranslation();
  const { time, reset } = useOtpTimer(60);

  const [otp, setOtp] = useState<string>('');

  const formattedTime = `00:${time < 10 ? `0${time}` : time}`;

  const purpose = purposeFromType(params?.type);
  const identifier = buildIdentifier({
    field: params?.field,
    email: params?.email,
    phone: params?.phone,
    countryCode: params?.countryCode,
  });

  const { mutate: verifyOtp, isPending } = useVerifyOtp();
  const { mutate: resendOtp } = useResendOtp();
  const { status: smsStatus, deliver } = useOtpSmsDelivery();

  useEffect(() => {
    deliver(consumeOtpSmsRequest());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleResend = (): void => {
    if (time !== 0 && smsStatus !== 'error') return;

    reset();
    resendOtp(
      { ...identifier, purpose },
      {
        onSuccess: response => {
          if (__DEV__ && response.otp) {
            toast.info(`Dev OTP: ${response.otp}`);
          }
          deliver(extractOtpSmsRequest(response));
        },
        onError: error => {
          toast.error(parseApiError(error).message);
        },
      },
    );
  };

  const handleVerify = (): void => {
    verifyOtp(
      { ...identifier, otp, purpose },
      {
        onSuccess: response => {
          navigation.navigate('SetPassword', {
            type: params?.type ?? 'register',
            verificationToken: response.verificationToken,
          });
        },
        onError: error => {
          toast.error(parseApiError(error).message);
        },
      },
    );
  };

  const isValid = otp.length === 6;

  const destinationText =
    params?.field === 'email' ? params?.email : `+965 ${params?.phone}`;

  const fieldLabel =
    params?.field === 'email' ? t('auth.fieldEmail') : t('auth.fieldPhone');

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.contentContainer,
        { paddingTop: insets.top },
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.iconContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <View style={styles.backIconWrapper}>
            <ICONS.BackIcon />
          </View>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>{t('auth.enterVerificationCode')}</Text>

      <Text style={styles.subtitle}>{t('auth.codeSentTo')}</Text>

      <Text style={styles.phone}>{destinationText}</Text>

      <OTPInput value={otp} onChange={setOtp} />

      <Text style={styles.info}>
        {t('auth.codeSentToYour', { field: fieldLabel })}
      </Text>

      {smsStatus === 'sending' ? (
        <Text style={styles.txt}>{t('auth.sendingCode')}</Text>
      ) : smsStatus === 'error' ? (
        <View style={styles.smsErrorRow}>
          {/* Error text hidden per request. SMS non-delivery is a gateway-side
              issue, not app-side — showing "Couldn't send code" only confused
              users, so we keep just the Resend action here. */}
          {/* <Text style={styles.smsErrorText}>{t('auth.smsFailed')}</Text> */}
          <TouchableOpacity onPress={handleResend}>
            <Text style={styles.txt}>{t('auth.resend')}</Text>
          </TouchableOpacity>
        </View>
      ) : time > 0 ? (
        <Text style={styles.txt}>
          {t('auth.resendIn', { time: formattedTime })}
        </Text>
      ) : (
        <TouchableOpacity onPress={handleResend}>
          <Text style={styles.txt}>{t('auth.resend')}</Text>
        </TouchableOpacity>
      )}

      <PrimaryButton
        title={t('auth.verifyOtp')}
        disabled={!isValid}
        loading={isPending}
        onPress={handleVerify}
      />
    </ScrollView>
  );
};

export default VerificationScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  iconContainer: {
    marginBottom: 40,
  },
  backIconWrapper: {
    transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }],
    alignSelf: 'flex-start',
  },
  title: {
    fontSize: 24,
    textAlign: 'center',
    ...getFontStyle('SemiBold'),
    marginBottom: 10,
    color: colors.palette.grayDark,
  },
  subtitle: {
    fontSize: 16,
    ...getFontStyle('Regular'),
    textAlign: 'center',
    color: colors.palette.grayMedium,
  },
  phone: {
    fontSize: 16,
    ...getFontStyle('Regular'),
    textAlign: 'center',
    color: colors.palette.grayDark,
    marginBottom: 20,
    writingDirection: 'ltr',
  },
  info: {
    fontSize: 14,
    color: colors.palette.grayMedium,
    textAlign: 'center',
    ...getFontStyle('Regular'),
    marginTop: 15,
  },
  txt: {
    textAlign: 'center',
    color: colors.palette.primary,
    marginTop: 5,
    fontSize: 16,
    ...getFontStyle('Medium'),
    marginBottom: 20,
  },
  smsErrorRow: {
    alignItems: 'center',
    marginTop: 5,
    marginBottom: 20,
  },
  smsErrorText: {
    textAlign: 'center',
    color: colors.error,
    fontSize: 14,
    ...getFontStyle('Regular'),
  },
});

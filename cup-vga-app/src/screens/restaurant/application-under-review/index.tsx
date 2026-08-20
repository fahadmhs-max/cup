import { FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonActions } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { ScreenNavigationProps } from '../../../types';
import PrimaryButton from '../../../components/primary-button';
import { ICONS } from '../../../constants';

const ApplicationUnderReviewScreen: FC<ScreenNavigationProps> = ({
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const handleBackToHome = (): void => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'BottomNavigator' }],
      }),
    );
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      <View style={styles.content}>
        <View style={styles.iconWrapper}>
          <ICONS.HourGlassIcon />
        </View>
        <Text style={styles.title}>{t('applicationReview.title')}</Text>
        <Text style={styles.subtitle}>{t('applicationReview.subtitle')}</Text>
      </View>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <PrimaryButton
          title={t('applicationReview.backToHome')}
          onPress={handleBackToHome}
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
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 20,
  },
  iconWrapper: {
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    lineHeight: 28,
    textAlign: 'center',
    color: colors.palette.grayFull,
    ...getFontStyle('ExtraBold'),
    letterSpacing: 0.3,
    // letterSpacing: I18nManager.isRTL ? 0 : 0.3,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
    paddingHorizontal: 12,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
});

export default ApplicationUnderReviewScreen;

import { FC, useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { ScreenNavigationProps } from '../../../types';
import { LANGUAGES_OPTIONS } from '../../../constants';
import i18n, {
  changeLanguage,
  willLanguageChangeRequireRestart,
} from '../../../i18n';
import { LanguageLocale } from '../../../i18n/types';
import { onboardingStorage } from '../../../helpers/onboarding-storage';

const ChooseLanguageScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const [selectedLang, setSelectedLang] = useState<string>('en');

  useEffect(() => {
    setSelectedLang(i18n.language || 'en');
  }, []);

  const proceedToWelcome = useCallback(
    async (locale: LanguageLocale): Promise<void> => {
      await onboardingStorage.markLanguageSeen();
      await changeLanguage(locale);

      const needsRestart = willLanguageChangeRequireRestart(locale);

      if (!needsRestart) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Welcome' }],
        });
      }
    },
    [navigation],
  );

  const handleSelectLanguage = useCallback(
    async (locale: string): Promise<void> => {
      try {
        const targetLocale = locale as LanguageLocale;
        setSelectedLang(locale);
        const needsRestart = willLanguageChangeRequireRestart(targetLocale);

        if (!needsRestart) {
          await proceedToWelcome(targetLocale);
          return;
        }

        Alert.alert(t('language.restartTitle'), t('language.restartMessage'), [
          {
            text: t('common.cancel'),
            style: 'cancel',
            onPress: () => {
              setSelectedLang(i18n.language || 'en');
            },
          },
          {
            text: t('language.restartNow'),
            onPress: () => {
              proceedToWelcome(targetLocale);
            },
          },
        ]);
      } catch (err) {
        console.error('Language selection failed:', err);
      }
    },
    [proceedToWelcome, t],
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.content}>
        <View style={styles.optionsWrapper}>
          <Text style={styles.chooseLanguageTxt}>
            Choose Your Language{'\n\n'}
            <Text style={styles.arabicHeading}>اختر لغتك</Text>
          </Text>

          {LANGUAGES_OPTIONS.map(language => {
            const isSelected = selectedLang === language.locale;

            return (
              <TouchableOpacity
                key={language.locale}
                activeOpacity={0.75}
                onPress={() => handleSelectLanguage(language.locale)}
                style={[styles.card, isSelected && styles.selectedCard]}
              >
                <Text style={styles.localeText}>{language.locale}</Text>
                <View style={styles.textContainer}>
                  <Text style={styles.label} numberOfLines={1}>
                    {language.label}
                  </Text>
                  <Text style={styles.desc} numberOfLines={1}>
                    {language.desc}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
          <Text style={styles.settingsTxt}>
            You can change this later in Settings
          </Text>
          <Text style={[styles.settingsTxt, styles.arabicSubtext]}>
            يمكنك تغيير هذا لاحقاً من الإعدادات
          </Text>
        </View>
      </View>
    </View>
  );
};

export default ChooseLanguageScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  optionsWrapper: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  selectedCard: {
    borderColor: colors.palette.primary,
  },
  localeText: {
    color: colors.palette.grayMedium,
    fontSize: 18,
    ...getFontStyle('SemiBold'),
    textTransform: 'uppercase',
  },
  label: {
    color: colors.palette.grayMedium,
    fontSize: 16,
    ...getFontStyle('SemiBold'),
    lineHeight: 20,
  },
  desc: {
    color: colors.palette.grayLight,
    fontSize: 12,
    ...getFontStyle('Regular'),
    lineHeight: 16,
  },
  textContainer: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  chooseLanguageTxt: {
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 80,
    color: colors.palette.grayDark,
    fontSize: 24,
    ...getFontStyle('SemiBold'),
    lineHeight: 32,
  },
  arabicHeading: {
    fontSize: 22,
    color: colors.palette.grayDark,
  },
  settingsTxt: {
    textAlign: 'center',
    fontSize: 12,
    ...getFontStyle('Regular'),
    color: colors.palette.grayMedium,
  },
  arabicSubtext: {
    marginTop: 4,
  },
});

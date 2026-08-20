import { FC, useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import { ScreenNavigationProps } from '../../../types';
import CommonHeader from '../../../components/common-header';
import { LANGUAGES_OPTIONS } from '../../../constants';
import i18n, {
  changeLanguage,
  willLanguageChangeRequireRestart,
} from '../../../i18n';
import { LanguageLocale } from '../../../i18n/types';
import { getFontStyle } from '../../../theme/fonts';
import PrimaryButton from '../../../components/primary-button';
import { formatLocale } from '../../../helpers/utils';
import LanguageRestartModal from '../../../components/modals/language-restart-modal';

const AppLanguageScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const [selectedLang, setSelectedLang] = useState<string>('en');
  const [pendingLocale, setPendingLocale] = useState<LanguageLocale | null>(null);

  useEffect(() => {
    setSelectedLang(i18n.language || 'en');
  }, []);

  const applyLanguageChange = useCallback(
    async (locale: LanguageLocale): Promise<void> => {
      await changeLanguage(locale);
    },
    [],
  );

  const onUpdateSettings = useCallback(async (): Promise<void> => {
    const targetLocale = selectedLang as LanguageLocale;

    if (i18n.language === targetLocale) {
      navigation.goBack();
      return;
    }

    const needsRestart = willLanguageChangeRequireRestart(targetLocale);

    if (!needsRestart) {
      await applyLanguageChange(targetLocale);
      navigation.goBack();
      return;
    }

    setPendingLocale(targetLocale);
  }, [selectedLang, navigation, applyLanguageChange]);

  const handleConfirmRestart = useCallback(() => {
    if (pendingLocale) {
      applyLanguageChange(pendingLocale);
    }
    setPendingLocale(null);
  }, [pendingLocale, applyLanguageChange]);

  const handleCloseRestartModal = useCallback(() => {
    setPendingLocale(null);
  }, []);

  return (
    <View style={styles.container}>
      <CommonHeader
        label={t('profile.language')}
        onPress={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <View style={styles.optionsWrapper}>
          {LANGUAGES_OPTIONS.map((language, index) => {
            const isSelected = selectedLang === language.locale;

            return (
              <TouchableOpacity
                key={index}
                activeOpacity={0.75}
                onPress={() => setSelectedLang(language.locale)}
                style={[styles.card, isSelected && styles.selectedCard]}
              >
                <Text style={styles.localeText}>
                  {formatLocale(language.locale)}
                </Text>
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
        </View>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom || 16 }]}>
        <PrimaryButton
          onPress={onUpdateSettings}
          title={t('profile.updateSettings')}
        />
      </View>

      <LanguageRestartModal
        visible={pendingLocale !== null}
        onClose={handleCloseRestartModal}
        onRestart={handleConfirmRestart}
      />
    </View>
  );
};

export default AppLanguageScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  optionsWrapper: {
    paddingHorizontal: 20,
    marginTop: 20,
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
    writingDirection: 'ltr',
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
  footer: {
    padding: 25,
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
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
});

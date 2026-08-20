import { FC, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { IMAGES } from '../../../constants';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { ScreenNavigationProps } from '../../../types';
import { onboardingStorage } from '../../../helpers/onboarding-storage';

const GetStartedScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const handleGetStarted = useCallback(async () => {
    try {
      await onboardingStorage.markGetStartedSeen();
    } catch (err) {
      console.error('Failed to persist get-started flag:', err);
    }

    navigation.reset({
      index: 0,
      routes: [{ name: 'ChooseLanguage' }],
    });
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />

      <ImageBackground
        source={IMAGES.SPLASH_BG}
        style={styles.background}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(0,0,0,0.55)', 'rgba(0,0,0,0.2)', 'rgba(0,0,0,0.72)']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />

        <View
          style={[
            styles.content,
            {
              paddingTop: insets.top + 28,
              paddingBottom: insets.bottom + 28,
            },
          ]}
        >
          <View style={styles.brandBlock}>
            <Text style={styles.welcomeTo}>{t('welcome.welcomeTo')}</Text>
            <Image
              source={IMAGES.SPLASH_LOGO}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <View style={styles.bottomBlock}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleGetStarted}
              style={styles.ctaButton}
            >
              <Text style={styles.ctaText}>{t('welcome.getStarted')}</Text>
            </TouchableOpacity>

            <Text style={styles.tagline}>{t('welcome.tagline')}</Text>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
};

export default GetStartedScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.palette.dark,
  },
  background: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandBlock: {
    alignItems: 'center',
    gap: 14,
    marginTop: 12,
  },
  welcomeTo: {
    fontSize: 30,
    lineHeight: 36,
    color: colors.palette.white,
    textAlign: 'center',
    ...getFontStyle('Bold'),
  },
  logo: {
    width: 150,
    height: 150 * (464 / 388),
  },
  bottomBlock: {
    width: '100%',
    alignItems: 'center',
    gap: 18,
  },
  ctaButton: {
    width: '100%',
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.38)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaText: {
    fontSize: 16,
    color: colors.palette.white,
    ...getFontStyle('SemiBold'),
  },
  tagline: {
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(255,255,255,0.92)',
    textAlign: 'center',
    ...getFontStyle('Medium'),
  },
});

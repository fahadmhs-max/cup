import { FC, useCallback, useMemo, useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  FlatList,
  NativeSyntheticEvent,
  NativeScrollEvent,
  I18nManager,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { OnboardingSlide, ScreenNavigationProps } from '../../../types';
import { ICONS, ONBOARDING_SLIDES_KEYS } from '../../../constants';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../../../theme/dimentions';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { onboardingStorage } from '../../../helpers/onboarding-storage';

const WelcomeScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const listRef = useRef<FlatList<OnboardingSlide>>(null);

  const [activeIndex, setActiveIndex] = useState<number>(0);

  const slides: OnboardingSlide[] = useMemo(
    () =>
      ONBOARDING_SLIDES_KEYS.map(slide => ({
        id: slide.id,
        image: slide.image,
        title: t(slide.titleKey),
        description: t(slide.descriptionKey),
      })),
    [t],
  );

  const isLastSlide = activeIndex === slides.length - 1;

  const goToSlide = useCallback((index: number) => {
    listRef.current?.scrollToIndex({ index, animated: true });
  }, []);

  const completeOnboarding = useCallback(async () => {
    try {
      await onboardingStorage.markWelcomeSeen();
    } catch (err) {
      console.error('Failed to persist onboarding flag:', err);
    }

    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  }, [navigation]);

  const handleNext = useCallback(() => {
    if (isLastSlide) {
      completeOnboarding();
      return;
    }

    goToSlide(activeIndex + 1);
  }, [activeIndex, isLastSlide, goToSlide, completeOnboarding]);

  const handleSkip = useCallback(() => {
    completeOnboarding();
  }, [completeOnboarding]);

  const handleScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = e.nativeEvent.contentOffset.x;
      const contentWidth = e.nativeEvent.contentSize.width;
      const layoutWidth = e.nativeEvent.layoutMeasurement.width;

      let index: number;

      if (I18nManager.isRTL) {
        const maxOffset = contentWidth - layoutWidth;
        const reversedOffset = maxOffset - offsetX;
        index = Math.round(reversedOffset / SCREEN_WIDTH);
      } else {
        index = Math.round(offsetX / SCREEN_WIDTH);
      }

      index = Math.max(0, Math.min(index, slides.length - 1));

      if (index !== activeIndex) setActiveIndex(index);
    },
    [activeIndex, slides.length],
  );

  const renderItem = useCallback(
    ({ item }: { item: OnboardingSlide }) => (
      <ImageBackground
        source={item.image}
        style={styles.slide}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.45)', 'rgba(0,0,0,0.85)']}
          locations={[0.35, 0.65, 1]}
          style={StyleSheet.absoluteFill}
        />
      </ImageBackground>
    ),
    [],
  );

  const keyExtractor = useCallback((item: OnboardingSlide) => item.id, []);

  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: SCREEN_WIDTH,
      offset: SCREEN_WIDTH * index,
      index,
    }),
    [],
  );

  const currentSlide = slides[activeIndex];

  return (
    <View style={styles.container}>
      <FlatList
        ref={listRef}
        data={slides}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        getItemLayout={getItemLayout}
      />

      <TouchableOpacity
        activeOpacity={0.75}
        onPress={handleSkip}
        style={[styles.skipButton, { top: insets.top + 12 }]}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.skipText}>{t('welcome.skip')}</Text>
      </TouchableOpacity>

      <View
        style={[styles.bottomOverlay, { paddingBottom: insets.bottom + 32 }]}
        pointerEvents="box-none"
      >
        <View style={styles.textBlock} pointerEvents="none">
          <Text style={styles.title}>{currentSlide.title}</Text>
          <Text style={styles.description}>{currentSlide.description}</Text>
        </View>

        <View style={styles.controlsRow}>
          <View style={styles.dotsRow}>
            {slides.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  activeIndex === i ? styles.dotActive : styles.dotInactive,
                ]}
              />
            ))}
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleNext}
            style={styles.nextButton}
          >
            <View style={styles.arrowIconWrapper}>
              <ICONS.WelcomeArrowIcon />
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default WelcomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  slide: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  skipButton: {
    position: 'absolute',
    [I18nManager.isRTL ? 'left' : 'right']: 20,
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  skipText: {
    fontSize: 13,
    color: colors.palette.white,
    ...getFontStyle('Medium'),
  },
  bottomOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 24,
  },
  textBlock: {
    gap: 10,
    marginBottom: 18,
  },
  title: {
    fontSize: 26,
    lineHeight: 32,
    color: colors.palette.white,
    ...getFontStyle('Bold'),
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.85)',
    ...getFontStyle('Regular'),
    maxWidth: '78%',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 20,
    backgroundColor: colors.palette.primary,
  },
  dotInactive: {
    width: 6,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  nextButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.palette.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  arrowIconWrapper: {
    transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }],
  },
});

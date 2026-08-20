import { FC, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Pressable,
  FlatList,
  Linking,
  Text,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonActions } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'react-native-linear-gradient';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { ICONS } from '../../../constants';
import { ScreenNavigationProps } from '../../../types';
import { PLATFORM_IOS } from '../../../theme/dimentions';
import NotificationBell from '../../../components/notification-bell';
import CachedImage from '../../../components/cached-image';
import { useBanners, useTrackBannerClick } from '../../../features/banners/banners.hooks';
import { Banner } from '../../../features/banners/banners.types';

const isBannerActionable = (banner: Banner): boolean =>
  banner.targetType === 'external' ? !!banner.linkUrl?.trim() : true;

const TrendingScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const { data: banners, isLoading } = useBanners();
  const { mutate: trackBannerClick } = useTrackBannerClick();

  const goToOffers = useCallback(
    (categoryId?: string) => {
      navigation.dispatch(
        CommonActions.navigate({
          name: 'ListTab',
          params: { screen: 'List', params: { categoryId } },
        }),
      );
    },
    [navigation],
  );

  const handleBannerPress = useCallback(
    (banner: Banner) => {
      trackBannerClick(banner.id);

      switch (banner.targetType) {
        case 'restaurant':
          if (banner.targetId) {
            navigation.navigate('RestaurantDetails', { id: banner.targetId });
          } else {
            goToOffers(); 
          }
          break;
        case 'category':
          goToOffers(banner.targetId);
          break;
        case 'external': {
          const url = banner.linkUrl?.trim();
          if (url) Linking.openURL(url).catch(() => {});
          break;
        }
        case 'offers':
        default:
          goToOffers();
          break;
      }
    },
    [navigation, goToOffers, trackBannerClick],
  );

  const renderBanner = useCallback(
    ({ item }: { item: Banner }) => {
      const actionable = isBannerActionable(item);
      return (
        <Pressable
          disabled={!actionable}
          onPress={() => handleBannerPress(item)}
          style={({ pressed }) => [
            styles.card,
            pressed && actionable && styles.cardPressed,
          ]}
        >
          <CachedImage
            source={{ uri: item.imageUrl }}
            style={styles.bannerImage}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.15)', 'rgba(0,0,0,0.6)']}
            style={styles.overlay}
            pointerEvents="none"
          />
          {actionable && (
            <View style={styles.ctaChip}>
              <Text style={styles.ctaText}>{t('trending.viewOffer')}</Text>
              <ICONS.ArrowRightWhiteIcon />
            </View>
          )}
        </Pressable>
      );
    },
    [handleBannerPress, t],
  );

  const keyExtractor = useCallback((item: Banner) => item.id, []);

  const renderHeader = useCallback(
    () => (
      <View style={styles.titleBlock}>
        <Text style={styles.screenTitle}>{t('trending.title')}</Text>
        <Text style={styles.screenSubtitle}>{t('trending.subtitle')}</Text>
      </View>
    ),
    [t],
  );

  return (
    <View style={styles.container}>
      <View style={[styles.headerWrapper, { paddingTop: insets.top }]}>
        <View style={styles.headerRow}>
          <ICONS.CupAppHeaderIcon />
          <NotificationBell
            onPress={() => navigation.navigate('Notifications')}
          />
        </View>
      </View>

      <FlatList
        data={banners ?? []}
        renderItem={renderBanner}
        keyExtractor={keyExtractor}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 90 },
        ]}
        ItemSeparatorComponent={Separator}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.skeletonWrap}>
              <View style={styles.skeletonCard} />
              <View style={styles.skeletonCard} />
            </View>
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconCircle}>
                <ICONS.TagIcon />
              </View>
              <Text style={styles.emptyTitle}>{t('trending.empty')}</Text>
              <Text style={styles.emptySubtitle}>
                {t('trending.emptySubtitle')}
              </Text>
            </View>
          )
        }
      />
    </View>
  );
};

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingBottom: PLATFORM_IOS ? undefined : 50,
  },
  headerWrapper: {
    backgroundColor: colors.background,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 60,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    flexGrow: 1,
  },
  titleBlock: {
    marginBottom: 16,
  },
  screenTitle: {
    fontSize: 24,
    color: colors.palette.grayDark,
    ...getFontStyle('Bold'),
  },
  screenSubtitle: {
    fontSize: 14,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
    marginTop: 2,
  },
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: colors.palette.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 6,
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
    shadowOpacity: 0.1,
  },
  bannerImage: {
    width: '100%',
    height: 200,
    backgroundColor: colors.palette.halfWhite,
  },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '70%',
  },
  ctaChip: {
    position: 'absolute',
    left: 14,
    bottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.palette.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  ctaText: {
    fontSize: 13,
    color: colors.palette.white,
    ...getFontStyle('SemiBold'),
  },
  separator: {
    height: 18,
  },
  skeletonWrap: {
    gap: 18,
  },
  skeletonCard: {
    width: '100%',
    height: 200,
    borderRadius: 20,
    backgroundColor: colors.palette.halfWhite,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 70,
    paddingHorizontal: 32,
    gap: 8,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.palette.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default TrendingScreen;

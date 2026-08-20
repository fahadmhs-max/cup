import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  FlatList,
  ActivityIndicator,
  ImageSourcePropType,
  RefreshControl,
  Share,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useRoute,
  RouteProp,
  useFocusEffect,
  useIsFocused,
} from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { ICONS } from '../../../constants';
import { RootStackParamsList, ScreenNavigationProps } from '../../../types';
import RestaurantDetailsHeader, {
  HEADER_SHEET_OVERLAP,
} from '../../../components/restaurant-details-header';
import TermsBulletList from '../../../components/terms-bullet-list';
import PrimaryButton from '../../../components/primary-button';
import { SCREEN_WIDTH } from '../../../theme/dimentions';
import TrendingOfferCard, {
  TrendingOffer,
} from '../../../components/cards/trending-offer-card';
import ScheduleRow from '../../../components/cards/info-block-card/schedule-row';
import { openMaps } from '../../../helpers/open-maps';
import { useRestaurant } from '../../../features/restaurants/restaurants.hooks';
import { isRestaurantActive } from '../../../features/restaurants/restaurants.utils';
import {
  useAddFavorite,
  useRemoveFavorite,
} from '../../../features/favorites/favorites.hooks';
import { useAppSelector } from '../../../store/hooks';
import { useCurrentLocation } from '../../../hooks/useCurrentLocation';
import { distanceKmOrNull, formatDistance } from '../../../helpers/distance';
import {
  formatDateRange,
  isOpenNow,
  remainingUntil,
} from '../../../helpers/datetime';
import { Offer } from '../../../features/offers/offers.types';
import { bucketOffersByDisplayStatus } from '../../../features/offers/offers.utils';

const OFFER_CARD_WIDTH = SCREEN_WIDTH - 60;
const OFFER_CARD_SPACING = 12;
const ACCENTS = [colors.palette.primary, colors.palette.blue];

const TERM_KEYS = [
  'terms.validDineInTakeaway',
  'terms.cannotCombineOffers',
  'terms.onePerCustomer',
  'terms.showCodeAtCheckout',
] as const;

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

const toTrendingOffer = (
  o: Offer,
  index: number,
  fallbackLogoUrl?: string,
): TrendingOffer => ({
  id: o.id,
  title: o.title,
  description: o.description,
  startTime: o.happyHour.startTime,
  endTime: o.happyHour.endTime,
  startDate: formatDateRange(o.startDate, o.startDate).split(' - ')[0],
  endDate: formatDateRange(o.endDate, o.endDate).split(' - ')[0],
  remaining: remainingUntil(o.endDate),
  image: {
    uri: o.images?.[0] ?? fallbackLogoUrl ?? '',
  } as ImageSourcePropType,
  accentColor: ACCENTS[index % ACCENTS.length],
});

const RestaurantDetailsScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const route = useRoute<RouteProp<RootStackParamsList, 'RestaurantDetails'>>();
  const id = route.params?.id ?? undefined;

  const isAuthenticated = useAppSelector(s => s.auth.isAuthenticated);
  const { coords } = useCurrentLocation();
  const isFocused = useIsFocused();
  // Poll while the screen is focused so an offer's `displayStatus` (evaluated
  // by the backend at request time) moves it between the Upcoming/Active
  // sections as its happy-hour window starts or ends.
  const {
    data: restaurant,
    isLoading,
    refetch,
  } = useRestaurant(id ?? undefined, isFocused ? 60 * 1000 : false);
  const addFavorite = useAddFavorite();
  const removeFavorite = useRemoveFavorite();

  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  useEffect(() => {
    setIsFavorite(restaurant?.isFavorited ?? false);
  }, [restaurant?.isFavorited]);

  // Re-fetch on focus so returning to the screen reflects the current window.
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const terms = useMemo(() => TERM_KEYS.map(key => t(key)), [t]);

  const headerImages: ImageSourcePropType[] = useMemo(() => {
    const urls =
      restaurant?.coverImages && restaurant.coverImages.length > 0
        ? restaurant.coverImages
        : restaurant?.restaurantLogoUrl
        ? [restaurant.restaurantLogoUrl]
        : [];
    return urls.map(uri => ({ uri }));
  }, [restaurant]);

  // `displayStatus` is the single source of truth for these buckets — the app
  // does NOT compare happy-hour times against the device clock. 'ended',
  // 'expired' and 'inactive' offers land in neither section (hidden).
  const { activeOffers, upcomingOffers } = useMemo(() => {
    const logoUrl = restaurant?.restaurantLogoUrl;
    const { activeOffers: active, upcomingOffers: upcoming } =
      bucketOffersByDisplayStatus(restaurant?.offers ?? []);
    return {
      activeOffers: active.map((o, i) => toTrendingOffer(o, i, logoUrl)),
      upcomingOffers: upcoming.map((o, i) => toTrendingOffer(o, i, logoUrl)),
    };
  }, [restaurant]);

  // Count only the offers actually shown (active + upcoming) so the badge never
  // contradicts the sections — a backend `offersCount` includes hidden
  // (ended/expired/inactive) offers and would read "1 Offer" over an empty list.
  const offersCount = activeOffers.length + upcomingOffers.length;
  const hasVisibleOffers = offersCount > 0;

  const openState = useMemo(() => {
    if (!isRestaurantActive(restaurant)) return { open: false };
    const { closesAt } = isOpenNow(restaurant?.operatingHours);
    return { open: true, closesAt };
  }, [restaurant]);

  const distanceLabel = formatDistance(distanceKmOrNull(coords, restaurant));

  const toggleFavorite = useCallback(() => {
    if (!isAuthenticated || !restaurant) return;
    const next = !isFavorite;
    setIsFavorite(next);
    if (next) {
      addFavorite.mutate(restaurant.id, {
        onError: () => setIsFavorite(false),
      });
    } else {
      removeFavorite.mutate(restaurant.id, {
        onError: () => setIsFavorite(true),
      });
    }
  }, [isAuthenticated, restaurant, isFavorite, addFavorite, removeFavorite]);

  const handleShare = useCallback(async () => {
    if (!restaurant) return;

    const mapsUrl =
      restaurant.locationUrl ||
      (restaurant.latitude != null && restaurant.longitude != null
        ? `https://www.google.com/maps/search/?api=1&query=${restaurant.latitude},${restaurant.longitude}`
        : undefined);

    const message = [
      t('restaurantDetails.shareMessage', { name: restaurant.storeName }),
      restaurant.address,
      mapsUrl,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await Share.share({ title: restaurant.storeName, message });
    } catch {}
  }, [restaurant, t]);

  const handleGetDirections = useCallback(() => {
    if (restaurant?.latitude == null || restaurant?.longitude == null) return;
    openMaps({
      latitude: restaurant.latitude,
      longitude: restaurant.longitude,
      label: restaurant.storeName,
      directions: true,
    });
  }, [restaurant]);

  const renderOffer = useCallback(
    ({ item }: { item: TrendingOffer }) => (
      <View style={{ width: OFFER_CARD_WIDTH }}>
        <TrendingOfferCard offer={item} />
      </View>
    ),
    [],
  );

  const offerKeyExtractor = useCallback((item: TrendingOffer) => item.id, []);

  const renderOffersList = useCallback(
    (data: TrendingOffer[]) => (
      <FlatList
        data={data}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={offerKeyExtractor}
        renderItem={renderOffer}
        snapToInterval={OFFER_CARD_WIDTH + OFFER_CARD_SPACING}
        decelerationRate="fast"
        contentContainerStyle={styles.offersList}
        ItemSeparatorComponent={OfferSeparator}
      />
    ),
    [offerKeyExtractor, renderOffer],
  );

  if (isLoading || !restaurant) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator color={colors.palette.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <RestaurantDetailsHeader
        images={headerImages}
        topInset={insets.top}
        onBackPress={() => navigation.goBack()}
        onSharePress={handleShare}
        onFavoritePress={isAuthenticated ? toggleFavorite : undefined}
        isFavorite={isFavorite}
      />

      <ScrollView
        style={styles.scrollRegion}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.palette.primary}
            colors={[colors.palette.primary]}
          />
        }
      >
        <View style={styles.panel}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{restaurant.storeName}</Text>
            <View style={styles.offersBadge}>
              <Text style={styles.offersBadgeText}>
                {t('restaurantDetails.offersCount', {
                  count: offersCount,
                })}
              </Text>
            </View>
          </View>

          {!!restaurant.category?.title && (
            <Text style={styles.categoryLine}>
              {[restaurant.category?.title, restaurant.priceTier]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          )}

          <View style={styles.statusRow}>
            <Text style={openState.open ? styles.openText : styles.closedText}>
              {openState.open
                ? t('restaurantDetails.openNow')
                : t('restaurantDetails.closedNow')}
            </Text>
            {!!openState.closesAt && openState.open && (
              <>
                <Text style={styles.divDot}>·</Text>
                <Text style={styles.statusMeta}>
                  {t('restaurantDetails.closesAt', {
                    time: openState.closesAt,
                  })}
                </Text>
              </>
            )}
            {!!distanceLabel && (
              <>
                <Text style={styles.divDot}>·</Text>
                <View style={styles.distanceRow}>
                  <ICONS.LocationPinIcon />
                  <Text style={styles.distance}>{distanceLabel}</Text>
                </View>
              </>
            )}
          </View>

          <View style={styles.topDivider} />

          {activeOffers.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>
                {t('restaurantDetails.activeOffers')}
              </Text>
              {renderOffersList(activeOffers)}
            </>
          )}

          {upcomingOffers.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>
                {t('restaurantDetails.upcomingOffers')}
              </Text>
              {renderOffersList(upcomingOffers)}
            </>
          )}

          {!hasVisibleOffers && (
            <View style={styles.offersEmpty}>
              <Text style={styles.offersEmptyTitle}>
                {t('restaurantDetails.noOffersNow')}
              </Text>
              <Text style={styles.offersEmptySubtitle}>
                {t('restaurantDetails.noOffersNowSubtitle')}
              </Text>
            </View>
          )}

          <Text style={styles.sectionTitle}>
            {t('restaurantDetails.locationAndHours')}
          </Text>
          <View style={styles.locationCard}>
            <View style={styles.locationRow}>
              <View style={styles.iconBubble}>
                <ICONS.LocationGrayIcon />
              </View>
              <Text style={styles.addressText}>{restaurant.address}</Text>
            </View>

            {!!restaurant.operatingHours?.length && (
              <>
                <View style={styles.cardDivider} />
                <ScheduleRow
                  icon={<ICONS.ClockGrayIcon />}
                  entries={restaurant.operatingHours.map(h => ({
                    day: cap(h.day),
                    time: `${h.openingTime} - ${h.closingTime}`,
                  }))}
                />
              </>
            )}
          </View>

          <Text style={styles.sectionTitle}>
            {t('restaurantDetails.termsAndConditions')}
          </Text>
          <TermsBulletList items={terms} />
        </View>
      </ScrollView>

      {restaurant.latitude != null && restaurant.longitude != null && (
        <View
          style={[
            styles.footerBar,
            { paddingBottom: Math.max(insets.bottom, 12) },
          ]}
        >
          <PrimaryButton
            title={t('restaurantDetails.getDirections')}
            onPress={handleGetDirections}
          />
        </View>
      )}
    </View>
  );
};

const OfferSeparator = () => <View style={{ width: OFFER_CARD_SPACING }} />;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollRegion: {
    flex: 1,
    marginTop: -HEADER_SHEET_OVERLAP,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    flexGrow: 1,
  },
  panel: {
    flexGrow: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 12,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    flex: 1,
    fontSize: 20,
    color: colors.palette.grayFull,
    ...getFontStyle('SemiBold'),
  },
  offersBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.palette.grayDark,
  },
  offersBadgeText: {
    fontSize: 12,
    color: colors.palette.white,
    ...getFontStyle('Medium'),
  },
  categoryLine: {
    fontSize: 14,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
    marginTop: -8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: -6,
  },
  openText: {
    fontSize: 14,
    color: colors.palette.green,
    ...getFontStyle('Medium'),
  },
  closedText: {
    fontSize: 14,
    color: colors.palette.primary,
    ...getFontStyle('Medium'),
  },
  statusMeta: {
    fontSize: 14,
    color: colors.palette.grayDark,
    ...getFontStyle('Medium'),
  },
  divDot: {
    fontSize: 14,
    color: colors.palette.gray300,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  distance: {
    fontSize: 14,
    color: colors.palette.grayDark,
    ...getFontStyle('Medium'),
  },
  topDivider: {
    height: 1,
    backgroundColor: colors.lightBorderColor,
    marginVertical: 4,
  },
  sectionTitle: {
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
  },
  offersList: {},
  offersEmpty: {
    paddingVertical: 20,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.palette.halfWhite,
    alignItems: 'center',
    gap: 4,
  },
  offersEmptyTitle: {
    fontSize: 15,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
    textAlign: 'center',
  },
  offersEmptySubtitle: {
    fontSize: 13,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
    textAlign: 'center',
  },
  locationCard: {
    borderRadius: 12,
    backgroundColor: colors.palette.white,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 4,
  },
  iconBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.palette.halfWhite,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addressText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: colors.palette.grayMedium,
    ...getFontStyle('Medium'),
    paddingTop: 6,
  },
  cardDivider: {
    height: 1,
    backgroundColor: colors.lightBorderColor,
    marginVertical: 8,
  },
  footerBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.lightBorderColor,
  },
});

export default RestaurantDetailsScreen;

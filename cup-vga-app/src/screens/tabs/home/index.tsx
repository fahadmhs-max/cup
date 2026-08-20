import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  FlatList,
  AppState,
  Platform,
  I18nManager,
  ViewToken,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { colors } from '../../../theme/colors';
import { ICONS } from '../../../constants';
import { ScreenNavigationProps } from '../../../types';
import { BOTTOM_NAV_HEIGHT } from '../../../theme/dimentions';
import NotificationBell from '../../../components/notification-bell';
import CategoryChips, { Category } from '../../../components/category-chips';
import OfferMapMarker, {
  MarkerVariant,
} from '../../../components/offer-map-marker';
import MapOfferCard, {
  CARD_WIDTH,
  MapOffer,
} from '../../../components/cards/map-offer-card';
import MapLoadingOverlay from '../../../components/map-loading-overlay';
import { useCategories } from '../../../features/categories/categories.hooks';
import { useDiscoverAllOffers } from '../../../features/offers/offers.hooks';
import { Offer } from '../../../features/offers/offers.types';
import { getOfferDisplayStatus } from '../../../features/offers/offers.utils';
import { offerKeys } from '../../../api/queryKeys';
import { useCurrentLocation } from '../../../hooks/useCurrentLocation';
import { distanceKmOrNull, formatDistance } from '../../../helpers/distance';
import { formatDateRange } from '../../../helpers/datetime';

const CARD_SPACING = 12;
const SIDE_PADDING = 20;
const SEARCH_RADIUS_KM = 100;

const OfferMarker: FC<{
  marker: MapMarker;
  variant: MarkerVariant;
  onPress: () => void;
}> = ({ marker, variant, onPress }) => {
  const [tracksViewChanges, setTracksViewChanges] = useState(true);

  useEffect(() => {
    setTracksViewChanges(true);
  }, [variant]);

  const handleLayout = useCallback(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setTracksViewChanges(false));
    });
  }, []);

  useEffect(() => {
    if (!tracksViewChanges) return;
    const timer = setTimeout(() => setTracksViewChanges(false), 600);
    return () => clearTimeout(timer);
  }, [tracksViewChanges]);

  return (
    <Marker
      coordinate={{ latitude: marker.latitude, longitude: marker.longitude }}
      onPress={onPress}
      anchor={{ x: 0.5, y: 1 }}
      tracksViewChanges={tracksViewChanges}
    >
      <OfferMapMarker
        discount={marker.discount}
        time={marker.time}
        variant={variant}
        onLayout={handleLayout}
      />
    </Marker>
  );
};

interface MapMarker extends MapOffer {
  restaurantId: string;
  latitude: number;
  longitude: number;
  discount: string;
  status: 'active' | 'upcoming';
}

const INITIAL_REGION: Region = {
  latitude: 29.3759,
  longitude: 47.9774,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

const HomeScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const mapRef = useRef<MapView>(null);
  const cardListRef = useRef<FlatList<MapMarker>>(null);

  const [category, setCategory] = useState<string>('');
  const [activeRestaurantId, setActiveRestaurantId] = useState<string | null>(
    null,
  );
  const [mapReady, setMapReady] = useState<boolean>(false);

  const queryClient = useQueryClient();
  const isFocused = useIsFocused();

  const { coords } = useCurrentLocation();
  const { data: categoriesPage } = useCategories({ limit: 20 });

  const discoverParams = {
    categoryId: category || undefined,
    lat: coords?.latitude,
    lng: coords?.longitude,
    radiusKm: coords ? SEARCH_RADIUS_KM : undefined,
  };
  const refetchInterval = isFocused ? 30 * 1000 : 5 * 60 * 1000;

  const {
    data: activeData,
    hasNextPage: activeHasNextPage,
    fetchNextPage: fetchActiveNextPage,
    isLoading: activeIsLoading,
  } = useDiscoverAllOffers(
    { ...discoverParams, feed: 'active' },
    true,
    refetchInterval,
  );

  const {
    data: upcomingData,
    hasNextPage: upcomingHasNextPage,
    fetchNextPage: fetchUpcomingNextPage,
    isLoading: upcomingIsLoading,
  } = useDiscoverAllOffers(
    { ...discoverParams, feed: 'upcoming' },
    true,
    refetchInterval,
  );

  const isOffersLoading = activeIsLoading || upcomingIsLoading;

  useEffect(() => {
    if (activeHasNextPage) fetchActiveNextPage();
  }, [activeHasNextPage, fetchActiveNextPage]);

  useEffect(() => {
    if (upcomingHasNextPage) fetchUpcomingNextPage();
  }, [upcomingHasNextPage, fetchUpcomingNextPage]);

  useEffect(() => {
    if (mapReady) return;

    const timer = setTimeout(() => setMapReady(true), 5000);

    return () => clearTimeout(timer);
  }, [mapReady]);

  const showMapLoader = !mapReady || isOffersLoading;

  const allOffers = useMemo<Offer[]>(() => {
    const merged = [
      ...(activeData?.pages.flatMap(p => p.data) ?? []),
      ...(upcomingData?.pages.flatMap(p => p.data) ?? []),
    ];

    const byId = new Map<string, Offer>();

    for (const offer of merged) {
      if (!byId.has(offer.id)) byId.set(offer.id, offer);
    }

    return Array.from(byId.values());
  }, [activeData, upcomingData]);

  useFocusEffect(
    useCallback(() => {
      queryClient.invalidateQueries({ queryKey: offerKeys.mapDiscovers() });
    }, [queryClient]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        queryClient.invalidateQueries({ queryKey: offerKeys.mapDiscovers() });
      }
    });

    return () => subscription.remove();
  }, [queryClient]);

  const CATEGORIES: Category<string>[] = useMemo(
    () => [
      { label: t('categories.all'), value: '' },
      ...(categoriesPage?.data ?? []).map(c => ({
        label: c.title,
        value: c.id,
      })),
    ],
    [categoriesPage, t],
  );

  const toMapMarker = useCallback(
    (o: Offer, latitude: number, longitude: number): MapMarker => ({
      id: o.id,
      restaurantId: o.restaurantId,
      name: o.restaurant?.storeName ?? o.title,
      distance: formatDistance(
        distanceKmOrNull(coords, { latitude, longitude }),
      ),
      imageUrl: o.images?.[0] ?? o.restaurant?.restaurantLogoUrl,
      offerTitle: o.title,
      time: `${o.happyHour.startTime} - ${o.happyHour.endTime}`,
      dateRange: formatDateRange(o.startDate, o.endDate),
      latitude,
      longitude,
      discount: o.isFree ? t('common.free') : `${o.discount ?? 0}%`,
      status: getOfferDisplayStatus(o) === 'active' ? 'active' : 'upcoming',
    }),
    [coords, t],
  );

  const visibleOffers = useMemo(
    () =>
      allOffers
        .filter((o: Offer) => {
          const displayStatus = getOfferDisplayStatus(o);
          return displayStatus === 'active' || displayStatus === 'upcoming';
        })
        .map(o => ({
          offer: o,
          latitude: o.latitude ?? o.restaurant?.latitude ?? null,
          longitude: o.longitude ?? o.restaurant?.longitude ?? null,
        }))
        .filter(
          (m): m is { offer: Offer; latitude: number; longitude: number } =>
            m.latitude != null && m.longitude != null,
        ),
    [allOffers],
  );

  const markers = useMemo<MapMarker[]>(
    () =>
      visibleOffers.map(({ offer, latitude, longitude }) =>
        toMapMarker(offer, latitude, longitude),
      ),
    [visibleOffers, toMapMarker],
  );

  const cards = useMemo<MapMarker[]>(() => {
    const latestByRestaurant = new Map<
      string,
      { offer: Offer; latitude: number; longitude: number }
    >();
    for (const item of visibleOffers) {
      const current = latestByRestaurant.get(item.offer.restaurantId);

      if (
        !current ||
        new Date(item.offer.createdAt).getTime() >
          new Date(current.offer.createdAt).getTime()
      ) {
        latestByRestaurant.set(item.offer.restaurantId, item);
      }
    }

    return Array.from(latestByRestaurant.values()).map(
      ({ offer, latitude, longitude }) =>
        toMapMarker(offer, latitude, longitude),
    );
  }, [visibleOffers, toMapMarker]);

  const activeIndex = activeRestaurantId
    ? cards.findIndex(c => c.restaurantId === activeRestaurantId)
    : -1;

  useEffect(() => {
    if (activeRestaurantId && activeIndex < 0) setActiveRestaurantId(null);
  }, [activeRestaurantId, activeIndex]);

  useEffect(() => {
    if (activeIndex < 0) return;

    requestAnimationFrame(() => {
      cardListRef.current?.scrollToIndex({
        index: activeIndex,
        animated: false,
      });
    });
  }, [activeIndex]);

  const regionForCoords = useCallback(
    (latitude: number, longitude: number): Region => ({
      latitude,
      longitude,
      latitudeDelta: INITIAL_REGION.latitudeDelta,
      longitudeDelta: INITIAL_REGION.longitudeDelta,
    }),
    [],
  );

  const centeredOnce = useRef(false);
  const fittedOnce = useRef(false);
  const currentRegionRef = useRef<Region>(INITIAL_REGION);

  useEffect(() => {
    if (!mapReady) return;

    if (coords && !centeredOnce.current) {
      centeredOnce.current = true;
      mapRef.current?.animateToRegion(
        regionForCoords(coords.latitude, coords.longitude),
        500,
      );
      return;
    }

    if (
      !coords &&
      !centeredOnce.current &&
      !fittedOnce.current &&
      markers.length > 0
    ) {
      fittedOnce.current = true;
      mapRef.current?.fitToCoordinates(
        markers.map(m => ({ latitude: m.latitude, longitude: m.longitude })),
        {
          edgePadding: { top: 100, right: 80, bottom: 260, left: 80 },
          animated: true,
        },
      );
    }
  }, [coords, markers, regionForCoords, mapReady]);

  useEffect(() => {
    if (!mapReady || Platform.OS !== 'android' || markers.length === 0) {
      return;
    }

    mapRef.current?.animateToRegion(currentRegionRef.current, 1);
  }, [mapReady, markers.length]);

  const handleCenterLocation = useCallback(() => {
    const target = coords
      ? regionForCoords(coords.latitude, coords.longitude)
      : INITIAL_REGION;

    mapRef.current?.animateToRegion(target, 500);
  }, [coords, regionForCoords]);

  const handleMarkerPress = useCallback(
    (marker: MapMarker) => {
      setActiveRestaurantId(marker.restaurantId);

      mapRef.current?.animateToRegion(
        regionForCoords(marker.latitude, marker.longitude),
        400,
      );
    },
    [regionForCoords],
  );

  const handleMapPress = useCallback((e: any) => {
    if (e?.nativeEvent?.action === 'marker-press') return;
    setActiveRestaurantId(null);
  }, []);

  const activeRestaurantIdRef = useRef(activeRestaurantId);

  useEffect(() => {
    activeRestaurantIdRef.current = activeRestaurantId;
  }, [activeRestaurantId]);

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 60,
    minimumViewTime: 100,
  }).current;

  const handleViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      const card = viewableItems.find(v => v.isViewable)?.item as
        | MapMarker
        | undefined;

      if (!card || card.restaurantId === activeRestaurantIdRef.current) {
        return;
      }

      setActiveRestaurantId(card.restaurantId);

      mapRef.current?.animateToRegion(
        regionForCoords(card.latitude, card.longitude),
        400,
      );
    },
  ).current;

  const getMarkerVariant = useCallback(
    (marker: MapMarker): MarkerVariant => {
      if (marker.restaurantId === activeRestaurantId) {
        return marker.status === 'upcoming' ? 'selectedUpcoming' : 'selected';
      }

      return marker.status === 'active' ? 'active' : 'upcoming';
    },
    [activeRestaurantId],
  );

  const renderCard = useCallback(
    ({ item }: { item: MapMarker }) => (
      <MapOfferCard
        onPress={() =>
          navigation.navigate('RestaurantDetails', { id: item.restaurantId })
        }
        offer={item}
      />
    ),
    [navigation],
  );

  const keyExtractor = useCallback((item: MapMarker) => item.id, []);

  return (
    <View style={styles.container}>
      <View style={styles.topSection}>
        <View style={[styles.headerWrapper, { paddingTop: insets.top }]}>
          <View style={styles.headerRow}>
            <ICONS.CupAppHeaderIcon />
            <NotificationBell
              onPress={() => navigation.navigate('Notifications')}
            />
          </View>
          <View style={styles.categoriesWrap}>
            <CategoryChips<string>
              categories={CATEGORIES}
              value={category}
              onChange={setCategory}
            />
          </View>
        </View>
      </View>

      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
          style={StyleSheet.absoluteFill}
          initialRegion={INITIAL_REGION}
          showsUserLocation
          showsMyLocationButton={false}
          showsCompass={false}
          toolbarEnabled={false}
          onMapReady={() => setMapReady(true)}
          onPress={handleMapPress}
          onRegionChangeComplete={region => {
            currentRegionRef.current = region;
          }}
        >
          {markers.map(marker => (
            <OfferMarker
              key={marker.id}
              marker={marker}
              variant={getMarkerVariant(marker)}
              onPress={() => handleMarkerPress(marker)}
            />
          ))}
        </MapView>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleCenterLocation}
          style={styles.centerButton}
        >
          <ICONS.MapNavigationIcon />
        </TouchableOpacity>
        <MapLoadingOverlay visible={showMapLoader} />
      </View>

      {activeIndex >= 0 && cards.length > 0 && (
        <View
          style={[
            styles.cardsContainer,
            { bottom: insets.bottom + BOTTOM_NAV_HEIGHT + 12 },
          ]}
        >
          <FlatList
            ref={cardListRef}
            data={cards}
            renderItem={renderCard}
            keyExtractor={keyExtractor}
            horizontal
            inverted={I18nManager.isRTL}
            showsHorizontalScrollIndicator={false}
            pagingEnabled={false}
            snapToInterval={CARD_WIDTH + CARD_SPACING}
            decelerationRate="fast"
            initialScrollIndex={activeIndex}
            // eslint-disable-next-line react-native/no-inline-styles
            contentContainerStyle={{
              paddingHorizontal: SIDE_PADDING,
              paddingVertical: 6,
              gap: CARD_SPACING,
            }}
            viewabilityConfig={viewabilityConfig}
            onViewableItemsChanged={handleViewableItemsChanged}
            getItemLayout={(_, index) => ({
              length: CARD_WIDTH + CARD_SPACING,
              offset: (CARD_WIDTH + CARD_SPACING) * index,
              index,
            })}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topSection: {
    backgroundColor: colors.background,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 52,
  },
  categoriesWrap: {
    paddingTop: 4,
    paddingBottom: 10,
  },
  mapContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  centerButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.palette.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  cardsContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  headerWrapper: {
    backgroundColor: colors.background,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
});

export default HomeScreen;

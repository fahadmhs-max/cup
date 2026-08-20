import { FC, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  I18nManager,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'react-native-linear-gradient';
import { StackNavigation } from '../../../types';
import { ICONS } from '../../../constants';
import { getFontStyle } from '../../../theme/fonts';
import { colors } from '../../../theme/colors';
import CachedImage from '../../cached-image';
import { Restaurant } from '../../../features/restaurants/restaurants.types';
import { isRestaurantActive } from '../../../features/restaurants/restaurants.utils';
import {
  useAddFavorite,
  useRemoveFavorite,
} from '../../../features/favorites/favorites.hooks';
import { useAppSelector } from '../../../store/hooks';

interface RestaurantCardProps {
  item: Restaurant;
  /** Pre-computed "X km" label from the device location (optional). */
  distanceLabel?: string;
}

const RestaurantCard: FC<RestaurantCardProps> = ({ item, distanceLabel }) => {
  const { t } = useTranslation();
  const navigation = useNavigation<StackNavigation>();
  const isAuthenticated = useAppSelector(s => s.auth.isAuthenticated);

  const addFavorite = useAddFavorite();
  const removeFavorite = useRemoveFavorite();

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isFavorited, setIsFavorited] = useState<boolean>(
    item.isFavorited ?? false,
  );
  const [cardWidth, setCardWidth] = useState<number>(0);

  useEffect(() => {
    setIsFavorited(item.isFavorited ?? false);
  }, [item.isFavorited]);

  const isOpen = isRestaurantActive(item);

  // Gallery: prefer cover images, fall back to the logo so there's always art.
  const images =
    item.coverImages && item.coverImages.length > 0
      ? item.coverImages
      : [item.restaurantLogoUrl].filter(Boolean);

  const handleCardLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w !== cardWidth) setCardWidth(w);
  };

  const viewabilityConfig = useRef({
    viewAreaCoveragePercentThreshold: 50,
  });

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems?.length > 0) {
      setActiveIndex(viewableItems[0].index || 0);
    }
  });

  const handleOpenDetails = () =>
    navigation.navigate('RestaurantDetails', { id: item.id });

  const toggleFavorite = () => {
    if (!isAuthenticated) return;
    const next = !isFavorited;
    setIsFavorited(next); // optimistic
    if (next) {
      addFavorite.mutate(item.id, { onError: () => setIsFavorited(false) });
    } else {
      removeFavorite.mutate(item.id, { onError: () => setIsFavorited(true) });
    }
  };

  return (
    <View style={styles.cardShadow} onLayout={handleCardLayout}>
      <View style={styles.card}>
        <View style={[styles.imageWrapper, { width: cardWidth || undefined }]}>
          {cardWidth > 0 && (
            <FlatList
              data={images}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, index) => index.toString()}
              renderItem={({ item: img }) => (
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={handleOpenDetails}
                >
                  <CachedImage
                    source={{ uri: img }}
                    style={[styles.image, { width: cardWidth }]}
                  />
                </TouchableOpacity>
              )}
              onViewableItemsChanged={onViewableItemsChanged.current}
              viewabilityConfig={viewabilityConfig.current}
              inverted={I18nManager.isRTL}
            />
          )}

          {isAuthenticated && (
            <TouchableOpacity
              activeOpacity={0.75}
              style={styles.heartIconContainer}
              hitSlop={8}
              onPress={toggleFavorite}
            >
              {isFavorited ? (
                <ICONS.HeartCircleFilledIcon />
              ) : (
                <ICONS.HeartCircleIcon />
              )}
            </TouchableOpacity>
          )}

          <LinearGradient
            colors={['rgba(0,0,0,0.0)', 'rgba(0,0,0,0.55)']}
            style={styles.overlay}
            pointerEvents="none"
          />

          <View style={styles.dotsContainer} pointerEvents="none">
            {images.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  activeIndex === index ? styles.activeDot : styles.inactiveDot,
                ]}
              />
            ))}
          </View>
        </View>

        <TouchableOpacity
          onPress={handleOpenDetails}
          activeOpacity={0.75}
          style={styles.content}
        >
          <View style={styles.titleContainer}>
            <Text style={styles.title}>{item.storeName}</Text>
            {!!distanceLabel && (
              <View style={styles.locIconContainer}>
                <ICONS.LocationIcon />
                <Text style={styles.distance}>{distanceLabel}</Text>
              </View>
            )}
          </View>
          <View style={styles.addressContainer}>
            <Text style={styles.address} numberOfLines={1}>
              {item.address}
            </Text>
            <View style={styles.chip}>
              <Text style={styles.chipTxt}>
                {t('restaurants.offers', { count: item.offersCount ?? 0 })}
              </Text>
            </View>
          </View>
          <View style={styles.priceContainer}>
            <Text style={isOpen ? styles.openText : styles.closedText}>
              {isOpen ? t('restaurants.open') : t('restaurants.closed')}
            </Text>
            {!!item.category?.title && <Text style={styles.statusDot}>·</Text>}
            <Text style={styles.txt}>{item.category?.title ?? ''}</Text>
            <Text style={styles.txt}>{item.priceTier ?? ''}</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default RestaurantCard;

const styles = StyleSheet.create({
  cardShadow: {
    marginBottom: 20,
    borderRadius: 12,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  card: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  imageWrapper: {
    height: 200,
    position: 'relative',
  },
  image: {
    height: 200,
    resizeMode: 'cover',
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    zIndex: 10,
    elevation: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 3,
  },
  activeDot: {
    backgroundColor: '#fff',
    width: 6,
    height: 6,
  },
  inactiveDot: {
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  content: {
    padding: 12,
  },
  title: {
    fontSize: 18,
    ...getFontStyle('SemiBold'),
    color: colors.palette.grayDark,
    flex: 1,
    marginRight: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  locIconContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 3,
  },
  addressContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  distance: {
    ...getFontStyle('SemiBold'),
    fontSize: 14,
    color: colors.palette.primary,
  },
  address: {
    fontSize: 14,
    ...getFontStyle('Regular'),
    color: colors.palette.grayDark,
    flex: 1,
  },
  chip: {
    backgroundColor: colors.palette.grayDark,
    borderRadius: 58,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  chipTxt: {
    fontSize: 12,
    ...getFontStyle('Medium'),
    color: colors.palette.white,
  },
  txt: {
    color: colors.palette.grayDark,
    fontSize: 14,
    ...getFontStyle('Regular'),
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
  statusDot: {
    fontSize: 14,
    color: colors.palette.gray300,
  },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '60%',
  },
  heartIconContainer: {
    position: 'absolute',
    top: 14,
    right: 14,
    zIndex: 20,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(107, 114, 128, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

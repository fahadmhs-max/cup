import { FC, useRef, useState } from 'react';
import {
  View,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ImageSourcePropType,
  StatusBar,
  I18nManager,
  ViewToken,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors } from '../../theme/colors';
import { SCREEN_WIDTH } from '../../theme/dimentions';
import { ICONS } from '../../constants';

export const HEADER_IMAGE_HEIGHT = 250;
export const HEADER_SHEET_OVERLAP = 24;

interface RestaurantDetailsHeaderProps {
  images: ImageSourcePropType[];
  onBackPress: () => void;
  onSharePress?: () => void;
  onFavoritePress?: () => void;
  isFavorite?: boolean;
  topInset: number;
}

const RestaurantDetailsHeader: FC<RestaurantDetailsHeaderProps> = ({
  images,
  onBackPress,
  onSharePress,
  onFavoritePress,
  isFavorite,
  topInset,
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 60 });

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      const first = viewableItems[0];
      if (first?.index != null) {
        setActiveIndex(first.index);
      }
    },
  );

  const hasMultiple = images.length > 1;

  return (
    <View style={styles.wrapper}>
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />

      {images.length > 0 ? (
        <FlatList
          data={images}
          horizontal
          pagingEnabled
          bounces={false}
          scrollEnabled={hasMultiple}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, i) => i.toString()}
          renderItem={({ item }) => (
            <Image source={item} style={styles.image} resizeMode="cover" />
          )}
          viewabilityConfig={viewabilityConfig.current}
          onViewableItemsChanged={onViewableItemsChanged.current}
          inverted={I18nManager.isRTL}
        />
      ) : (
        <View style={[styles.image, styles.imageFallback]} />
      )}

      <LinearGradient
        pointerEvents="none"
        colors={['rgba(0,0,0,0.45)', 'rgba(0,0,0,0)']}
        style={[styles.topGradient, { height: topInset + 72 }]}
      />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.28)']}
        style={styles.bottomGradient}
      />

      <View style={[styles.actionsRow, { top: topInset + 10 }]}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onBackPress}
          style={styles.iconButton}
        >
          <View style={styles.backIconWrapper}>
            <ICONS.BackBlurIcon />
          </View>
        </TouchableOpacity>

        <View style={styles.rightActions}>
          {onSharePress && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onSharePress}
              style={styles.iconButton}
            >
              <ICONS.ShareIcon />
            </TouchableOpacity>
          )}
          {onFavoritePress && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onFavoritePress}
              style={styles.iconButton}
            >
              {isFavorite ? (
                <ICONS.HeartBlurFilledIcon />
              ) : (
                <ICONS.HeartBlurIcon />
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>

      {hasMultiple && (
        <View style={styles.dotsRow}>
          {images.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                activeIndex === i ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: SCREEN_WIDTH,
    height: HEADER_IMAGE_HEIGHT,
    backgroundColor: colors.palette.grayDark,
  },
  image: {
    width: SCREEN_WIDTH,
    height: HEADER_IMAGE_HEIGHT,
  },
  imageFallback: {
    backgroundColor: colors.palette.grayDark,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 90,
  },
  actionsRow: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rightActions: {
    flexDirection: 'row',
    gap: 10,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.32)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIconWrapper: {
    transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }],
  },
  dotsRow: {
    position: 'absolute',
    bottom: HEADER_SHEET_OVERLAP + 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 18,
    backgroundColor: colors.palette.white,
  },
  dotInactive: {
    width: 6,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
});

export default RestaurantDetailsHeader;

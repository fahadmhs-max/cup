import { FC } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { ICONS } from '../../../constants';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import CachedImage from '../../cached-image';

const SCREEN_WIDTH = Dimensions.get('window').width;

export interface MapOffer {
  id: string;
  name: string;
  distance: string;
  imageUrl?: string;
  offerTitle: string;
  time: string;
  dateRange: string;
}

interface MapOfferCardProps {
  offer: MapOffer;
  onPress?: (id: string) => void;
}

const MapOfferCard: FC<MapOfferCardProps> = ({ offer, onPress }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onPress?.(offer.id)}
      style={styles.card}
    >
      {offer.imageUrl ? (
        <CachedImage source={{ uri: offer.imageUrl }} style={styles.image} />
      ) : (
        <View style={styles.image} />
      )}

      <View style={styles.info}>
        <View style={styles.headerRow}>
          <Text style={styles.name} numberOfLines={1}>
            {offer.name}
          </Text>
          {!!offer.distance && (
            <View style={styles.distanceRow}>
              <ICONS.LocationPinIcon />
              <Text style={styles.distance}>{offer.distance}</Text>
            </View>
          )}
        </View>

        <View style={styles.detailRow}>
          <ICONS.TagIcon />
          <Text style={styles.detailText} numberOfLines={1}>
            {offer.offerTitle}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <ICONS.ClockSmallIcon />
          <Text style={styles.detailText}>{offer.time}</Text>
        </View>
        <View style={styles.detailRow}>
          <ICONS.CalendarSmallIcon />
          <Text style={styles.detailText}>{offer.dateRange}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const CARD_WIDTH = Math.round(SCREEN_WIDTH * 0.68);

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 6,
    borderRadius: 12,
    backgroundColor: colors.palette.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  image: {
    width: 60,
    height: 64,
    borderRadius: 8,
    backgroundColor: colors.palette.halfWhite,
  },
  info: {
    flex: 1,
    gap: 1,
    paddingHorizontal: 2,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 4,
  },
  name: {
    flex: 1,
    fontSize: 13,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  distance: {
    fontSize: 11,
    color: colors.palette.grayDark,
    ...getFontStyle('Medium'),
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    flex: 1,
    fontSize: 10,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
  },
});

export { CARD_WIDTH };
export default MapOfferCard;

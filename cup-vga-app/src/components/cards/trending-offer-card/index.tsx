import { FC } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ImageSourcePropType,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';

export interface TrendingOffer {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  startDate: string;
  endDate: string;
  remaining: string;
  image: ImageSourcePropType;
  accentColor: string;
}

interface TrendingOfferCardProps {
  offer: TrendingOffer;
  onPress?: (id: number) => void;
}

const TrendingOfferCard: FC<TrendingOfferCardProps> = ({ offer, onPress }) => {
  const { t } = useTranslation();

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onPress?.(Number(offer.id))}
      style={styles.wrapper}
    >
      <View
        style={[styles.accentBar, { backgroundColor: offer.accentColor }]}
      />

      <View style={styles.card}>
        <View style={styles.topRow}>
          <Image source={offer.image} style={styles.image} />
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {offer.title}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {offer.description}
        </Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>
            {`${offer.startTime} - ${offer.endTime}`}
          </Text>
          <Text style={[styles.metaValue, { color: offer.accentColor }]}>
            {offer.remaining}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>{t('trending.startEndDate')}</Text>
          <Text style={[styles.metaValue, { color: offer.accentColor }]}>
            {`${offer.startDate} - ${offer.endDate}`}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    borderRadius: 14,
    backgroundColor: colors.palette.white,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  accentBar: {
    width: 6,
  },
  card: {
    flex: 1,
    padding: 14,
    gap: 6,
  },
  topRow: {
    marginBottom: 2,
  },
  image: {
    width: 60,
    height: 57,
    borderRadius: 10,
    backgroundColor: colors.palette.halfWhite,
  },
  title: {
    fontSize: 18,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
    marginTop: 6,
  },
  description: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  metaLabel: {
    fontSize: 14,
    color: colors.palette.primary,
    ...getFontStyle('Medium'),
  },
  metaValue: {
    fontSize: 14,
    ...getFontStyle('SemiBold'),
  },
});

export default TrendingOfferCard;

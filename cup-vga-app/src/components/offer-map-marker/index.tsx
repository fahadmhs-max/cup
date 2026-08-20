import { FC } from 'react';
import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { getFontStyle } from '../../theme/fonts';

export type MarkerVariant =
  | 'selected'
  | 'selectedUpcoming'
  | 'active'
  | 'upcoming';

interface OfferMapMarkerProps {
  discount: string;
  time?: string;
  variant?: MarkerVariant;
  onLayout?: (e: LayoutChangeEvent) => void;
}

const SCHEME = {
  selected: { card: '#0E7C3A', discountText: '#FFFFFF' },
  selectedUpcoming: { card: '#717680', discountText: '#FFFFFF' },
  active: { card: '#32D583', discountText: '#0A0D14' },
  upcoming: { card: '#FFFFFF', discountText: '#0A0D14' },
} as const;

const OfferMapMarker: FC<OfferMapMarkerProps> = ({
  discount,
  time,
  variant = 'upcoming',
  onLayout,
}) => {
  const s = SCHEME[variant];

  return (
    <View collapsable={false} style={styles.wrapper} onLayout={onLayout}>
      <View style={[styles.card, { backgroundColor: s.card }]}>
        <Text
          style={[styles.discount, { color: s.discountText }]}
          numberOfLines={1}
        >
          {discount}
        </Text>
        {time ? (
          <View style={styles.timePill}>
            <Text style={styles.timeText} numberOfLines={1}>
              {time}
            </Text>
          </View>
        ) : null}
      </View>
      <Svg width={14} height={8} viewBox="0 0 14 8" style={styles.arrow}>
        <Polygon points="0,0 14,0 7,8" fill={s.card} />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  card: {
    borderRadius: 10,
    paddingTop: 6,
    paddingBottom: 4,
    paddingHorizontal: 6,
    alignItems: 'center',
    minWidth: 64,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    elevation: 4,
  },
  discount: {
    fontSize: 12,
    lineHeight: 18,
    ...getFontStyle('Bold'),
  },
  timePill: {
    marginTop: 4,
    backgroundColor: '#0A0D14',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  timeText: {
    fontSize: 10,
    lineHeight: 12,
    color: '#FFFFFF',
    ...getFontStyle('Medium'),
  },
  arrow: {
    marginTop: -1,
  },
});

export default OfferMapMarker;

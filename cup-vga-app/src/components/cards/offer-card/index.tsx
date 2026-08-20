import { FC } from 'react';
import { View, Text, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { Offer } from '../../../features/offers/offers.types';
import { PLATFORM_IOS } from '../../../theme/dimentions';
import { formatDateRange } from '../../../helpers/datetime';

interface OfferCardProps {
  offer: Offer;
  onToggle: (id: string, value: boolean) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const OfferCard: FC<OfferCardProps> = ({
  offer,
  onToggle,
  onEdit,
  onDelete,
}) => {
  const { t } = useTranslation();

  // For the owner toggle, only an explicit "inactive" reads as off; an
  // active/scheduled/expired offer is still "enabled".
  const isActive = offer.status !== 'inactive';

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title} numberOfLines={1}>
          {offer.title}
        </Text>
        <Switch
          value={isActive}
          onValueChange={v => onToggle(offer.id, v)}
          trackColor={{
            false: colors.palette.gray100,
            true: colors.palette.green,
          }}
          thumbColor={!PLATFORM_IOS ? colors.palette.white : undefined}
          ios_backgroundColor={colors.palette.gray100}
        />
      </View>

      <Text style={styles.description}>{offer.description}</Text>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>{t('offerCard.startEndTime')}</Text>
        <Text style={styles.infoValue}>
          {`${offer.happyHour.startTime} - ${offer.happyHour.endTime}`}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>{t('trending.startEndDate')}</Text>
        <Text style={styles.infoValue}>
          {formatDateRange(offer.startDate, offer.endDate)}
        </Text>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onEdit(offer.id)}
          style={[styles.actionButton, styles.editButton]}
        >
          <Text style={styles.editText}>{t('offerCard.edit')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onDelete(offer.id)}
          style={[styles.actionButton, styles.deleteButton]}
        >
          <Text style={styles.deleteText}>{t('restaurantHome.delete')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.palette.white,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
  },
  description: {
    fontSize: 12,
    lineHeight: 19,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  infoLabel: {
    fontSize: 13,
    color: colors.palette.grayDark,
    ...getFontStyle('Medium'),
  },
  infoValue: {
    fontSize: 13,
    color: colors.palette.grayDark,
    ...getFontStyle('Medium'),
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  actionButton: {
    flex: 1,
    height: 35,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: colors.palette.gray100,
  },
  editText: {
    fontSize: 14,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
  },
  deleteButton: {
    backgroundColor: colors.palette.primaryLight,
  },
  deleteText: {
    fontSize: 14,
    color: colors.palette.primary,
    ...getFontStyle('SemiBold'),
  },
});

export default OfferCard;

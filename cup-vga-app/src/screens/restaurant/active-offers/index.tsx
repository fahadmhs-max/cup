import { FC, useCallback, useMemo } from 'react';
import { StyleSheet, View, FlatList, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import { ScreenNavigationProps } from '../../../types';
import CommonHeader from '../../../components/common-header';
import OfferCard from '../../../components/cards/offer-card';
import {
  useOffers,
  useToggleOfferStatus,
  useDeleteOffer,
} from '../../../features/offers/offers.hooks';
import { Offer } from '../../../features/offers/offers.types';

const ActiveOffersScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const { data } = useOffers({ status: 'active', limit: 50 });
  const toggleOffer = useToggleOfferStatus();
  const deleteOffer = useDeleteOffer();

  const offers = useMemo<Offer[]>(() => data?.data ?? [], [data]);

  const handleToggleOffer = useCallback(
    (id: string) => toggleOffer.mutate(id),
    [toggleOffer],
  );

  const handleEditOffer = useCallback(
    (id: string) => {
      navigation.navigate('AddOffer', { mutationType: 'edit', offerId: id });
    },
    [navigation],
  );

  const handleDeleteOffer = useCallback(
    (id: string) => {
      Alert.alert(
        t('restaurantHome.deleteOffer'),
        t('restaurantHome.deleteOfferConfirm'),
        [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: t('restaurantHome.delete'),
            style: 'destructive',
            onPress: () => deleteOffer.mutate(id),
          },
        ],
      );
    },
    [t, deleteOffer],
  );

  const renderItem = useCallback(
    ({ item }: { item: Offer }) => (
      <OfferCard
        offer={item}
        onToggle={handleToggleOffer}
        onEdit={handleEditOffer}
        onDelete={handleDeleteOffer}
      />
    ),
    [handleToggleOffer, handleEditOffer, handleDeleteOffer],
  );

  const keyExtractor = useCallback((item: Offer) => item.id, []);

  return (
    <View style={styles.container}>
      <CommonHeader
        label={t('restaurantHome.activeOffers')}
        onPress={() => navigation.goBack()}
      />

      <FlatList
        data={offers}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        ItemSeparatorComponent={ItemSeparator}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  separator: {
    height: 14,
  },
});

const ItemSeparator = () => <View style={styles.separator} />;

export default ActiveOffersScreen;

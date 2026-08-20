import { FC, useCallback, useMemo, useState } from 'react';
import { StyleSheet, View, FlatList, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { ScreenNavigationProps } from '../../../types';
import CommonHeader from '../../../components/common-header';
import SegmentedToggle from '../../../components/segmented-toggle';
import FloatingActionButton from '../../../components/floating-action-button';
import OfferCard from '../../../components/cards/offer-card';
import DeleteOfferModal from '../../../components/modals/delete-offer-modal';
import {
  useOffers,
  useToggleOfferStatus,
  useDeleteOffer,
} from '../../../features/offers/offers.hooks';
import { Offer } from '../../../features/offers/offers.types';

type OfferFilter = 'active' | 'inactive';

const OfferManagementScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const [filter, setFilter] = useState<OfferFilter>('active');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const { data, isLoading } = useOffers({ status: filter, limit: 50 });
  const toggleOffer = useToggleOfferStatus();
  const deleteOffer = useDeleteOffer();

  const offers = useMemo<Offer[]>(() => data?.data ?? [], [data]);

  const filterOptions = useMemo(
    () => [
      { label: t('offerManagement.active'), value: 'active' as const },
      { label: t('offerManagement.inactive'), value: 'inactive' as const },
    ],
    [t],
  );

  const handleToggleOffer = useCallback(
    (id: string) => {
      toggleOffer.mutate(id);
    },
    [toggleOffer],
  );

  const handleEditOffer = useCallback(
    (id: string) => {
      navigation.navigate('AddOffer', { mutationType: 'edit', offerId: id });
    },
    [navigation],
  );

  const handleDeleteOffer = useCallback((id: string) => {
    setDeleteTargetId(id);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (deleteTargetId) {
      deleteOffer.mutate(deleteTargetId);
    }
    setDeleteTargetId(null);
  }, [deleteTargetId, deleteOffer]);

  const handleCloseDeleteModal = useCallback(() => {
    setDeleteTargetId(null);
  }, []);

  const handleAddOffer = useCallback(() => {
    navigation.navigate('AddOffer', { mutationType: 'create' });
  }, [navigation]);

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

  const renderEmpty = useCallback(
    () => (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>
          {filter === 'active'
            ? t('offerManagement.noActiveOffers')
            : t('offerManagement.noInactiveOffers')}
        </Text>
        <Text style={styles.emptySubtitle}>
          {filter === 'active'
            ? t('offerManagement.createFirstOffer')
            : t('offerManagement.allOffersActive')}
        </Text>
      </View>
    ),
    [filter, t],
  );

  return (
    <View style={styles.container}>
      <CommonHeader
        label={t('offerManagement.title')}
        onPress={() => navigation.goBack()}
      />

      <View style={styles.body}>
        <SegmentedToggle<OfferFilter>
          options={filterOptions}
          value={filter}
          onChange={setFilter}
        />

        <FlatList
          data={offers}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 100 },
          ]}
          ItemSeparatorComponent={ItemSeparator}
          ListEmptyComponent={isLoading ? null : renderEmpty}
          showsVerticalScrollIndicator={false}
        />
      </View>

      <FloatingActionButton
        onPress={handleAddOffer}
        bottomOffset={insets.bottom + 20}
      />

      <DeleteOfferModal
        visible={deleteTargetId !== null}
        onClose={handleCloseDeleteModal}
        onDelete={handleConfirmDelete}
      />
    </View>
  );
};

const ItemSeparator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  listContent: {
    flexGrow: 1,
  },
  separator: {
    height: 14,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
    textAlign: 'center',
  },
});

export default OfferManagementScreen;

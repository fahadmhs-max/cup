import { FC, useCallback, useMemo } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { ScreenNavigationProps } from '../../../types';
import HomeHeader from '../../../components/home-header';
import StatusToggleCard from '../../../components/cards/status-toggle-card';
import OfferCard from '../../../components/cards/offer-card';
import { useMyRestaurant } from '../../../features/restaurants/restaurants.hooks';
import { useToggleRestaurantStatus } from '../../../features/restaurants/restaurants.hooks';
import { isRestaurantActive } from '../../../features/restaurants/restaurants.utils';
import {
  useOffers,
  useToggleOfferStatus,
  useDeleteOffer,
} from '../../../features/offers/offers.hooks';
import { Offer } from '../../../features/offers/offers.types';

const RestaurantHomeScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const { data: restaurant } = useMyRestaurant();
  const toggleRestaurant = useToggleRestaurantStatus();
  const { data: offersPage } = useOffers({ status: 'active', limit: 20 });
  const toggleOffer = useToggleOfferStatus();
  const deleteOffer = useDeleteOffer();

  const offers = useMemo<Offer[]>(() => offersPage?.data ?? [], [offersPage]);

  const approvalStatus = restaurant?.approvalStatus;
  const isApproved = approvalStatus === 'approved';
  const restaurantOpen = isApproved && isRestaurantActive(restaurant);

  const handleSettingsPress = useCallback(() => {
    navigation.navigate('RestaurantProfileSettings');
  }, [navigation]);

  const handleSeeAllOffers = useCallback(() => {
    navigation.navigate('ActiveOffers');
  }, [navigation]);

  const handleToggleRestaurant = useCallback(
    (value: boolean) => {
      // Send the desired state explicitly so the switch can't drift out of sync.
      toggleRestaurant.mutate({ isActive: value });
    },
    [toggleRestaurant],
  );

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

  return (
    <View style={styles.container}>
      <HomeHeader
        restaurantName={restaurant?.storeName ?? ''}
        onSettingsPress={handleSettingsPress}
      />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {approvalStatus === 'pending' || approvalStatus === 'rejected' ? (
          <StatusToggleCard
            title={t('restaurantHome.restaurantStatus')}
            subtitle={
              approvalStatus === 'pending'
                ? t('restaurantHome.pendingApproval')
                : t('restaurantHome.rejected')
            }
            value={false}
            onValueChange={() => {}}
            disabled
          />
        ) : (
          <StatusToggleCard
            title={t('restaurantHome.restaurantStatus')}
            value={restaurantOpen}
            onValueChange={handleToggleRestaurant}
          />
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {t('restaurantHome.activeOffers')}
          </Text>
          <TouchableOpacity onPress={handleSeeAllOffers} hitSlop={8}>
            <Text style={styles.seeAll}>{t('restaurantHome.seeAll')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.offersList}>
          {offers.map(offer => (
            <OfferCard
              key={offer.id}
              offer={offer}
              onToggle={handleToggleOffer}
              onEdit={handleEditOffer}
              onDelete={handleDeleteOffer}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
  },
  seeAll: {
    fontSize: 14,
    color: colors.palette.primary,
    ...getFontStyle('SemiBold'),
  },
  offersList: {
    gap: 12,
  },
});

export default RestaurantHomeScreen;

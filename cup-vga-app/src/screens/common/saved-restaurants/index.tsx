import { FC, useMemo } from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  Text,
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { ScreenNavigationProps } from '../../../types';
import CommonHeader from '../../../components/common-header';
import RestaurantCard from '../../../components/cards/restaurant-card';
import { useFavorites } from '../../../features/favorites/favorites.hooks';
import { FavoriteRestaurant } from '../../../features/favorites/favorites.types';
import { useCurrentLocation } from '../../../hooks/useCurrentLocation';
import { distanceKmOrNull, formatDistance } from '../../../helpers/distance';

const SavedRestaurantsScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const { coords } = useCurrentLocation();

  const { data, isLoading } = useFavorites({ limit: 50 });
  // Items here are favorited by definition — force the heart filled.
  const favorites = useMemo<FavoriteRestaurant[]>(
    () => (data?.data ?? []).map(r => ({ ...r, isFavorited: true })),
    [data],
  );

  return (
    <View style={styles.container}>
      <CommonHeader
        label={t('restaurants.savedRestaurants')}
        onPress={() => navigation.goBack()}
      />
      <FlatList
        data={favorites}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <RestaurantCard
            item={item}
            distanceLabel={formatDistance(distanceKmOrNull(coords, item))}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            {isLoading ? (
              <ActivityIndicator color={colors.palette.primary} />
            ) : (
              <Text style={styles.emptyTitle}>
                {t('restaurants.noSavedRestaurants')}
              </Text>
            )}
          </View>
        }
      />
    </View>
  );
};

export default SavedRestaurantsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
  },
});

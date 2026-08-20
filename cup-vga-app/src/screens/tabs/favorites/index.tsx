import { FC, useMemo } from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  Text,
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../../constants';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { ScreenNavigationProps } from '../../../types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NotificationBell from '../../../components/notification-bell';
import RestaurantCard from '../../../components/cards/restaurant-card';
import { PLATFORM_IOS } from '../../../theme/dimentions';
import { useFavorites } from '../../../features/favorites/favorites.hooks';
import { FavoriteRestaurant } from '../../../features/favorites/favorites.types';
import { useCurrentLocation } from '../../../hooks/useCurrentLocation';
import { distanceKmOrNull, formatDistance } from '../../../helpers/distance';

const FavoritesScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { coords } = useCurrentLocation();

  const { data, isLoading } = useFavorites({ limit: 50 });
  const favorites = useMemo<FavoriteRestaurant[]>(
    () => (data?.data ?? []).map(r => ({ ...r, isFavorited: true })),
    [data],
  );

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 50 }]}>
      <View style={[styles.headerWrapper, { paddingTop: insets.top }]}>
        <View style={[styles.header]}>
          <ICONS.CupAppHeaderIcon />
          <NotificationBell
            onPress={() => navigation.navigate('Notifications')}
          />
        </View>
      </View>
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

export default FavoritesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerWrapper: {
    backgroundColor: colors.background,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 60,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: PLATFORM_IOS ? 16 : 50,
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

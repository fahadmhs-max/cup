import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  Text,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { ICONS } from '../../../constants';
import { RootStackParamsList, ScreenNavigationProps } from '../../../types';
import NotificationBell from '../../../components/notification-bell';
import SearchInput from '../../../components/search-input';
import CategoryChips, { Category } from '../../../components/category-chips';
import RestaurantCard from '../../../components/cards/restaurant-card';
import { useInfiniteRestaurants } from '../../../features/restaurants/restaurants.hooks';
import { useCategories } from '../../../features/categories/categories.hooks';
import { Restaurant } from '../../../features/restaurants/restaurants.types';
import { useCurrentLocation } from '../../../hooks/useCurrentLocation';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { distanceKmOrNull, formatDistance } from '../../../helpers/distance';

const PAGE_SIZE = 15;

const ListScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const route = useRoute<RouteProp<RootStackParamsList, 'List'>>();
  const routeCategoryId = route.params?.categoryId;

  const [search, setSearch] = useState<string>('');
  const [category, setCategory] = useState<string>(routeCategoryId ?? '');
  const debouncedSearch = useDebouncedValue(search.trim(), 350);

  // Keep the filter in sync when navigated here with a category param
  // (e.g. tapping a category banner) while the tab is already mounted.
  useEffect(() => {
    setCategory(routeCategoryId ?? '');
  }, [routeCategoryId]);

  const { coords } = useCurrentLocation();
  const { data: categoriesPage } = useCategories({ limit: 20 });

  const {
    data,
    isLoading,
    isError,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteRestaurants({
    search: debouncedSearch || undefined,
    categoryId: category || undefined,
    lat: coords?.latitude,
    lng: coords?.longitude,
    limit: PAGE_SIZE,
  });

  const restaurants = useMemo<Restaurant[]>(
    () => data?.pages.flatMap(p => p.data) ?? [],
    [data],
  );

  const CATEGORIES: Category<string>[] = useMemo(
    () => [
      { label: t('categories.all'), value: '' },
      ...(categoriesPage?.data ?? []).map(c => ({
        label: c.title,
        value: c.id,
      })),
    ],
    [categoriesPage, t],
  );

  const renderItem = useCallback(
    ({ item }: { item: Restaurant }) => (
      <RestaurantCard
        item={item}
        distanceLabel={formatDistance(distanceKmOrNull(coords, item))}
      />
    ),
    [coords],
  );

  const keyExtractor = useCallback((item: Restaurant) => item.id, []);

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderFooter = useCallback(
    () =>
      isFetchingNextPage ? (
        <View style={styles.footer}>
          <ActivityIndicator color={colors.palette.primary} />
        </View>
      ) : null,
    [isFetchingNextPage],
  );

  const renderEmpty = useCallback(() => {
    if (isLoading) {
      return (
        <View style={styles.emptyState}>
          <ActivityIndicator color={colors.palette.primary} />
        </View>
      );
    }
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>
          {isError
            ? t('common.somethingWentWrong')
            : t('list.noRestaurantsFound')}
        </Text>
        <Text style={styles.emptySubtitle}>{t('list.tryDifferent')}</Text>
      </View>
    );
  }, [isLoading, isError, t]);

  return (
    <View style={styles.container}>
      <View style={styles.headerWrapper}>
        <View style={[styles.topSection, { paddingTop: insets.top }]}>
          <View style={styles.headerRow}>
            <ICONS.CupAppHeaderIcon />
            <NotificationBell
              onPress={() => navigation.navigate('Notifications')}
            />
          </View>
          <View style={styles.searchWrap}>
            <SearchInput
              value={search}
              onChangeText={setSearch}
              placeholder={t('list.search')}
            />
          </View>
          <View style={styles.categoriesWrap}>
            <CategoryChips<string>
              categories={CATEGORIES}
              value={category}
              onChange={setCategory}
            />
          </View>
        </View>
      </View>

      <FlatList
        data={restaurants}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 90 },
        ]}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        showsVerticalScrollIndicator={false}
        onRefresh={refetch}
        refreshing={isRefetching && !isFetchingNextPage}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.4}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topSection: {
    backgroundColor: colors.background,
    paddingBottom: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 60,
  },
  searchWrap: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  categoriesWrap: {
    paddingBottom: 4,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    flexGrow: 1,
  },
  footer: {
    paddingVertical: 20,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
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
});

export default ListScreen;

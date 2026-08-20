import { FC, useCallback, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SectionList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { ICONS } from '../../../constants';
import { ScreenNavigationProps } from '../../../types';
import CommonHeader from '../../../components/common-header';
import {
  useInfiniteNotifications,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
} from '../../../features/notifications/notifications.hooks';
import { AppNotification } from '../../../features/notifications/notifications.types';
import { routeFromPushData } from '../../../features/notifications/push-routing';
import { DayGroup, dayGroup, timeAgo } from '../../../helpers/datetime';

const NotificationsScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const {
    data,
    isLoading,
    isRefetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteNotifications();
  const markAll = useMarkAllNotificationsRead();
  const markOne = useMarkNotificationRead();

  const items = useMemo<AppNotification[]>(
    () => data?.pages.flatMap(page => page.data) ?? [],
    [data],
  );

  const unreadCount = useMemo(
    () => items.filter(n => !n.isRead).length,
    [items],
  );

  const sections = useMemo(() => {
    const groupOrder: DayGroup[] = ['today', 'yesterday', 'earlier'];
    const labelMap: Record<DayGroup, string> = {
      today: t('notifications.groupToday'),
      yesterday: t('notifications.groupYesterday'),
      earlier: t('notifications.groupEarlier'),
    };

    return groupOrder
      .map(key => ({
        key,
        title: labelMap[key],
        data: items.filter(n => dayGroup(n.createdAt) === key),
      }))
      .filter(section => section.data.length > 0);
  }, [items, t]);

  const handleMarkAllRead = useCallback(() => {
    if (unreadCount > 0) markAll.mutate();
  }, [markAll, unreadCount]);

  const handleNotificationPress = useCallback(
    (item: AppNotification) => {
      if (!item.isRead) markOne.mutate(item.id);
      routeFromPushData({ type: item.type });
    },
    [markOne],
  );

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderItem = useCallback(
    ({ item }: { item: AppNotification }) => (
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={() => handleNotificationPress(item)}
        style={[styles.card, !item.isRead && styles.cardUnread]}
      >
        <View style={styles.avatarWrapper}>
          <ICONS.NotificationsSmallIcon />
        </View>
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
          </View>
          <Text style={styles.description} numberOfLines={2}>
            {item.body}
          </Text>
        </View>
        {!item.isRead && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    ),
    [handleNotificationPress],
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: { title: string } }) => (
      <Text style={styles.sectionTitle}>{section.title}</Text>
    ),
    [],
  );

  const renderEmpty = () => (
    <View style={styles.emptyWrapper}>
      {isLoading ? (
        <ActivityIndicator color={colors.palette.primary} />
      ) : (
        <>
          <View style={styles.emptyIconCircle}>
            <ICONS.NotificationsSmallIcon />
          </View>
          <Text style={styles.emptyTitle}>{t('notifications.emptyTitle')}</Text>
          <Text style={styles.emptySubtitle}>
            {t('notifications.emptySubtitle')}
          </Text>
        </>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <CommonHeader
        label={t('notifications.title')}
        onPress={() => navigation.goBack()}
      />

      {items.length === 0 ? (
        renderEmpty()
      ) : (
        <>
          {unreadCount > 0 && (
            <View style={styles.actionBar}>
              <Text style={styles.unreadCountText}>
                {t('notifications.unreadCount', { count: unreadCount })}
              </Text>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={handleMarkAllRead}
                hitSlop={8}
              >
                <Text style={styles.markAllText}>
                  {t('notifications.markAllRead')}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <SectionList
            sections={sections}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            renderSectionHeader={renderSectionHeader}
            contentContainerStyle={[
              styles.listContent,
              { paddingBottom: insets.bottom + 24 },
            ]}
            stickySectionHeadersEnabled={false}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={ItemSeparator}
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.4}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={refetch}
                tintColor={colors.palette.primary}
                colors={[colors.palette.primary]}
              />
            }
            ListFooterComponent={
              isFetchingNextPage ? (
                <ActivityIndicator
                  style={styles.footerLoader}
                  color={colors.palette.primary}
                />
              ) : null
            }
          />
        </>
      )}
    </View>
  );
};

const ItemSeparator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  unreadCountText: {
    fontSize: 13,
    color: colors.palette.grayMedium,
    ...getFontStyle('Medium'),
  },
  markAllText: {
    fontSize: 13,
    color: colors.palette.primary,
    ...getFontStyle('SemiBold'),
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  sectionTitle: {
    fontSize: 13,
    color: colors.palette.grayMedium,
    ...getFontStyle('SemiBold'),
    marginTop: 16,
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.background,
    gap: 12,
  },
  cardUnread: {
    backgroundColor: '#FBF5F0',
  },
  avatarWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 14,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
  },
  time: {
    fontSize: 11,
    color: colors.palette.grayLight,
    ...getFontStyle('Regular'),
  },
  description: {
    fontSize: 13,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
    lineHeight: 18,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.palette.primary,
    marginTop: 14,
  },
  separator: {
    height: 4,
  },
  footerLoader: {
    paddingVertical: 16,
  },
  emptyWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 8,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    transform: [{ scale: 1.4 }],
  },
  emptyTitle: {
    fontSize: 18,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default NotificationsScreen;

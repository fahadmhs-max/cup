import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useAppSelector } from '../../store/hooks';
import { PaginationParams, notificationKeys } from '../../api/queryKeys';
import { notificationsApi } from './notifications.api';
import {
  RegisterDeviceTokenDto,
  RemoveDeviceTokenDto,
} from './notifications.types';

const DEFAULT_LIMIT = 20;
// How many recent notifications to scan when computing the unread badge count.
const UNREAD_SCAN_LIMIT = 50;

export const useNotifications = (params: PaginationParams = {}) => {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  return useQuery({
    queryKey: notificationKeys.list(params),
    queryFn: () => notificationsApi.list(params),
    enabled: isAuthenticated,
  });
};

export const useInfiniteNotifications = (limit = DEFAULT_LIMIT) => {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  return useInfiniteQuery({
    queryKey: notificationKeys.infinite({ limit }),
    queryFn: ({ pageParam }) =>
      notificationsApi.list({ page: pageParam, limit }),
    initialPageParam: 1,
    getNextPageParam: lastPage => {
      const { page, pages } = lastPage.pagination;
      return page < pages ? page + 1 : undefined;
    },
    enabled: isAuthenticated,
  });
};

export const useUnreadNotificationsCount = () => {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: () => notificationsApi.list({ limit: UNREAD_SCAN_LIMIT }),
    enabled: isAuthenticated,
    select: data => data.data.filter(n => !n.isRead).length,
  });
};

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
};

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
};

export const useRegisterDeviceToken = () =>
  useMutation({
    mutationFn: (body: RegisterDeviceTokenDto) =>
      notificationsApi.registerDeviceToken(body),
  });

export const useRemoveDeviceToken = () =>
  useMutation({
    mutationFn: (body: RemoveDeviceTokenDto) =>
      notificationsApi.removeDeviceToken(body),
  });

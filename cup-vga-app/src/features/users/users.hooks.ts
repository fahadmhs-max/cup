import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setUser, logout as logoutAction } from '../../store/slices/auth-slice';
import { userKeys } from '../../api/queryKeys';
import { unregisterDeviceToken } from '../notifications/push-lifecycle';
import { usersApi } from './users.api';

export const useMe = () => {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);

  return useQuery({
    queryKey: userKeys.me(),
    queryFn: usersApi.getMe,
    enabled: isAuthenticated,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: usersApi.updateMe,
    onSuccess: user => {
      dispatch(setUser(user));
      queryClient.setQueryData(userKeys.me(), user);
    },
  });
};

export const useDeleteAccount = () => {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await unregisterDeviceToken().catch(() => undefined);
      return usersApi.deleteMe();
    },
    onSuccess: () => {
      dispatch(logoutAction());
      queryClient.clear();
    },
  });
};

export const useSettings = () => {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);

  return useQuery({
    queryKey: userKeys.settings(),
    queryFn: usersApi.getSettings,
    enabled: isAuthenticated,
  });
};

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: usersApi.updateSettings,
    onSuccess: settings => {
      queryClient.setQueryData(userKeys.settings(), settings);
    },
  });
};

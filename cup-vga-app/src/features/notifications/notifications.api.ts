import { apiClient } from '../../api/client';
import { ENDPOINTS } from '../../api/endpoints';
import { Paginated } from '../../api/types';
import { BackendPaginated, mapPaginated } from '../../api/pagination';
import { PaginationParams } from '../../api/queryKeys';
import {
  AppNotification,
  MessageResponse,
  RegisterDeviceTokenDto,
  RemoveDeviceTokenDto,
} from './notifications.types';

export const notificationsApi = {
  list: async (
    params: PaginationParams,
  ): Promise<Paginated<AppNotification>> => {
    const { data } = await apiClient.get<BackendPaginated<AppNotification>>(
      ENDPOINTS.notifications.root,
      { params },
    );
    return mapPaginated(data);
  },

  markRead: async (id: string): Promise<MessageResponse> => {
    const { data } = await apiClient.patch<MessageResponse>(
      ENDPOINTS.notifications.readById(id),
    );
    return data;
  },

  markAllRead: async (): Promise<MessageResponse> => {
    const { data } = await apiClient.patch<MessageResponse>(
      ENDPOINTS.notifications.readAll,
    );
    return data;
  },

  registerDeviceToken: async (
    body: RegisterDeviceTokenDto,
  ): Promise<MessageResponse> => {
    const { data } = await apiClient.post<MessageResponse>(
      ENDPOINTS.notifications.deviceToken,
      body,
    );
    return data;
  },

  removeDeviceToken: async (
    body: RemoveDeviceTokenDto,
  ): Promise<MessageResponse> => {
    const { data } = await apiClient.delete<MessageResponse>(
      ENDPOINTS.notifications.deviceToken,
      { data: body },
    );
    return data;
  },
};

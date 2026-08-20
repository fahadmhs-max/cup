import { apiClient } from '../../api/client';
import { ENDPOINTS } from '../../api/endpoints';
import { User } from '../../types';
import { UpdateProfileDto, UserSettings } from './users.types';

export const usersApi = {
  getMe: async (): Promise<User> => {
    const { data } = await apiClient.get<User>(ENDPOINTS.users.me);
    return data;
  },

  updateMe: async (body: UpdateProfileDto): Promise<User> => {
    const { data } = await apiClient.patch<User>(ENDPOINTS.users.me, body);
    return data;
  },

  deleteMe: async (): Promise<void> => {
    await apiClient.delete(ENDPOINTS.users.me);
  },

  getSettings: async (): Promise<UserSettings> => {
    const { data } = await apiClient.get<UserSettings>(
      ENDPOINTS.users.settings,
    );
    return data;
  },

  updateSettings: async (body: UserSettings): Promise<UserSettings> => {
    const { data } = await apiClient.patch<UserSettings>(
      ENDPOINTS.users.settings,
      body,
    );
    return data;
  },
};

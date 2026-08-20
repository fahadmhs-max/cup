import { apiClient } from '../../api/client';
import { ENDPOINTS } from '../../api/endpoints';
import { Banner } from './banners.types';

export const bannersApi = {
  list: async (): Promise<Banner[]> => {
    const { data } = await apiClient.get<{ data: Banner[] }>(
      ENDPOINTS.banners.root,
    );
    return data.data ?? [];
  },

  trackClick: async (id: string): Promise<void> => {
    await apiClient.post(ENDPOINTS.banners.clickById(id));
  },
};

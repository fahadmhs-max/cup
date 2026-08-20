import { apiClient } from '../../api/client';
import { ENDPOINTS } from '../../api/endpoints';
import { ContactUsInfo } from './contact-us.types';

export const contactUsApi = {
  get: async (): Promise<ContactUsInfo> => {
    const { data } = await apiClient.get<ContactUsInfo>(
      ENDPOINTS.contactUs.root,
    );
    return data;
  },
};

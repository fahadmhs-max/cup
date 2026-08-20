import { apiClient } from '../../api/client';
import { ENDPOINTS } from '../../api/endpoints';
import { Paginated } from '../../api/types';
import { BackendPaginated, mapPaginated } from '../../api/pagination';
import { DiscoverOffersParams, OfferListParams } from '../../api/queryKeys';
import { CreateOfferDto, Offer, UpdateOfferDto } from './offers.types';

export const offersApi = {
  list: async (params: OfferListParams): Promise<Paginated<Offer>> => {
    const { data } = await apiClient.get<BackendPaginated<Offer>>(
      ENDPOINTS.offers.root,
      { params },
    );
    return mapPaginated(data);
  },

  discover: async (params: DiscoverOffersParams): Promise<Paginated<Offer>> => {
    const { data } = await apiClient.get<BackendPaginated<Offer>>(
      ENDPOINTS.offers.discover,
      { params },
    );
    return mapPaginated(data);
  },

  getById: async (id: string): Promise<Offer> => {
    const { data } = await apiClient.get<Offer>(ENDPOINTS.offers.byId(id));
    return data;
  },

  create: async (body: CreateOfferDto): Promise<Offer> => {
    const { data } = await apiClient.post<Offer>(ENDPOINTS.offers.root, body);
    return data;
  },

  update: async (id: string, body: UpdateOfferDto): Promise<Offer> => {
    const { data } = await apiClient.patch<Offer>(
      ENDPOINTS.offers.byId(id),
      body,
    );
    return data;
  },

  toggleStatus: async (id: string): Promise<Offer> => {
    const { data } = await apiClient.patch<Offer>(
      ENDPOINTS.offers.statusById(id),
    );
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await apiClient.delete(ENDPOINTS.offers.byId(id));
  },
};

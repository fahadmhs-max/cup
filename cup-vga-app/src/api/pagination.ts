import { Paginated, Pagination } from './types';

export interface BackendMeta {
  totalItems: number;
  itemCount: number;
  itemsPerPage: number;
  totalPages: number;
  currentPage: number;
}

export interface BackendPaginated<T> {
  data: T[];
  meta: BackendMeta;
}

export const toPagination = (meta: BackendMeta): Pagination => ({
  page: meta.currentPage,
  limit: meta.itemsPerPage,
  total: meta.totalItems,
  pages: meta.totalPages,
});

export const mapPaginated = <T>(raw: BackendPaginated<T>): Paginated<T> => ({
  data: raw.data ?? [],
  pagination: toPagination(raw.meta),
});

export const mapPaginatedWith = <TIn, TOut>(
  raw: BackendPaginated<TIn>,
  mapItem: (item: TIn) => TOut,
): Paginated<TOut> => ({
  data: (raw.data ?? []).map(mapItem),
  pagination: toPagination(raw.meta),
});

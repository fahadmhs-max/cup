import { Query } from 'mongoose';
import { IPaginationMeta } from '../types';

export const PAGINATION_CONSTRUCTOR = <T>(
  query: Query<T[], T>,
  page: number,
  limit: number,
): Query<T[], T> => {
  const skip = (page - 1) * limit;
  return query.skip(skip).limit(limit);
};

export const METADATA_CONSTRUCTOR = (
  page: number,
  limit: number,
  count: number,
): IPaginationMeta => {
  const totalItems = count;
  const itemCount = count;
  const itemsPerPage = limit;
  const totalPages = Math.ceil(count / limit);
  const currentPage = page;

  return {
    totalItems,
    itemCount,
    itemsPerPage,
    totalPages,
    currentPage,
  };
};

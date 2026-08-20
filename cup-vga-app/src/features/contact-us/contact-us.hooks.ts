import { useQuery } from '@tanstack/react-query';
import { contactUsKeys } from '../../api/queryKeys';
import { contactUsApi } from './contact-us.api';

export const useContactUs = () =>
  useQuery({
    queryKey: contactUsKeys.info(),
    queryFn: contactUsApi.get,
    staleTime: 5 * 60 * 1000,
  });

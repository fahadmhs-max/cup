import { useMutation } from '@tanstack/react-query';
import { uploadsApi } from './uploads.api';

export const useUploadImage = () =>
  useMutation({ mutationFn: uploadsApi.image });

export const useUploadDocument = () =>
  useMutation({ mutationFn: uploadsApi.document });

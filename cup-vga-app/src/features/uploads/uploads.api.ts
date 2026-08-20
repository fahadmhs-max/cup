import { apiClient } from '../../api/client';
import { ENDPOINTS } from '../../api/endpoints';
import {
  UploadDocumentParams,
  UploadFile,
  UploadImageParams,
  UploadResponse,
} from './uploads.types';

const buildFormData = (
  file: UploadFile,
  extra?: Record<string, string>,
): FormData => {
  const form = new FormData();
  form.append('file', file as unknown as Blob);

  if (extra) {
    Object.entries(extra).forEach(([key, value]) => form.append(key, value));
  }

  return form;
};

const MULTIPART = { headers: { 'Content-Type': 'multipart/form-data' } };

export const uploadsApi = {
  image: async ({
    file,
    folder,
  }: UploadImageParams): Promise<UploadResponse> => {
    const form = buildFormData(file, folder ? { folder } : undefined);
    const { data } = await apiClient.post<UploadResponse>(
      ENDPOINTS.uploads.image,
      form,
      MULTIPART,
    );

    return data;
  },

  document: async ({ file }: UploadDocumentParams): Promise<UploadResponse> => {
    const form = buildFormData(file);
    const { data } = await apiClient.post<UploadResponse>(
      ENDPOINTS.uploads.document,
      form,
      MULTIPART,
    );

    return data;
  },
};

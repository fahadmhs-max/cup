export type UploadFolder =
  | 'restaurants'
  | 'offers'
  | 'categories'
  | 'banners'
  | 'avatars'
  | 'misc';

export interface UploadFile {
  uri: string;
  name: string;
  type: string;
}

export interface UploadImageParams {
  file: UploadFile;
  folder?: UploadFolder;
}

export interface UploadDocumentParams {
  file: UploadFile;
}

export interface UploadResponse {
  key: string;
  url: string;
}

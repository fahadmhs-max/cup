/** Private documents always live under this fixed prefix. */
export const DOCUMENT_FOLDER = 'documents';

/** Accepted image MIME types for public image uploads. */
export const IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

/** Accepted MIME types for private document uploads (images + PDF). */
export const DOCUMENT_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

/** Max image upload size: 5 MB. */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Max document upload size: 10 MB. */
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

export const UPLOAD_KEYS = {
  FILE_REQUIRED: 'upload.FILE_REQUIRED',
  FILE_TOO_LARGE: 'upload.FILE_TOO_LARGE',
  INVALID_FILE_TYPE: 'upload.INVALID_FILE_TYPE',
  KEY_REQUIRED: 'upload.KEY_REQUIRED',
} as const;

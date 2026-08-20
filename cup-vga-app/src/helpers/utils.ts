export const formatFileSize = (bytes: number): string => {
  if (!bytes || bytes < 0) return '0B';
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)}GB`;
};

export const formatLocale = (locale: string): string => {
  if (locale === 'ar') return 'ع';
  return locale.charAt(0).toUpperCase() + locale.slice(1);
};

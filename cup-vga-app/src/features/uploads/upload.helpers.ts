import { Asset } from 'react-native-image-picker';
import { uploadsApi } from './uploads.api';
import { UploadFolder } from './uploads.types';

export const isRemoteUri = (uri?: string): boolean =>
  !!uri && /^https?:\/\//.test(uri);

export const assetToFile = (a: Asset, fallbackName: string) => ({
  uri: a.uri ?? '',
  name: a.fileName ?? fallbackName,
  type: a.type ?? 'image/jpeg',
});

export const uploadAssets = async (
  assets: Asset[],
  folder: UploadFolder,
  prefix = 'image',
): Promise<string[]> => {
  const urls: string[] = [];
  for (let i = 0; i < assets.length; i++) {
    const asset = assets[i];

    if (isRemoteUri(asset.uri)) {
      urls.push(asset.uri as string);
    } else if (asset.uri) {
      const res = await uploadsApi.image({
        file: assetToFile(asset, `${prefix}-${i}.jpg`),
        folder,
      });

      urls.push(res.url);
    }
  }

  return urls;
};

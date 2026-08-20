import { FC } from 'react';
import { StyleProp } from 'react-native';
import FastImage, {
  ResizeMode,
  Priority,
  Source,
  ImageStyle,
} from 'react-native-fast-image';

interface CachedImageProps {
  source: Source | number;
  style?: StyleProp<ImageStyle>;
  resizeMode?: ResizeMode;
  priority?: Priority;
}

const CachedImage: FC<CachedImageProps> = ({
  source,
  style,
  resizeMode = 'cover',
  priority = 'normal',
}) => {
  if (typeof source === 'number') {
    return <FastImage source={source} style={style} resizeMode={resizeMode} />;
  }

  return (
    <FastImage
      source={{
        ...source,
        priority,
        cache: 'immutable',
      }}
      style={style}
      resizeMode={resizeMode}
    />
  );
};

export default CachedImage;

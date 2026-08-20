import { FC } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextStyle,
  Image,
  Keyboard,
  I18nManager,
} from 'react-native';
import { toast } from '../../helpers/toast';
import { launchImageLibrary, Asset } from 'react-native-image-picker';
import { useTranslation } from 'react-i18next';
import { colors } from '../../theme/colors';
import { getFontStyle } from '../../theme/fonts';
import { ICONS } from '../../constants';

interface CoverImagesUploaderProps {
  label?: string;
  required?: boolean;
  images: Asset[];
  onChange: (images: Asset[]) => void;
  maxImages?: number;
  error?: string;
  showError?: boolean;
  labelStyle?: TextStyle;
}

const CONTAINER_PADDING = 12;
const TILE_GAP = 10;

const CoverImagesUploader: FC<CoverImagesUploaderProps> = ({
  label,
  required = false,
  images,
  onChange,
  maxImages = 5,
  error,
  showError = true,
  labelStyle,
}) => {
  const { t } = useTranslation();

  const resolvedLabel = label ?? t('storeBasicInfo.coverImages');
  const hasError = !!error && showError;

  const handlePickImages = async () => {
    Keyboard.dismiss();

    const remaining = maxImages - images.length;
    if (remaining <= 0) {
      toast.info(
        t('imagePicker.maxImagesMessage', { count: maxImages }),
        t('imagePicker.limitReached'),
      );
      return;
    }

    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: remaining,
      quality: 0.8,
      maxWidth: 1600,
      maxHeight: 1600,
    });

    if (result.didCancel) return;
    if (result.errorCode) {
      toast.error(
        result.errorMessage ?? t('imagePicker.couldNotPickImages'),
        t('imagePicker.error'),
      );
      return;
    }

    const picked = (result.assets ?? []).filter(a => !!a.uri);
    if (picked.length) onChange([...images, ...picked]);
  };

  const handleRemove = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  const canAddMore = images.length < maxImages;
  const isEmpty = images.length === 0;

  return (
    <View>
      {!!resolvedLabel && (
        <Text style={[styles.label, labelStyle]}>
          {resolvedLabel}
          {required && <Text> *</Text>}
        </Text>
      )}

      {isEmpty ? (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handlePickImages}
          style={[styles.uploadPill, hasError && styles.errorBorder]}
        >
          <ICONS.UploaderIcon />
          <Text style={styles.uploadPillText}>
            {t('storeBasicInfo.uploadImages')}
          </Text>
        </TouchableOpacity>
      ) : (
        <View style={[styles.container, hasError && styles.errorBorder]}>
          <View style={styles.tilesWrap}>
            {images.map((img, index) => (
              <View key={`${img.uri}-${index}`} style={styles.tile}>
                <Image
                  source={{ uri: img.uri }}
                  style={styles.tileImage}
                  resizeMethod="resize"
                />
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => handleRemove(index)}
                  style={styles.removeBadge}
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                >
                  <ICONS.BlackCrossIcon />
                </TouchableOpacity>
              </View>
            ))}

            {canAddMore && (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handlePickImages}
                style={[styles.tile, styles.addTile]}
              >
                <View style={styles.plusBadge}>
                  <View style={styles.plusHorizontal} />
                  <View style={styles.plusVertical} />
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {hasError && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    marginBottom: 5,
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
  },
  uploadPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: colors.lightBorderColor,
    backgroundColor: colors.palette.halfWhite,
  },
  uploadPillText: {
    fontSize: 16,
    color: colors.palette.primary,
    ...getFontStyle('Medium'),
  },
  container: {
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    borderRadius: 16,
    backgroundColor: colors.palette.halfWhite,
    padding: CONTAINER_PADDING,
  },
  tilesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: TILE_GAP,
  },
  tile: {
    width: 96,
    height: 80,
    borderRadius: 12,
    overflow: 'visible',
  },
  tileImage: {
    width: 96,
    height: 80,
    borderRadius: 12,
    backgroundColor: colors.palette.halfWhite,
  },
  addTile: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#D4D4D4',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  plusBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.palette.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusHorizontal: {
    position: 'absolute',
    width: 16,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.palette.white,
  },
  plusVertical: {
    position: 'absolute',
    width: 2,
    height: 16,
    borderRadius: 1,
    backgroundColor: colors.palette.white,
  },
  removeBadge: {
    position: 'absolute',
    top: -6,
    [I18nManager.isRTL ? 'left' : 'right']: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorBorder: {
    borderColor: colors.error,
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
    marginTop: 6,
    ...getFontStyle('MediumItalic'),
    fontStyle: 'italic',
  },
});

export default CoverImagesUploader;

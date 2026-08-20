import { FC } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Keyboard,
  TextStyle,
  I18nManager,
} from 'react-native';
import { toast } from '../../helpers/toast';
import { launchImageLibrary, Asset } from 'react-native-image-picker';
import { useTranslation } from 'react-i18next';
import { colors } from '../../theme/colors';
import { getFontStyle } from '../../theme/fonts';
import { ICONS } from '../../constants';

interface OfferImagesUploaderProps {
  label?: string;
  required?: boolean;
  images: Asset[];
  onChange: (images: Asset[]) => void;
  maxImages?: number;
  error?: string;
  showError?: boolean;
  labelStyle?: TextStyle;
}

const OfferImagesUploader: FC<OfferImagesUploaderProps> = ({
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

  const resolvedLabel = label ?? t('addOffer.offerImages');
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

  return (
    <View>
      {!!resolvedLabel && (
        <Text style={[styles.label, labelStyle]}>
          {resolvedLabel}
          {required && <Text> *</Text>}
        </Text>
      )}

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
              <ICONS.PlusIcon />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {hasError && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const TILE_SIZE = 84;

const styles = StyleSheet.create({
  label: {
    marginBottom: 5,
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
  },
  container: {
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    borderRadius: 16,
    backgroundColor: colors.palette.halfWhite,
    padding: 12,
  },
  tilesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tile: {
    width: TILE_SIZE,
    height: TILE_SIZE,
    borderRadius: 12,
    overflow: 'visible',
  },
  tileImage: {
    width: TILE_SIZE,
    height: TILE_SIZE,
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
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.palette.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeBadge: {
    position: 'absolute',
    top: -6,
    [I18nManager.isRTL ? 'left' : 'right']: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.palette.red,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.palette.white,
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

export default OfferImagesUploader;

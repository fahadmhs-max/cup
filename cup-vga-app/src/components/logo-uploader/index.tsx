import { FC } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Keyboard,
} from 'react-native';
import { toast } from '../../helpers/toast';
import { launchImageLibrary, Asset } from 'react-native-image-picker';
import { useTranslation } from 'react-i18next';
import { colors } from '../../theme/colors';
import { getFontStyle } from '../../theme/fonts';
import { ICONS } from '../../constants';

interface LogoUploaderProps {
  label?: string;
  image?: Asset;
  onImageSelected: (asset: Asset) => void;
}

const LogoUploader: FC<LogoUploaderProps> = ({
  label,
  image,
  onImageSelected,
}) => {
  const { t } = useTranslation();

  const resolvedLabel = label ?? t('storeBasicInfo.uploadLogo');

  const handlePress = async () => {
    Keyboard.dismiss();

    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 1,
      quality: 0.8,
      maxWidth: 800,
      maxHeight: 800,
      includeBase64: false,
    });

    if (result.didCancel) return;

    if (result.errorCode) {
      toast.error(
        result.errorMessage ?? t('imagePicker.couldNotPickImage'),
        t('imagePicker.error'),
      );
      return;
    }

    const asset = result.assets?.[0];

    if (asset?.uri) onImageSelected(asset);
  };

  return (
    <View>
      {!!resolvedLabel && <Text style={styles.label}>{resolvedLabel}</Text>}

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handlePress}
        style={styles.logoWrapper}
      >
        {image?.uri ? (
          <Image
            source={{ uri: image.uri }}
            style={styles.logo}
            resizeMethod="resize"
          />
        ) : (
          <View style={[styles.logo, styles.logoPlaceholder]}>
            <ICONS.StorePlaceholderIcon />
          </View>
        )}

        <View style={styles.cameraBadge}>
          <ICONS.CameraIcon />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    marginBottom: 8,
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
  },
  logoWrapper: {
    width: 88,
    height: 88,
    alignSelf: 'flex-start',
  },
  logo: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.palette.halfWhite,
  },
  logoPlaceholder: {
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: 4,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.palette.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.palette.white,
  },
});

export default LogoUploader;

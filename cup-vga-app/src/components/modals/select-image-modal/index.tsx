import React, { FC } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import PrimaryButton from '../../primary-button';
import { getFontStyle } from '../../../theme/fonts';
import { colors } from '../../../theme/colors';

interface SelectImageModalProps {
  visible: boolean;
  onClose: () => void;
  onCamera: () => void;
  onGallery: () => void;
}

const SelectImageModal: FC<SelectImageModalProps> = ({
  visible,
  onClose,
  onCamera,
  onGallery,
}) => {
  const { t } = useTranslation();

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.container}>
              <Text style={styles.title}>{t('profile.selectImage')}</Text>
              <Text style={styles.subtitle}>{t('profile.chooseOption')}</Text>

              <View style={styles.buttonRow}>
                <PrimaryButton
                  title={t('profile.camera')}
                  onPress={onCamera}
                  style={styles.button}
                  height={48}
                />
                <PrimaryButton
                  title={t('profile.gallery')}
                  onPress={onGallery}
                  style={styles.button}
                  height={48}
                />
              </View>

              <PrimaryButton
                title={t('common.cancel')}
                variant="outline"
                onPress={onClose}
                height={48}
              />
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default SelectImageModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '85%',
    backgroundColor: colors.palette.white,
    borderRadius: 16,
    padding: 20,
  },
  title: {
    fontSize: 18,
    textAlign: 'center',
    ...getFontStyle('SemiBold'),
    color: colors.palette.grayDark,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    ...getFontStyle('Regular'),
    color: colors.palette.grayMedium,
    marginTop: 6,
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  button: {
    flex: 1,
  },
});

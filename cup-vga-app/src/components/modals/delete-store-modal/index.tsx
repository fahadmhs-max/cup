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

interface DeleteStoreModalProps {
  visible: boolean;
  loading?: boolean;
  onClose: () => void;
  onDelete: () => void;
}

const DeleteStoreModal: FC<DeleteStoreModalProps> = ({
  visible,
  loading = false,
  onClose,
  onDelete,
}) => {
  const { t } = useTranslation();

  const handleClose = (): void => {
    if (!loading) onClose();
  };

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <TouchableWithoutFeedback onPress={handleClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.container}>
              <Text style={styles.title}>
                {t('restaurantSettings.deleteStoreConfirmation')}
              </Text>
              <Text style={styles.warning}>
                {t('restaurantSettings.deleteStoreWarning')}
              </Text>
              <View style={styles.buttonRow}>
                <PrimaryButton
                  title={t('common.cancel')}
                  variant="outline"
                  onPress={handleClose}
                  disabled={loading}
                  style={styles.button}
                  height={48}
                />
                <PrimaryButton
                  title={t('restaurantSettings.delete')}
                  variant="destructive"
                  onPress={onDelete}
                  loading={loading}
                  style={styles.button}
                  height={48}
                />
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default DeleteStoreModal;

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
    marginBottom: 12,
    paddingHorizontal: 30,
    color: colors.palette.grayDark,
  },
  warning: {
    fontSize: 14,
    textAlign: 'center',
    ...getFontStyle('Regular'),
    marginBottom: 20,
    color: colors.palette.lightDark,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
  },
});

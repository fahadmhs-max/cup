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

interface DeleteOfferModalProps {
  visible: boolean;
  onClose: () => void;
  onDelete: () => void;
}

const DeleteOfferModal: FC<DeleteOfferModalProps> = ({
  visible,
  onClose,
  onDelete,
}) => {
  const { t } = useTranslation();

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.container}>
              <Text style={styles.title}>
                {t('restaurantHome.deleteOfferConfirm')}
              </Text>
              <View style={styles.buttonRow}>
                <PrimaryButton
                  title={t('common.cancel')}
                  variant="outline"
                  onPress={onClose}
                  style={styles.button}
                  height={48}
                />
                <PrimaryButton
                  title={t('restaurantHome.delete')}
                  variant="destructive"
                  onPress={onDelete}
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

export default DeleteOfferModal;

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
    marginBottom: 20,
    paddingHorizontal: 60,
    color: colors.palette.grayDark,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
  },
});

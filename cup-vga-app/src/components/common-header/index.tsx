import { FC } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  I18nManager,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ICONS } from '../../constants';
import { getFontStyle } from '../../theme/fonts';
import { colors } from '../../theme/colors';

interface CommonHeaderProps {
  label: string;
  onPress: () => void;
  rightLabel?: string;
}

const CommonHeader: FC<CommonHeaderProps> = ({
  onPress,
  label,
  rightLabel,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.headerWrapper, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity activeOpacity={0.75} onPress={onPress}>
          <View style={styles.backIconWrapper}>
            <ICONS.BackIcon />
          </View>
        </TouchableOpacity>
        <Text style={styles.headerTxt}>{label}</Text>
        {rightLabel ? (
          <Text style={styles.rightLabel}>{rightLabel}</Text>
        ) : (
          <View />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerWrapper: {
    backgroundColor: colors.background,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 60,
  },
  backIconWrapper: {
    transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }],
  },
  headerTxt: {
    fontSize: 16,
    ...getFontStyle('SemiBold'),
    color: colors.palette.grayDark,
  },
  rightLabel: {
    fontSize: 14,
    ...getFontStyle('SemiBold'),
    color: colors.palette.grayDark,
    minWidth: 28,
    textAlign: 'right',
  },
});

export default CommonHeader;

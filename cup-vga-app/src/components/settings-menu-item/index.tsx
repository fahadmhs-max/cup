import { FC, ReactNode } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  I18nManager,
} from 'react-native';
import { getFontStyle } from '../../theme/fonts';
import { colors } from '../../theme/colors';
import { ICONS } from '../../constants';

interface SettingsMenuItemProps {
  label: string;
  onPress: () => void;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
  showChevron?: boolean;
  style?: ViewStyle;
}

const SettingsMenuItem: FC<SettingsMenuItemProps> = ({
  label,
  onPress,
  leftIcon,
  rightElement,
  showChevron = true,
  style,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={[styles.container, style]}
    >
      {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}

      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>

      {rightElement ? (
        rightElement
      ) : showChevron ? (
        <View style={styles.chevronWrapper}>
          <ICONS.ArrowRightIcon />
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    backgroundColor: colors.palette.white,
  },
  leftIcon: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    flex: 1,
    fontSize: 15,
    color: colors.palette.grayDark,
    ...getFontStyle('Medium'),
  },
  chevronWrapper: {
    transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }],
  },
});

export default SettingsMenuItem;

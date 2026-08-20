import React, { FC } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { colors } from '../../theme/colors';
import { getFontStyle } from '../../theme/fonts';

type Variant = 'primary' | 'outline' | 'destructive';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: Variant;
  style?: ViewStyle;
  textStyle?: TextStyle;
  height?: number;
}

const PrimaryButton: FC<PrimaryButtonProps> = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
  textStyle,
  height = 54,
}) => {
  const isDisabled = disabled || loading;

  const getBackgroundColor = (): string => {
    if (variant === 'destructive') return colors.palette.red;
    if (variant === 'primary') return colors.palette.primary;
    return 'transparent';
  };

  const getBorderColor = (): string => {
    if (variant === 'outline') return colors.palette.grayUltraLight;
    if (variant === 'destructive') return colors.palette.red;
    return 'transparent';
  };

  const getTextColor = (): string => {
    if (variant === 'outline') return colors.palette.grayMedium;
    return colors.palette.white;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.base,
        // eslint-disable-next-line react-native/no-inline-styles
        {
          height,
          backgroundColor: getBackgroundColor(),
          borderWidth: variant === 'outline' ? 1 : 0,
          borderColor: getBorderColor(),
        },
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <Text style={[styles.text, { color: getTextColor() }, textStyle]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

export default PrimaryButton;

const styles = StyleSheet.create({
  base: {
    borderRadius: 65,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: 16,
    ...getFontStyle('SemiBold'),
  },
});

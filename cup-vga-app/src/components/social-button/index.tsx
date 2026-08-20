import { FC } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
} from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

interface SocialButtonProps {
  title: string;
  icon: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
  loading?: boolean;
  onPress: () => void;
}

const SocialButton: FC<SocialButtonProps> = ({
  title,
  icon,
  onPress,
  style,
  textStyle,
  disabled = false,
  loading = false,
}) => {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={isDisabled}
      style={[styles.button, isDisabled && styles.disabled, style]}
    >
      {loading ? (
        <ActivityIndicator color={colors.palette.grayMedium} />
      ) : (
        <View style={styles.content}>
          <View style={styles.icon}>{icon}</View>
          <Text style={[styles.text, textStyle]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default SocialButton;

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 65,
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    backgroundColor: colors.palette.halfWhite,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: 10,
  },
  text: {
    fontSize: 16,
    color: colors.palette.grayMedium,
    fontFamily: fonts.Urbanist.Medium,
  },
  disabled: {
    opacity: 0.5,
  },
});

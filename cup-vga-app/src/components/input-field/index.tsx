import { useState, forwardRef, ForwardedRef, ReactElement, Ref } from 'react';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
  TextStyle,
  I18nManager,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { fonts } from '../../theme/fonts';
import { colors } from '../../theme/colors';
import { ICONS } from '../../constants';

interface InputFieldProps<T extends FieldValues> extends TextInputProps {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  required?: boolean;
  showError?: boolean;
  labelStyle?: TextStyle;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isPassword?: boolean;
  countryCode?: string;
}

function InputFieldInner<T extends FieldValues>(
  {
    control,
    name,
    label,
    required,
    showError = true,
    labelStyle,
    leftIcon,
    rightIcon,
    isPassword = false,
    countryCode,
    ...inputProps
  }: InputFieldProps<T>,
  ref: ForwardedRef<TextInput>,
) {
  const [isVisible, setIsVisible] = useState<boolean>(false);

  const toggleVisibility = (): void => {
    setIsVisible(v => !v);
  };

  const shouldForceLTR = !!countryCode;

  return (
    <Controller
      control={control}
      name={name}
      render={({
        field: { onChange, onBlur, value },
        fieldState: { error },
      }) => {
        const hasError = !!error && showError;
        const shouldHideText = isPassword && !isVisible;

        return (
          <View>
            {!!label && (
              <Text style={[styles.label, labelStyle]}>
                {label}
                {required && <Text style={styles.required}> *</Text>}
              </Text>
            )}

            <View style={[styles.inputWrapper, hasError && styles.errorBorder]}>
              {leftIcon && <View style={styles.icon}>{leftIcon}</View>}

              {countryCode && (
                <>
                  <View style={styles.countryBox}>
                    <ICONS.KuwaitFlagIcon />
                    <Text style={styles.countryText}>{countryCode}</Text>
                  </View>
                  <View style={styles.separator}>
                    <ICONS.PhoneNumberSeperatorIcon />
                  </View>
                </>
              )}

              <TextInput
                ref={ref}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholderTextColor={colors.palette.grayMedium}
                style={[styles.input, shouldForceLTR && styles.inputLTR]}
                secureTextEntry={shouldHideText}
                autoCapitalize={isPassword ? 'none' : inputProps.autoCapitalize}
                autoCorrect={isPassword ? false : inputProps.autoCorrect}
                textContentType={
                  isPassword ? 'password' : inputProps.textContentType
                }
                {...inputProps}
              />

              {isPassword && (
                <TouchableOpacity
                  onPress={toggleVisibility}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  activeOpacity={0.6}
                  style={styles.toggleButton}
                >
                  {isVisible ? (
                    <Eye size={20} color={colors.palette.grayMedium} />
                  ) : (
                    <EyeOff size={20} color={colors.palette.grayMedium} />
                  )}
                </TouchableOpacity>
              )}

              {!isPassword && rightIcon && (
                <View style={styles.icon}>{rightIcon}</View>
              )}
            </View>

            {hasError && <Text style={styles.errorText}>{error?.message}</Text>}
          </View>
        );
      }}
    />
  );
}

const InputField = forwardRef(InputFieldInner) as <T extends FieldValues>(
  props: InputFieldProps<T> & { ref?: Ref<TextInput> },
) => ReactElement;

const styles = StyleSheet.create({
  label: {
    marginBottom: 5,
    fontSize: 16,
    color: colors.palette.grayDark,
    fontFamily: fonts.Urbanist.Regular,
  },
  required: {
    color: colors.error,
    fontFamily: fonts.Urbanist.Regular,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    borderRadius: 65,
    paddingHorizontal: 12,
    height: 52,
    backgroundColor: colors.palette.halfWhite,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: colors.palette.grayDark,
    fontFamily: fonts.Urbanist.Regular,
    paddingVertical: 0,
  },
  inputLTR: {
    writingDirection: 'ltr',
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  icon: {
    marginHorizontal: 5,
  },
  toggleButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 4,
  },
  errorBorder: {
    borderColor: colors.error,
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
    marginTop: 6,
    fontFamily: fonts.Urbanist.MediumItalic,
    fontStyle: 'italic',
  },
  countryBox: {
    paddingHorizontal: 6,
    flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
    gap: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countryText: {
    fontSize: 14,
    color: colors.palette.grayMedium,
    fontFamily: fonts.Urbanist.Regular,
    writingDirection: 'ltr',
  },
  separator: {
    marginHorizontal: 6,
  },
});

export default InputField;

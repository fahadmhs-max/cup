import { forwardRef, ForwardedRef, ReactElement, Ref } from 'react';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  TextStyle,
} from 'react-native';
import { getFontStyle } from '../../theme/fonts';
import { colors } from '../../theme/colors';

interface TextAreaFieldProps<T extends FieldValues> extends TextInputProps {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  required?: boolean;
  showError?: boolean;
  labelStyle?: TextStyle;
  numberOfLines?: number;
  minHeight?: number;
}

function TextAreaFieldInner<T extends FieldValues>(
  {
    control,
    name,
    label,
    required,
    showError = true,
    labelStyle,
    numberOfLines = 4,
    minHeight = 110,
    ...inputProps
  }: TextAreaFieldProps<T>,
  ref: ForwardedRef<TextInput>,
) {
  return (
    <Controller
      control={control}
      name={name}
      render={({
        field: { onChange, onBlur, value },
        fieldState: { error },
      }) => {
        const hasError = !!error && showError;

        return (
          <View>
            {!!label && (
              <Text style={[styles.label, labelStyle]}>
                {label}
                {required && <Text> *</Text>}
              </Text>
            )}

            <View
              style={[
                styles.wrapper,
                { minHeight },
                hasError && styles.errorBorder,
              ]}
            >
              <TextInput
                ref={ref}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholderTextColor={colors.palette.grayMedium}
                style={[styles.input, { minHeight: minHeight - 24 }]}
                multiline
                numberOfLines={numberOfLines}
                textAlignVertical="top"
                {...inputProps}
              />
            </View>

            {hasError && <Text style={styles.errorText}>{error?.message}</Text>}
          </View>
        );
      }}
    />
  );
}

const TextAreaField = forwardRef(TextAreaFieldInner) as <T extends FieldValues>(
  props: TextAreaFieldProps<T> & { ref?: Ref<TextInput> },
) => ReactElement;

const styles = StyleSheet.create({
  label: {
    marginBottom: 5,
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
  },
  wrapper: {
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    borderRadius: 16,
    backgroundColor: colors.palette.halfWhite,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  input: {
    fontSize: 14,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
    padding: 0,
    margin: 0,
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

export default TextAreaField;

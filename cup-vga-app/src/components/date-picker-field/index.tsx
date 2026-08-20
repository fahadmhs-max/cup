import { useState } from 'react';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  TextStyle,
  ViewStyle,
  Platform,
} from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { useTranslation } from 'react-i18next';
import { getFontStyle } from '../../theme/fonts';
import { colors } from '../../theme/colors';
import { ICONS } from '../../constants';

export const formatDate = (date?: Date | null): string => {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';
  const dd = d.getDate().toString().padStart(2, '0');
  const mm = (d.getMonth() + 1).toString().padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

interface DatePickerFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  placeholder?: string;
  required?: boolean;
  showError?: boolean;
  minimumDate?: Date;
  maximumDate?: Date;
  labelStyle?: TextStyle;
  containerStyle?: ViewStyle;
  disabled?: boolean;
}

const DatePickerField = <T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  required,
  showError = true,
  minimumDate,
  maximumDate,
  labelStyle,
  containerStyle,
  disabled = false,
}: DatePickerFieldProps<T>) => {
  const { t } = useTranslation();
  const [show, setShow] = useState<boolean>(false);

  const resolvedPlaceholder = placeholder ?? t('datePicker.placeholder');

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const hasError = !!error && showError;
        const currentValue: Date | undefined =
          (value as any) instanceof Date
            ? (value as Date)
            : value
            ? new Date(value as string | number)
            : undefined;

        const open = () => {
          if (disabled) return;
          Keyboard.dismiss();
          setShow(true);
        };

        const handleConfirm = (date: Date) => {
          setShow(false);
          onChange(new Date(date.getTime()));
        };

        const handleCancel = () => setShow(false);

        return (
          <View style={containerStyle}>
            {!!label && (
              <Text style={[styles.label, labelStyle]}>
                {label}
                {required && <Text> *</Text>}
              </Text>
            )}

            <TouchableOpacity
              activeOpacity={0.8}
              disabled={disabled}
              onPress={open}
              style={[
                styles.field,
                disabled && styles.disabled,
                hasError && styles.errorBorder,
              ]}
            >
              <Text
                numberOfLines={1}
                style={[styles.dateText, !currentValue && styles.placeholder]}
              >
                {currentValue ? formatDate(currentValue) : resolvedPlaceholder}
              </Text>
              <ICONS.CalendarIcon />
            </TouchableOpacity>

            {hasError && <Text style={styles.errorText}>{error?.message}</Text>}

            <DateTimePickerModal
              isVisible={show}
              mode="date"
              date={currentValue ?? new Date()}
              minimumDate={minimumDate}
              maximumDate={maximumDate}
              onConfirm={handleConfirm}
              onCancel={handleCancel}
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              themeVariant="light"
              confirmTextIOS={t('timePicker.done')}
              cancelTextIOS={t('common.cancel')}
              pickerContainerStyleIOS={styles.iosPickerContainer}
            />
          </View>
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  label: {
    marginBottom: 5,
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    borderRadius: 65,
    paddingHorizontal: 14,
    height: 52,
    backgroundColor: colors.palette.halfWhite,
  },
  disabled: {
    opacity: 0.6,
  },
  errorBorder: {
    borderColor: colors.error,
  },
  dateText: {
    flex: 1,
    fontSize: 14,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
    writingDirection: 'ltr',
    marginRight: 5,
  },
  placeholder: {
    color: colors.palette.grayMedium,
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
    marginTop: 6,
    ...getFontStyle('MediumItalic'),
    fontStyle: 'italic',
  },
  iosPickerContainer: {
    backgroundColor: colors.palette.white,
  },
});

export default DatePickerField;

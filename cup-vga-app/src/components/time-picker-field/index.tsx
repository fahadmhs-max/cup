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

export const formatTime = (date?: Date | null): string => {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';
  let hours = d.getHours();
  const minutes = d.getMinutes();
  const period = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours.toString().padStart(2, '0')} : ${minutes
    .toString()
    .padStart(2, '0')} ${period}`;
};

interface TimePickerFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  labelSuffix?: string;
  placeholder?: string;
  required?: boolean;
  showError?: boolean;
  minimumDate?: Date;
  maximumDate?: Date;
  minuteInterval?: 1 | 2 | 3 | 4 | 5 | 6 | 10 | 12 | 15 | 20 | 30;
  is24Hour?: boolean;
  labelStyle?: TextStyle;
  containerStyle?: ViewStyle;
  disabled?: boolean;
}

const TimePickerField = <T extends FieldValues>({
  control,
  name,
  label,
  labelSuffix,
  placeholder,
  required,
  showError = true,
  minimumDate,
  maximumDate,
  minuteInterval = 1,
  is24Hour = false,
  labelStyle,
  containerStyle,
  disabled = false,
}: TimePickerFieldProps<T>) => {
  const { t } = useTranslation();
  const [show, setShow] = useState<boolean>(false);

  const resolvedPlaceholder = placeholder ?? t('timePicker.selectTime');

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const hasError = !!error && showError;
        const currentValue: Date | undefined =
          (value as any) instanceof Date
            ? value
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
                {!!labelSuffix && (
                  <Text style={styles.labelSuffix}> {labelSuffix}</Text>
                )}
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
                style={[styles.timeText, !currentValue && styles.placeholder]}
              >
                {currentValue ? formatTime(currentValue) : resolvedPlaceholder}
              </Text>
              <ICONS.ClockIcon />
            </TouchableOpacity>

            {hasError && <Text style={styles.errorText}>{error?.message}</Text>}

            <DateTimePickerModal
              isVisible={show}
              mode="time"
              is24Hour={is24Hour}
              date={currentValue ?? new Date()}
              minimumDate={minimumDate}
              maximumDate={maximumDate}
              minuteInterval={minuteInterval}
              onConfirm={handleConfirm}
              onCancel={handleCancel}
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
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
  labelSuffix: {
    fontSize: 11,
    color: colors.palette.grayMedium,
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
  timeText: {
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

export default TimePickerField;

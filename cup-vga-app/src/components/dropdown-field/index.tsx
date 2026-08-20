import { useState, useCallback, useRef } from 'react';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import {
  View,
  Text,
  StyleSheet,
  TextStyle,
  Keyboard,
  useWindowDimensions,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { useTranslation } from 'react-i18next';
import { getFontStyle } from '../../theme/fonts';
import { colors } from '../../theme/colors';
import { ICONS } from '../../constants';

interface DropdownItem {
  label: string;
  value: string | number;
}

interface DropdownFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  data: DropdownItem[];
  placeholder?: string;
  required?: boolean;
  showError?: boolean;
  search?: boolean;
  searchPlaceholder?: string;
  maxVisibleItems?: number;
  labelStyle?: TextStyle;
  disabled?: boolean;
}

const DropdownField = <T extends FieldValues>({
  control,
  name,
  label,
  data,
  placeholder,
  required,
  showError = true,
  search = false,
  searchPlaceholder,
  maxVisibleItems = 5,
  labelStyle,
  disabled = false,
}: DropdownFieldProps<T>) => {
  const { t } = useTranslation();
  const { height, fontScale } = useWindowDimensions();

  const [isFocus, setIsFocus] = useState<boolean>(false);
  const [dropdownPos, setDropdownPos] = useState<'top' | 'bottom' | 'auto'>(
    'bottom',
  );
  const wrapperRef = useRef<View>(null);

  const resolvedPlaceholder = placeholder ?? t('dropdown.selectItem');
  const resolvedSearchPlaceholder =
    searchPlaceholder ?? t('dropdown.searchPlaceholder');

  const itemHeight = Math.ceil(14 * 1.3 * fontScale + 16);
  const searchBarHeight = search ? 60 : 0;
  const maxListHeight = Math.min(
    itemHeight * maxVisibleItems + searchBarHeight + 16,
    Math.round(height * 0.45),
  );

  const measurePosition = useCallback(() => {
    requestAnimationFrame(() => {
      wrapperRef.current?.measureInWindow((_x, y, _w, h) => {
        if (y == null) return;

        const spaceBelow = height - (y + h);
        const spaceAbove = y;
        const needed = maxListHeight + 40;

        if (spaceBelow < needed && spaceAbove > spaceBelow) {
          setDropdownPos('top');
        } else {
          setDropdownPos('bottom');
        }
      });
    });
  }, [height, maxListHeight]);

  const handleFocus = useCallback(() => {
    Keyboard.dismiss();
    measurePosition();
    setIsFocus(true);
  }, [measurePosition]);

  const handleBlur = useCallback(() => {
    setIsFocus(false);
  }, []);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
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
              ref={wrapperRef}
              onLayout={measurePosition}
              style={[
                styles.wrapper,
                disabled && styles.disabled,
                isFocus && !hasError && styles.focusBorder,
                hasError && styles.errorBorder,
              ]}
            >
              <Dropdown
                disable={disabled}
                style={styles.dropdown}
                data={dropdownPos === 'top' ? [...data].reverse() : data}
                labelField="label"
                valueField="value"
                placeholder={resolvedPlaceholder}
                value={value}
                search={search}
                searchPlaceholder={resolvedSearchPlaceholder}
                maxHeight={maxListHeight}
                dropdownPosition={dropdownPos}
                placeholderStyle={styles.placeholder}
                selectedTextStyle={styles.selectedText}
                containerStyle={styles.listContainer}
                itemContainerStyle={styles.itemContainer}
                itemTextStyle={styles.itemText}
                activeColor={colors.palette.halfWhite}
                inputSearchStyle={styles.searchInput}
                renderRightIcon={() => (
                  <View style={[styles.chevron, isFocus && styles.chevronOpen]}>
                    <ICONS.ArrowDownIcon />
                  </View>
                )}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onChange={item => {
                  onChange(item.value);
                  setIsFocus(false);
                }}
                flatListProps={{
                  keyboardShouldPersistTaps: 'handled',
                  showsVerticalScrollIndicator: false,
                  bounces: false,
                  contentContainerStyle: { paddingVertical: 4 },
                }}
              />
            </View>

            {hasError && <Text style={styles.errorText}>{error?.message}</Text>}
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
  wrapper: {
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    borderRadius: 65,
    height: 52,
    justifyContent: 'center',
    backgroundColor: colors.palette.halfWhite,
    paddingHorizontal: 12,
  },
  disabled: {
    opacity: 0.6,
  },
  focusBorder: {
    borderColor: colors.palette.primary,
  },
  errorBorder: {
    borderColor: colors.error,
  },
  dropdown: {
    flex: 1,
  },
  placeholder: {
    fontSize: 14,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
  },
  selectedText: {
    fontSize: 14,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
  },
  listContainer: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    backgroundColor: colors.palette.white,
    marginVertical: 6,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  itemContainer: {
    borderRadius: 10,
    marginHorizontal: 6,
    marginVertical: 2,
  },
  itemText: {
    fontSize: 14,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
    paddingVertical: 6,
  },
  searchInput: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    backgroundColor: colors.palette.halfWhite,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
    fontSize: 14,
    height: 44,
    paddingHorizontal: 14,
    marginHorizontal: 10,
    marginVertical: 8,
  },
  chevron: {
    marginRight: 5,
  },
  chevronOpen: {
    transform: [{ rotate: '180deg' }],
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
    marginTop: 6,
    ...getFontStyle('MediumItalic'),
    fontStyle: 'italic',
  },
});

export default DropdownField;

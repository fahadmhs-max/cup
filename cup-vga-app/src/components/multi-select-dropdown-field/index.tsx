import { useState, useCallback } from 'react';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import {
  View,
  Text,
  StyleSheet,
  TextStyle,
  Keyboard,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { MultiSelect } from 'react-native-element-dropdown';
import { useTranslation } from 'react-i18next';
import { getFontStyle } from '../../theme/fonts';
import { colors } from '../../theme/colors';
import { ICONS } from '../../constants';

interface DropdownItem {
  label: string;
  value: string;
}

interface MultiSelectDropdownFieldProps<T extends FieldValues> {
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

const MultiSelectDropdownField = <T extends FieldValues>({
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
}: MultiSelectDropdownFieldProps<T>) => {
  const { t } = useTranslation();
  const [isFocus, setIsFocus] = useState<boolean>(false);
  const { height, fontScale } = useWindowDimensions();

  const resolvedPlaceholder = placeholder ?? t('dropdown.selectItems');
  const resolvedSearchPlaceholder =
    searchPlaceholder ?? t('dropdown.searchPlaceholder');

  const itemHeight = Math.ceil(14 * 1.3 * fontScale + 16);
  const searchBarHeight = search ? 60 : 0;
  const maxListHeight = Math.min(
    itemHeight * maxVisibleItems + searchBarHeight + 16,
    Math.round(height * 0.45),
  );

  const handleFocus = useCallback(() => {
    Keyboard.dismiss();
    setIsFocus(true);
  }, []);

  const handleBlur = useCallback(() => {
    setIsFocus(false);
  }, []);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const selected: string[] = Array.isArray(value) ? value : [];
        const hasError = !!error && showError;

        const removeItem = (v: string) => {
          onChange(selected.filter(x => x !== v));
        };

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
                disabled && styles.disabled,
                isFocus && !hasError && styles.focusBorder,
                hasError && styles.errorBorder,
              ]}
            >
              <MultiSelect
                disable={disabled}
                style={styles.dropdown}
                data={data}
                labelField="label"
                valueField="value"
                placeholder={resolvedPlaceholder}
                value={selected}
                search={search}
                searchPlaceholder={resolvedSearchPlaceholder}
                maxHeight={maxListHeight}
                dropdownPosition="auto"
                placeholderStyle={styles.placeholder}
                selectedStyle={styles.hidden}
                selectedTextStyle={styles.hidden}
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
                renderSelectedItem={() => <View />}
                visibleSelectedItem={false}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onChange={items => onChange(items)}
                flatListProps={{
                  keyboardShouldPersistTaps: 'handled',
                  showsVerticalScrollIndicator: false,
                  bounces: false,
                  contentContainerStyle: { paddingVertical: 4 },
                }}
              />
            </View>

            {selected.length > 0 && (
              <View style={styles.chipsRow}>
                {selected.map(v => {
                  const item = data.find(d => d.value === v);
                  if (!item) return null;
                  return (
                    <TouchableOpacity
                      key={v}
                      activeOpacity={0.7}
                      onPress={() => removeItem(v)}
                      style={styles.chip}
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    >
                      <Text style={styles.chipText}>{item.label}</Text>
                      <Text style={styles.chipClose}>×</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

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
  hidden: {
    height: 0,
    width: 0,
    opacity: 0,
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
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#F9E1CA',
  },
  chipText: {
    fontSize: 13,
    color: colors.palette.primary,
    ...getFontStyle('Medium'),
  },
  chipClose: {
    fontSize: 14,
    color: colors.palette.primary,
    ...getFontStyle('Medium'),
    lineHeight: 16,
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
    marginTop: 6,
    ...getFontStyle('MediumItalic'),
    fontStyle: 'italic',
  },
});

export default MultiSelectDropdownField;

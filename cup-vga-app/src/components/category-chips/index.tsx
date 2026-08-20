import { ReactNode } from 'react';
import {
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  I18nManager,
} from 'react-native';
import { getFontStyle } from '../../theme/fonts';
import { colors } from '../../theme/colors';

export interface Category<T extends string> {
  label: string;
  value: T;
  icon?: ReactNode;
}

interface CategoryChipsProps<T extends string> {
  categories: Category<T>[];
  value: T;
  onChange: (value: T) => void;
}

const CategoryChips = <T extends string>({
  categories,
  value,
  onChange,
}: CategoryChipsProps<T>) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {categories.map(cat => {
        const isActive = cat.value === value;
        return (
          <TouchableOpacity
            key={cat.value}
            activeOpacity={0.8}
            onPress={() => onChange(cat.value)}
            style={[
              styles.chip,
              isActive ? styles.chipActive : styles.chipInactive,
            ]}
          >
            {cat.icon}
            <Text
              numberOfLines={1}
              style={[
                styles.chipText,
                isActive ? styles.chipTextActive : styles.chipTextInactive,
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 10,
    paddingHorizontal: 20,
    flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 30,
    minHeight: 42,
  },
  chipActive: {
    backgroundColor: colors.palette.primary,
  },
  chipInactive: {
    backgroundColor: colors.palette.primary300,
  },
  chipText: {
    fontSize: 14,
  },
  chipTextActive: {
    color: colors.palette.white,
    ...getFontStyle('Bold'),
  },
  chipTextInactive: {
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
  },
});

export default CategoryChips;

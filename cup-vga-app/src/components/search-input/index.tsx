import { FC } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { getFontStyle } from '../../theme/fonts';
import { colors } from '../../theme/colors';
import { ICONS } from '../../constants';

interface SearchInputProps extends TextInputProps {
  containerStyle?: StyleProp<ViewStyle>;
}

const SearchInput: FC<SearchInputProps> = ({
  containerStyle,
  placeholder,
  ...inputProps
}) => {
  const { t } = useTranslation();

  return (
    <View style={[styles.container, containerStyle]}>
      <ICONS.SearchIcon />
      <TextInput
        placeholder={placeholder ?? t('list.search')}
        placeholderTextColor={colors.palette.grayMedium}
        style={styles.input}
        returnKeyType="search"
        {...inputProps}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    borderRadius: 65,
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
    paddingVertical: 0,
  },
});

export default SearchInput;

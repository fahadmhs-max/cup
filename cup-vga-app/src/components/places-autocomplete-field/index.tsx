import { FC, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors } from '../../theme/colors';
import { getFontStyle } from '../../theme/fonts';
import { ICONS } from '../../constants';
import { LatLng } from '../../helpers/distance';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useAutocomplete, usePlaceDetails } from '../../features/geo/geo.hooks';
import { toast } from '../../helpers/toast';
import { parseApiError } from '../../api/parseApiError';

export interface PlaceSelection {
  latitude: number;
  longitude: number;
  address: string;
}

interface PlacesAutocompleteFieldProps {
  label?: string;
  placeholder?: string;
  coords?: LatLng | null;
  onSelect: (selection: PlaceSelection) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const newSessionToken = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const PlacesAutocompleteField: FC<PlacesAutocompleteFieldProps> = ({
  label,
  placeholder,
  coords,
  onSelect,
  containerStyle,
}) => {
  const { t } = useTranslation();

  const [text, setText] = useState<string>('');
  const [open, setOpen] = useState<boolean>(false);
  const [sessionToken, setSessionToken] = useState<string>(newSessionToken);

  const debounced = useDebouncedValue(text, 300);
  const { data: predictions = [], isFetching } = useAutocomplete(
    open ? debounced : '',
    sessionToken,
    coords,
  );

  const placeDetails = usePlaceDetails();

  const handleChange = (value: string) => {
    setText(value);
    setOpen(true);
  };

  const handleSelect = (placeId: string) => {
    setOpen(false);
    placeDetails.mutate(
      { placeId, sessionToken },
      {
        onSuccess: details => {
          setText(details.formattedAddress);
          setSessionToken(newSessionToken());
          onSelect({
            latitude: details.latitude,
            longitude: details.longitude,
            address: details.formattedAddress,
          });
        },
        onError: err => toast.error(parseApiError(err).message),
      },
    );
  };

  const clear = () => {
    setText('');
    setOpen(false);
  };

  const showPanel = open && debounced.trim().length >= 3;
  const loading = isFetching && predictions.length === 0;
  const noResults = showPanel && !isFetching && predictions.length === 0;

  return (
    <View style={containerStyle}>
      {!!label && <Text style={styles.label}>{label}</Text>}

      <View style={styles.inputWrapper}>
        <ICONS.SearchIcon />
        <TextInput
          value={text}
          onChangeText={handleChange}
          placeholder={placeholder ?? t('storeLocation.searchAddress')}
          placeholderTextColor={colors.palette.grayMedium}
          style={styles.input}
          returnKeyType="search"
          autoCorrect={false}
        />
        {(placeDetails.isPending || isFetching) && showPanel && (
          <ActivityIndicator size="small" color={colors.palette.primary} />
        )}
        {!!text && !placeDetails.isPending && (
          <TouchableOpacity onPress={clear} hitSlop={8} activeOpacity={0.6}>
            <Text style={styles.clear}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {showPanel && (
        <View style={styles.panel}>
          {loading ? (
            <Text style={styles.stateText}>{t('storeLocation.searching')}</Text>
          ) : noResults ? (
            <Text style={styles.stateText}>{t('storeLocation.noResults')}</Text>
          ) : (
            predictions.map((p, index) => (
              <TouchableOpacity
                key={p.placeId}
                style={[styles.row, index > 0 && styles.rowDivider]}
                activeOpacity={0.7}
                onPress={() => handleSelect(p.placeId)}
              >
                <Text style={styles.rowMain} numberOfLines={1}>
                  {p.mainText || p.description}
                </Text>
                {!!p.secondaryText && (
                  <Text style={styles.rowSecondary} numberOfLines={1}>
                    {p.secondaryText}
                  </Text>
                )}
              </TouchableOpacity>
            ))
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    marginBottom: 5,
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 52,
    borderRadius: 65,
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    paddingHorizontal: 16,
    backgroundColor: colors.palette.halfWhite,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: colors.palette.grayDark,
    ...getFontStyle('Regular'),
    paddingVertical: 0,
  },
  clear: {
    fontSize: 16,
    color: colors.palette.grayMedium,
    paddingHorizontal: 4,
  },
  panel: {
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    backgroundColor: colors.palette.white,
    overflow: 'hidden',
  },
  row: {
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.lightBorderColor,
  },
  rowMain: {
    fontSize: 14,
    color: colors.palette.grayDark,
    ...getFontStyle('Medium'),
  },
  rowSecondary: {
    fontSize: 12,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
    marginTop: 2,
  },
  stateText: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    fontSize: 13,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
  },
});

export default PlacesAutocompleteField;

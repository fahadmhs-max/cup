import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import {
  RootStackParamsList,
  ScreenNavigationProps,
  StoreLocationDraft,
} from '../../../types';
import CommonHeader from '../../../components/common-header';
import InputField from '../../../components/input-field';
import PlacesAutocompleteField from '../../../components/places-autocomplete-field';
import MultiSelectDropdownField from '../../../components/multi-select-dropdown-field';
import TimePickerField from '../../../components/time-picker-field';
import PrimaryButton from '../../../components/primary-button';
import {
  StoreLocationFormValues,
  createStoreLocationSchema,
} from '../../../schemas/store-schema';
import { DAYS_DATA } from '../../../constants';
import { useCurrentLocation } from '../../../hooks/useCurrentLocation';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { LatLng } from '../../../helpers/distance';
import { parseMapsUrl, buildMapsUrl } from '../../../helpers/maps-url';
import { toHHmm, hhmmToDate } from '../../../helpers/datetime';
import {
  useMyRestaurant,
  useUpdateRestaurant,
} from '../../../features/restaurants/restaurants.hooks';
import {
  useReverseGeocode,
  useResolveMapsUrl,
} from '../../../features/geo/geo.hooks';
import { UpdateRestaurantDto } from '../../../features/restaurants/restaurants.types';
import { parseApiError } from '../../../api/parseApiError';
import { toast } from '../../../helpers/toast';

const FALLBACK_REGION: Region = {
  latitude: 29.3759,
  longitude: 47.9774,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

const StoreLocationAvailabilty: FC<ScreenNavigationProps> = ({
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const { params } =
    useRoute<RouteProp<RootStackParamsList, 'StoreLocationAvailability'>>();
  const isEdit = params?.mode === 'edit';

  const addressRef = useRef<TextInput>(null);
  const mapRef = useRef<MapView>(null);
  const lastProcessedUrl = useRef<string>('');

  const { coords } = useCurrentLocation();
  const [pin, setPin] = useState<LatLng | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const { data: myRestaurant } = useMyRestaurant();
  const updateRestaurant = useUpdateRestaurant();
  const reverseGeocode = useReverseGeocode();
  const resolveMapsUrl = useResolveMapsUrl();

  const schema = useMemo(
    () => createStoreLocationSchema(t),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, i18n.language],
  );

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    reset,
    trigger,
    formState: { isValid },
  } = useForm<StoreLocationFormValues>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      location: '',
      address: '',
      daysOpen: [],
      schedule: {},
    },
  });

  const daysOpen = watch('daysOpen');

  useEffect(() => {
    if (coords && !pin && !isEdit) setPin(coords);
  }, [coords, pin, isEdit]);

  const prefilled = useRef(false);

  useEffect(() => {
    if (!isEdit || prefilled.current || !myRestaurant) return;
    prefilled.current = true;

    const hours = myRestaurant.operatingHours ?? [];
    const schedule: NonNullable<StoreLocationFormValues['schedule']> = {};
    hours.forEach(h => {
      schedule[h.day] = {
        openingTime: hhmmToDate(h.openingTime),
        closingTime: hhmmToDate(h.closingTime),
      };
    });

    reset({
      location: myRestaurant.locationUrl ?? '',
      address: myRestaurant.address,
      daysOpen: hours.map(h => h.day),
      schedule,
    });

    // `reset` doesn't run the resolver, so validate the prefilled values now —
    // otherwise `isValid` stays false (Save disabled) and stale "required"
    // errors linger even though every field is populated.
    trigger();

    lastProcessedUrl.current = myRestaurant.locationUrl ?? '';

    if (myRestaurant.latitude != null && myRestaurant.longitude != null) {
      const c = {
        latitude: myRestaurant.latitude,
        longitude: myRestaurant.longitude,
      };
      setPin(c);
      mapRef.current?.animateToRegion({ ...FALLBACK_REGION, ...c }, 400);
    }
  }, [isEdit, myRestaurant, reset, trigger]);

  useEffect(() => {
    // Read both keys from the live form values so this never runs against a
    // stale `daysOpen` closure while `schedule` is fresh (which happened during
    // the edit-mode prefill `reset` and wiped the just-populated times).
    const currentSchedule = getValues('schedule') || {};
    const nextKeys = getValues('daysOpen') ?? [];
    const currentKeys = Object.keys(currentSchedule);

    const keysEqual =
      nextKeys.length === currentKeys.length &&
      nextKeys.every(k => currentKeys.includes(k));

    if (keysEqual) return;

    const next: NonNullable<StoreLocationFormValues['schedule']> = {};
    nextKeys.forEach(day => {
      next[day] = currentSchedule[day] ?? {};
    });

    setValue('schedule', next, { shouldValidate: true, shouldDirty: true });
  }, [daysOpen, getValues, setValue]);

  const setLocationUrlIfEmpty = useCallback(
    (c: LatLng) => {
      if (getValues('location')) return;
      const url = buildMapsUrl(c.latitude, c.longitude);
      lastProcessedUrl.current = url;
      setValue('location', url, { shouldValidate: true });
    },
    [getValues, setValue],
  );

  const fillAddressFromCoords = useCallback(
    (c: LatLng) => {
      reverseGeocode.mutate(c, {
        onSuccess: res => {
          if (res.formattedAddress) {
            setValue('address', res.formattedAddress, {
              shouldValidate: true,
              shouldDirty: true,
            });
          }
        },
      });
    },
    [reverseGeocode, setValue],
  );

  const applyLocation = useCallback(
    (c: LatLng, address?: string) => {
      setPin(c);
      mapRef.current?.animateToRegion({ ...FALLBACK_REGION, ...c }, 400);
      if (address) {
        setValue('address', address, {
          shouldValidate: true,
          shouldDirty: true,
        });
      }
      setLocationUrlIfEmpty(c);
    },
    [setValue, setLocationUrlIfEmpty],
  );

  const handleMapPoint = useCallback(
    (e: { nativeEvent: { coordinate: LatLng } }) => {
      const c = e.nativeEvent.coordinate;
      setPin(c);
      fillAddressFromCoords(c);
      setLocationUrlIfEmpty(c);
    },
    [fillAddressFromCoords, setLocationUrlIfEmpty],
  );

  const handleSelectPlace = useCallback(
    (selection: { latitude: number; longitude: number; address: string }) => {
      applyLocation(
        { latitude: selection.latitude, longitude: selection.longitude },
        selection.address,
      );
    },
    [applyLocation],
  );

  const locationValue = watch('location');
  const debouncedLocation = useDebouncedValue(locationValue ?? '', 600);

  useEffect(() => {
    const url = (debouncedLocation ?? '').trim();
    if (!url || url === lastProcessedUrl.current) return;
    lastProcessedUrl.current = url;

    const coordsFromUrl = parseMapsUrl(url);
    if (coordsFromUrl) {
      applyLocation(coordsFromUrl);
      fillAddressFromCoords(coordsFromUrl);
      return;
    }

    if (/^https?:\/\//i.test(url)) {
      resolveMapsUrl.mutate(url, {
        onSuccess: res => {
          const c = { latitude: res.latitude, longitude: res.longitude };
          applyLocation(c, res.formattedAddress);
          if (!res.formattedAddress) fillAddressFromCoords(c);
        },
        onError: err =>
          toast.error(
            parseApiError(err).message,
            t('storeLocation.invalidMapsLink'),
          ),
      });
    }
  }, [
    debouncedLocation,
    applyLocation,
    fillAddressFromCoords,
    resolveMapsUrl,
    t,
  ]);

  const buildLocationDraft = useCallback(
    (data: StoreLocationFormValues): StoreLocationDraft => {
      const operatingHours = (data.daysOpen ?? [])
        .map(day => {
          const entry = data.schedule?.[day];
          if (!entry?.openingTime || !entry?.closingTime) return null;
          return {
            day,
            openingTime: toHHmm(entry.openingTime),
            closingTime: toHHmm(entry.closingTime),
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      return {
        locationUrl: data.location || undefined,
        address: data.address,
        latitude: pin!.latitude,
        longitude: pin!.longitude,
        operatingHours,
      };
    },
    [pin],
  );

  const onNext = useCallback(
    (data: StoreLocationFormValues) => {
      if (!pin || !params?.basicInfo) return;
      navigation.navigate('StoreVerification', {
        basicInfo: params.basicInfo,
        location: buildLocationDraft(data),
      });
    },
    [pin, navigation, params, buildLocationDraft],
  );

  const onSave = useCallback(
    async (data: StoreLocationFormValues) => {
      if (!pin) return;
      try {
        setSubmitting(true);
        const draft = buildLocationDraft(data);
        await updateRestaurant.mutateAsync({
          locationUrl: draft.locationUrl,
          address: draft.address,
          latitude: draft.latitude,
          longitude: draft.longitude,
          operatingHours:
            draft.operatingHours as UpdateRestaurantDto['operatingHours'],
        });
        toast.success(t('common.saved'));
        navigation.goBack();
      } catch (err) {
        toast.error(parseApiError(err).message);
      } finally {
        setSubmitting(false);
      }
    },
    [pin, buildLocationDraft, updateRestaurant, navigation, t],
  );

  const canProceed = isEdit
    ? isValid && !!pin && !submitting
    : isValid && !!pin && !!params?.basicInfo;

  return (
    <View style={styles.container}>
      <CommonHeader
        label={t('storeLocation.title')}
        onPress={() => navigation.goBack()}
        rightLabel={isEdit ? undefined : '2/3'}
      />

      <KeyboardAwareScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        enableOnAndroid
        enableResetScrollToCoords={false}
        extraScrollHeight={24}
        extraHeight={120}
      >
        <PlacesAutocompleteField
          label={t('storeLocation.searchAddress')}
          placeholder={t('storeLocation.searchHint')}
          coords={coords}
          onSelect={handleSelectPlace}
        />

        <View>
          <Text style={styles.mapLabel}>{t('storeLocation.pinLocation')}</Text>
          <View style={styles.mapWrapper}>
            <MapView
              ref={mapRef}
              style={styles.map}
              initialRegion={
                coords ? { ...FALLBACK_REGION, ...coords } : FALLBACK_REGION
              }
              onPress={handleMapPoint}
            >
              {pin && (
                <Marker coordinate={pin} draggable onDragEnd={handleMapPoint} />
              )}
            </MapView>
          </View>
          <Text style={styles.mapHint}>
            {pin
              ? `${pin.latitude.toFixed(5)}, ${pin.longitude.toFixed(5)}`
              : t('storeLocation.tapToSetPin')}
          </Text>
        </View>

        <InputField
          ref={addressRef}
          control={control}
          name="address"
          label={t('storeLocation.address')}
          placeholder={t('storeLocation.typeAddress')}
          returnKeyType="done"
        />

        <InputField
          control={control}
          name="location"
          label={`${t('storeLocation.location')} (${t('common.optional')})`}
          placeholder={t('storeLocation.pasteMapsLink')}
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
        />

        <MultiSelectDropdownField
          control={control}
          name="daysOpen"
          label={`${t('storeLocation.daysOpen')} (${t('common.optional')})`}
          placeholder={t('storeLocation.selectDays')}
          data={DAYS_DATA}
        />

        {daysOpen && daysOpen.length > 0 && (
          <View style={styles.schedulesBlock}>
            {daysOpen.map(day => {
              const dayLabel =
                DAYS_DATA.find(d => d.value === day)?.label ?? day;
              return (
                <View key={day} style={styles.dayBlock}>
                  <Text style={styles.dayTitle}>{dayLabel}</Text>
                  <View style={styles.timesRow}>
                    <TimePickerField
                      control={control}
                      name={`schedule.${day}.openingTime` as any}
                      label={t('storeLocation.openingTime')}
                      required
                      containerStyle={styles.timeCol}
                      minuteInterval={5}
                    />
                    <TimePickerField
                      control={control}
                      name={`schedule.${day}.closingTime` as any}
                      label={t('storeLocation.closingTime')}
                      required
                      containerStyle={styles.timeCol}
                      minuteInterval={5}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </KeyboardAwareScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <PrimaryButton
          title={isEdit ? t('common.save') : t('storeLocation.next')}
          onPress={handleSubmit(isEdit ? onSave : onNext)}
          loading={submitting}
          disabled={!canProceed}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    gap: 18,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors.background,
  },
  mapLabel: {
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
    marginBottom: 8,
  },
  mapWrapper: {
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
  },
  map: {
    flex: 1,
  },
  mapHint: {
    fontSize: 13,
    color: colors.palette.grayMedium,
    ...getFontStyle('Medium'),
    marginTop: 6,
  },
  schedulesBlock: {
    gap: 18,
    marginTop: 4,
  },
  dayBlock: {
    gap: 10,
  },
  dayTitle: {
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
  },
  timesRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timeCol: {
    flex: 1,
  },
});

export default StoreLocationAvailabilty;

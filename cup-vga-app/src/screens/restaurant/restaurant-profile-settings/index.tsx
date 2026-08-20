import { FC, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { CommonActions } from '@react-navigation/native';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { ScreenNavigationProps } from '../../../types';
import { ICONS, IMAGES } from '../../../constants';
import CommonHeader from '../../../components/common-header';
import SettingsMenuItem from '../../../components/settings-menu-item';
import LogoutModal from '../../../components/modals/logout-modal';
import DeleteStoreModal from '../../../components/modals/delete-store-modal';
import {
  useDeleteRestaurant,
  useMyRestaurant,
} from '../../../features/restaurants/restaurants.hooks';
import { useLogout } from '../../../features/auth/auth.hooks';
import { parseApiError } from '../../../api/parseApiError';
import { toast } from '../../../helpers/toast';
import { getVersion } from 'react-native-device-info';

const APP_VERSION = getVersion();
const LRM = '\u200E';

const RestaurantProfileSettingsScreen: FC<ScreenNavigationProps> = ({
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const [showLogout, setShowLogout] = useState<boolean>(false);
  const [showDeleteStore, setShowDeleteStore] = useState<boolean>(false);

  const { data: restaurant } = useMyRestaurant();
  const { mutate: logout } = useLogout();
  const { mutate: deleteRestaurant, isPending: isDeletingStore } =
    useDeleteRestaurant();

  return (
    <>
      <View style={styles.container}>
        <CommonHeader
          label={t('restaurantSettings.settings')}
          onPress={() => navigation.goBack()}
        />

        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 24 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.profileBlock}>
            <Image
              source={
                restaurant?.restaurantLogoUrl
                  ? { uri: restaurant.restaurantLogoUrl }
                  : IMAGES.RESTAURANT_PROFILE_IMG
              }
              style={styles.avatar}
            />
            <Text style={styles.restaurantName}>
              {restaurant?.storeName ?? ''}
            </Text>
            <Text style={styles.restaurantMeta}>
              {`${LRM}${restaurant?.email ?? ''}${LRM}`}
            </Text>
            <Text style={styles.restaurantMeta}>
              {restaurant?.phoneNumber
                ? `${LRM}${restaurant.countryCode ?? ''} ${
                    restaurant.phoneNumber
                  }${LRM}`
                : ''}
            </Text>
          </View>

          <View style={styles.menuList}>
            <SettingsMenuItem
              label={t('restaurantSettings.restaurantInformation')}
              onPress={() =>
                navigation.navigate('StoreBasicInfo', { mode: 'edit' })
              }
            />
            <SettingsMenuItem
              label={t('restaurantSettings.offerManagement')}
              onPress={() => navigation.navigate('OfferManagement')}
            />
            <SettingsMenuItem
              label={t('restaurantSettings.locationAvailability')}
              onPress={() =>
                navigation.navigate('StoreLocationAvailability', {
                  mode: 'edit',
                })
              }
            />
            <SettingsMenuItem
              label={t('restaurantSettings.documents')}
              onPress={() =>
                navigation.navigate('StoreVerification', { mode: 'edit' })
              }
            />
          </View>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setShowLogout(true)}
            style={styles.logoutButton}
          >
            <ICONS.LogoutIcon />
            <Text style={styles.logoutText}>{t('profile.logout')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setShowDeleteStore(true)}
            style={styles.deleteStoreButton}
          >
            <ICONS.TrashIcon width={20} height={20} />
            <Text style={styles.deleteStoreText}>
              {t('restaurantSettings.deleteStore')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() =>
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: 'BottomNavigator' }],
                }),
              )
            }
          >
            <Text style={styles.loginAsUserText}>
              {t('restaurantSettings.loginAsUser')}
            </Text>
          </TouchableOpacity>

          <Text style={styles.versionText}>
            {t('profile.version', { version: APP_VERSION })}
          </Text>
        </ScrollView>
      </View>

      {showLogout && (
        <LogoutModal
          visible={showLogout}
          onClose={() => setShowLogout(false)}
          onLogout={() => {
            setShowLogout(false);
            logout();
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              }),
            );
          }}
        />
      )}

      <DeleteStoreModal
        visible={showDeleteStore}
        loading={isDeletingStore}
        onClose={() => setShowDeleteStore(false)}
        onDelete={() => {
          deleteRestaurant(undefined, {
            onSuccess: () => {
              setShowDeleteStore(false);
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [
                    {
                      name: 'BottomNavigator',
                      state: {
                        routes: [{ name: 'ProfileTab' }],
                      },
                    },
                  ],
                }),
              );
            },
            onError: err => {
              setShowDeleteStore(false);
              toast.error(parseApiError(err).message, t('common.error'));
            },
          });
        }}
      />
    </>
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
  },
  profileBlock: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 28,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.palette.halfWhite,
    marginBottom: 10,
  },
  restaurantName: {
    fontSize: 18,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
  },
  restaurantMeta: {
    fontSize: 13,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
    writingDirection: 'ltr',
  },
  menuList: {
    gap: 12,
    marginBottom: 24,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.palette.primaryLight,
    borderRadius: 12,
    paddingVertical: 18,
    marginTop: 8,
  },
  logoutText: {
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('Medium'),
  },
  deleteStoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#FEF3F2',
    borderRadius: 12,
    paddingVertical: 18,
    marginTop: 12,
  },
  deleteStoreText: {
    fontSize: 16,
    color: colors.palette.red,
    ...getFontStyle('Medium'),
  },
  versionText: {
    textAlign: 'center',
    marginTop: 6,
    fontSize: 14,
    color: colors.palette.grayMedium,
    ...getFontStyle('Medium'),
  },
  loginAsUserText: {
    textAlign: 'center',
    marginTop: 16,
    fontSize: 14,
    color: colors.palette.primary,
    ...getFontStyle('SemiBold'),
  },
});

export default RestaurantProfileSettingsScreen;

import { FC, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  I18nManager,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { CommonActions } from '@react-navigation/native';
import { getVersion } from 'react-native-device-info';
import { ICONS, IMAGES } from '../../../constants';
import { colors } from '../../../theme/colors';
import { getFontStyle } from '../../../theme/fonts';
import { BOTTOM_NAV_HEIGHT } from '../../../theme/dimentions';
import { ScreenNavigationProps, StoreApplicationStatus } from '../../../types';
import NotificationBell from '../../../components/notification-bell';
import LogoutModal from '../../../components/modals/logout-modal';
import DeleteAccountModal from '../../../components/modals/delete-account-modal';
import { useAppSelector } from '../../../store/hooks';
import { useLogout } from '../../../features/auth/auth.hooks';
import { useDeleteAccount, useMe } from '../../../features/users/users.hooks';
import { useMyRestaurant } from '../../../features/restaurants/restaurants.hooks';

// Read the real installed app version (iOS CFBundleShortVersionString /
// Android versionName) instead of a hardcoded string.
const APP_VERSION = getVersion();
const LRM = '\u200E';

const ProfileScreen: FC<ScreenNavigationProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const reduxStoreStatus = useAppSelector(state => state.store.status);

  const { mutate: logout } = useLogout();
  const { mutate: deleteAccount, isPending: isDeletingAccount } =
    useDeleteAccount();
  const { data: user } = useMe();
  const { data: restaurant, isFetched: isRestaurantFetched } =
    useMyRestaurant();

  const [showLogout, setShowLogout] = useState<boolean>(false);
  const [showDeleteAccount, setShowDeleteAccount] = useState<boolean>(false);

  // Mirror the live approval status straight from the server (approved /
  // rejected / pending). Falls back to the locally-tracked status only
  // before the owner's restaurant query has settled at least once — once it
  // has (e.g. after a delete, which returns no restaurant), trust that
  // result instead of a stale redux flag left over from an earlier session.
  const storeStatus: StoreApplicationStatus = restaurant
    ? restaurant.approvalStatus ?? 'pending'
    : isRestaurantFetched
    ? 'none'
    : reduxStoreStatus;

  // Pending + rejected share the lighter "status" card (icon + subtitle);
  // approved / none use the solid primary call-to-action.
  const isStatusCard = storeStatus === 'pending' || storeStatus === 'rejected';

  const onStoreCardPress = (): void => {
    if (storeStatus === 'none') navigation.navigate('StoreBasicInfo');
    else if (storeStatus === 'pending')
      navigation.navigate('ApplicationUnderReview');
    // Approved + rejected both open the store home, which surfaces the
    // approved controls or the rejection notice respectively.
    else navigation.navigate('RestaurantHome');
  };

  const storeCardLabel =
    storeStatus === 'pending'
      ? t('profile.applicationPendingTitle')
      : storeStatus === 'rejected'
      ? t('profile.applicationRejectedTitle')
      : storeStatus === 'approved'
      ? t('profile.seeStoreInfo')
      : t('profile.joinAsStore');

  const storeCardSubtitle =
    storeStatus === 'pending'
      ? t('profile.applicationPendingSubtitle')
      : storeStatus === 'rejected'
      ? t('profile.applicationRejectedSubtitle')
      : undefined;

  const currentLanguageLabel = t(
    `languages.${i18n.language === 'ar' ? 'ar' : 'en'}`,
  );

  return (
    <>
      <View style={styles.container}>
        <View style={[styles.headerWrapper, { paddingTop: insets.top }]}>
          <View style={styles.header}>
            <ICONS.CupAppHeaderIcon />
            <NotificationBell
              onPress={() => navigation.navigate('Notifications')}
            />
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          style={styles.scrollView}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: insets.bottom + BOTTOM_NAV_HEIGHT + 24 },
          ]}
        >
          <View style={[styles.card, styles.profileCard]}>
            <Image
              source={
                user?.profilePicture
                  ? { uri: user.profilePicture }
                  : IMAGES.PROFILE_IMG
              }
              style={styles.avatar}
            />
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.fullName ?? ''}</Text>
              <Text style={styles.userPhone}>
                {user?.phoneNo
                  ? `${LRM}${user.countryCode ?? ''} ${user.phoneNo}${LRM}`
                  : user?.email ?? ''}
              </Text>
            </View>
            <TouchableOpacity
              // eslint-disable-next-line react-native/no-inline-styles
              style={{ marginLeft: I18nManager.isRTL ? 10 : undefined }}
              onPress={() => navigation.navigate('EditProfile')}
              activeOpacity={0.75}
            >
              <Text style={styles.editText}>{t('profile.edit')}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => navigation.navigate('AppLanguage')}
            activeOpacity={0.75}
            style={styles.card}
          >
            <View style={styles.row}>
              <ICONS.LanguageIcon />
              <Text style={styles.menuText}>{t('profile.language')}</Text>
              <View style={styles.rightSection}>
                <Text style={styles.subText}>{currentLanguageLabel}</Text>
                <View style={styles.chevronWrapper}>
                  <ICONS.ArrowRightIcon />
                </View>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('ContactUs')}
            activeOpacity={0.75}
            style={styles.card}
          >
            <View style={styles.row}>
              <ICONS.ContactUsIcon />
              <Text style={styles.menuText}>{t('profile.contactUs')}</Text>
              <View style={styles.chevronWrapper}>
                <ICONS.ArrowRightIcon />
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onStoreCardPress}
            activeOpacity={0.75}
            style={[
              styles.storeButton,
              isStatusCard && styles.storeButtonPending,
            ]}
          >
            <View style={styles.storeRow}>
              <View style={styles.leftSection}>
                {storeStatus === 'pending' ? (
                  <ICONS.HourGlassIcon />
                ) : storeStatus === 'rejected' ? (
                  <ICONS.BlackCrossIcon width={28} height={28} />
                ) : (
                  <ICONS.StoreIcon />
                )}
                <View style={styles.storeTextWrapper}>
                  <Text
                    style={[
                      styles.storeButtonText,
                      isStatusCard && styles.storeButtonTextPending,
                    ]}
                  >
                    {storeCardLabel}
                  </Text>
                  {storeCardSubtitle && (
                    <Text style={styles.storeButtonSubText}>
                      {storeCardSubtitle}
                    </Text>
                  )}
                </View>
              </View>
              <View style={styles.chevronWrapper}>
                {isStatusCard ? (
                  <ICONS.ArrowRightIcon />
                ) : (
                  <ICONS.ArrowRightWhiteIcon />
                )}
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowLogout(true)}
            activeOpacity={0.75}
            style={styles.logoutButton}
          >
            <View style={styles.rowCenter}>
              <ICONS.LogoutIcon />
              <Text style={styles.logoutText}>{t('profile.logout')}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowDeleteAccount(true)}
            activeOpacity={0.75}
            style={styles.deleteAccountButton}
          >
            <View style={styles.rowCenter}>
              <ICONS.TrashIcon width={20} height={20} />
              <Text style={styles.deleteAccountText}>
                {t('profile.deleteAccount')}
              </Text>
            </View>
          </TouchableOpacity>

          <Text style={styles.versionText}>
            {t('profile.version', { version: APP_VERSION })}
          </Text>
        </ScrollView>
      </View>

      <DeleteAccountModal
        visible={showDeleteAccount}
        loading={isDeletingAccount}
        onClose={() => setShowDeleteAccount(false)}
        onDelete={() => {
          deleteAccount(undefined, {
            onSuccess: () => {
              setShowDeleteAccount(false);
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: 'Login' }],
                }),
              );
            },
            onError: () => {
              setShowDeleteAccount(false);
              Alert.alert(t('common.error'), t('common.somethingWentWrong'));
            },
          });
        }}
      />

      <LogoutModal
        visible={showLogout}
        onClose={() => setShowLogout(false)}
        onLogout={() => {
          setShowLogout(false);
          // Calls /auth/logout then clears tokens + query cache (onSettled).
          logout();
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            }),
          );
        }}
      />
    </>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerWrapper: {
    backgroundColor: colors.background,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 60,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  profileCard: {
    paddingVertical: 20,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  userInfo: {
    flex: 1,
    marginLeft: 15,
  },
  userName: {
    fontSize: 20,
    ...getFontStyle('Bold'),
    color: colors.palette.dark,
  },
  userPhone: {
    fontSize: 14,
    ...getFontStyle('Regular'),
    color: colors.palette.lightDark,
    marginTop: 4,
    writingDirection: 'ltr',
  },
  editText: {
    fontSize: 14,
    color: colors.palette.primary,
    ...getFontStyle('SemiBold'),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: colors.palette.grayDark,
    ...getFontStyle('Medium'),
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subText: {
    color: colors.palette.lightDark,
    marginRight: 8,
    fontSize: 14,
    ...getFontStyle('Regular'),
  },
  chevronWrapper: {
    transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }],
  },
  storeButton: {
    backgroundColor: colors.palette.primary,
    borderRadius: 12,
    padding: 18,
    marginTop: 10,
  },
  storeButtonPending: {
    backgroundColor: colors.palette.primaryLight,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  storeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  storeTextWrapper: {
    flex: 1,
  },
  storeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    ...getFontStyle('Medium'),
    flexShrink: 1,
  },
  storeButtonTextPending: {
    color: colors.palette.grayDark,
    fontSize: 14,
  },
  storeButtonSubText: {
    color: colors.palette.grayMedium,
    fontSize: 11,
    ...getFontStyle('Regular'),
    marginTop: 1,
  },
  logoutButton: {
    backgroundColor: colors.palette.primaryLight,
    borderRadius: 10,
    padding: 18,
    marginTop: 25,
  },
  logoutText: {
    color: colors.palette.grayDark,
    fontSize: 16,
    ...getFontStyle('Medium'),
    marginLeft: 10,
  },
  deleteAccountButton: {
    backgroundColor: '#FEF3F2',
    borderRadius: 10,
    padding: 18,
    marginTop: 15,
  },
  deleteAccountText: {
    color: colors.palette.red,
    fontSize: 16,
    ...getFontStyle('Medium'),
    marginLeft: 10,
  },
  versionText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#717680',
    fontSize: 16,
    ...getFontStyle('Medium'),
  },
});

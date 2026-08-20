import { FC, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ScreenNavigationProps } from '../../../types';
import { colors } from '../../../theme/colors';
import CommonHeader from '../../../components/common-header';
import { ICONS, IMAGES, RESTAURANT_SETTINGS } from '../../../constants';
import { fonts } from '../../../theme/fonts';
import LogoutModal from '../../../components/modals/logout-modal';
import { getVersion } from 'react-native-device-info';

const RestaurantSettingsScreen: FC<ScreenNavigationProps> = ({
  navigation,
}) => {
  const [showLogout, setShowLogout] = useState<boolean>(false);

  return (
    <>
      <View style={styles.container}>
        <CommonHeader label="Settings" onPress={() => navigation.goBack()} />

        <View style={styles.profileContainer}>
          <Image
            source={IMAGES.RESTAURANT_PROFILE_IMG}
            style={styles.profileImg}
          />
          <Text style={styles.titleTxt}>Labelaa Restaurant - Cafe</Text>
          <Text style={styles.txt}>Labela@gmail.com</Text>
          <Text style={styles.txt}>+965 0000 0000</Text>
        </View>

        <View style={styles.optionsWrapper}>
          {RESTAURANT_SETTINGS.map(setting => (
            <TouchableOpacity
              style={styles.optionCard}
              key={setting.id.toString()}
              activeOpacity={0.75}
              onPress={() => navigation.navigate(setting.route as never)}
            >
              <Text style={styles.optionTxt}>{setting.title}</Text>
              <ICONS.ArrowRightIcon />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.btnWrapper}>
          <TouchableOpacity
            onPress={() => setShowLogout(true)}
            activeOpacity={0.75}
            style={styles.logoutButton}
          >
            <View style={styles.rowCenter}>
              <ICONS.LogoutIcon />
              <Text style={styles.logoutText}>Logout</Text>
            </View>
          </TouchableOpacity>
        </View>
        <Text style={styles.versionText}>Version {getVersion()}</Text>
      </View>

      <LogoutModal
        visible={showLogout}
        onClose={() => setShowLogout(false)}
        onLogout={() => setShowLogout(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  profileContainer: {
    alignItems: 'center',
    gap: 4,
    paddingTop: 20,
  },
  profileImg: {
    width: 89,
    height: 89,
    borderRadius: 100,
    marginBottom: 15,
  },
  titleTxt: {
    fontSize: 18,
    fontFamily: fonts.Urbanist.SemiBold,
    color: colors.palette.grayFull,
  },
  txt: {
    color: colors.palette.grayLight,
    fontSize: 14,
    fontFamily: fonts.Urbanist.Regular,
  },
  logoutButton: {
    backgroundColor: '#FEE4E2',
    borderRadius: 10,
    padding: 18,
    marginTop: 25,
  },
  logoutText: {
    color: colors.palette.grayDark,
    fontSize: 16,
    fontFamily: fonts.Urbanist.Medium,
    marginLeft: 10,
  },
  versionText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#717680',
    fontSize: 16,
    fontFamily: fonts.Urbanist.Medium,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnWrapper: {
    paddingHorizontal: 20,
  },
  optionsWrapper: {
    paddingHorizontal: 20,
    marginTop: 30,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingVertical: 20,
    paddingHorizontal: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
  optionTxt: {
    fontSize: 16,
    fontFamily: fonts.Urbanist.Medium,
    color: colors.palette.grayFull,
  },
});

export default RestaurantSettingsScreen;

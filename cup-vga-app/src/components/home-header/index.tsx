import { FC } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getFontStyle } from '../../theme/fonts';
import { colors } from '../../theme/colors';
import { ICONS } from '../../constants';

interface HomeHeaderProps {
  restaurantName: string;
  onSettingsPress: () => void;
}

const HomeHeader: FC<HomeHeaderProps> = ({
  restaurantName,
  onSettingsPress,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrapper, { paddingTop: insets.top }]}>
      <View style={styles.container}>
        <View style={styles.leftSide}>
          <ICONS.CupAppHeaderIcon />
          <Text style={styles.restaurantName}>{restaurantName}</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.75}
          onPress={onSettingsPress}
          style={styles.settingsButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ICONS.SettingsIcon />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.background,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
    zIndex: 10,
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.background,
  },
  leftSide: {
    flexDirection: 'column',
    gap: 8,
  },
  restaurantName: {
    fontSize: 18,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.lightBorderColor,
    backgroundColor: colors.palette.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default HomeHeader;

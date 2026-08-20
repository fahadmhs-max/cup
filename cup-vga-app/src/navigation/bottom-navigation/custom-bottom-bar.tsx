import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { NavigationProp } from '@react-navigation/native';
import { FC, JSX, ReactNode, useEffect } from 'react';
import Animated, {
  useSharedValue,
  Easing,
  withTiming,
} from 'react-native-reanimated';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { RootStackParamsList } from '../../types';
import { BOTTOM_NAV_HEIGHT } from '../../theme/dimentions';
import { getFontStyle } from '../../theme/fonts';
import { ICONS } from '../../constants';

type CustomBottomBarProps = BottomTabBarProps & {
  navigation: NavigationProp<RootStackParamsList>;
};

const TAB_CONFIG = [
  {
    routeName: 'HomeTab',
    labelKey: 'tabs.map',
    Icon: ICONS.MapIcon,
    FocusedIcon: ICONS.MapFocusedIcon,
  },
  {
    routeName: 'ListTab',
    labelKey: 'tabs.list',
    Icon: ICONS.ListIcon,
    FocusedIcon: ICONS.ListFocusedIcon,
  },
  {
    routeName: 'TrendingTab',
    labelKey: 'tabs.trending',
    Icon: ICONS.TrendingIcon,
    FocusedIcon: ICONS.TrendingFocusedIcon,
  },
  {
    routeName: 'FavoritesTab',
    labelKey: 'tabs.favorites',
    Icon: ICONS.FavoritesIcon,
    FocusedIcon: ICONS.FavoritesFocusedIcon,
  },
  {
    routeName: 'ProfileTab',
    labelKey: 'tabs.profile',
    Icon: ICONS.ProfileIcon,
    FocusedIcon: ICONS.ProfileFocusedIcon,
  },
] as const;

const CustomBottomBar: FC<CustomBottomBarProps> = ({
  state,
  descriptors,
  navigation,
}): JSX.Element => {
  const { t } = useTranslation();

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const scaleValues = state.routes.map(() => useSharedValue(1));

  const animateIcon = (index: number): void => {
    scaleValues[index].value = withTiming(
      1,
      {
        duration: 150,
        easing: Easing.inOut(Easing.ease),
      },
      () => {
        scaleValues[index].value = withTiming(1.1, {
          duration: 200,
          easing: Easing.inOut(Easing.ease),
        });
      },
    );
  };

  useEffect(() => {
    if (state.index !== undefined) {
      animateIcon(state.index);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.index]);

  const renderTabContent = (
    routeName: string,
    isFocused: boolean,
  ): ReactNode => {
    const config = TAB_CONFIG.find(c => c.routeName === routeName);
    if (!config) return null;

    const IconComponent = isFocused ? config.FocusedIcon : config.Icon;

    return (
      <View style={styles.centeredIcon}>
        <IconComponent />
        <Text
          style={[
            styles.tabLabel,
            isFocused ? styles.tabLabelFocused : styles.tabLabelDefault,
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          {t(config.labelKey)}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.wrapper}>
      {/* <View style={styles.topShadowLine} pointerEvents="none" /> */}

      <View style={styles.container}>
        {state?.routes?.map((route, index) => {
          const { options } = descriptors[route?.key];
          const isFocused = state?.index === index;

          const onPress = (): void => {
            if (!isFocused) {
              navigation.navigate(route?.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              style={styles.button}
            >
              <Animated.View
                style={{
                  transform: [{ scale: scaleValues[index] }],
                }}
              >
                {renderTabContent(route.name, isFocused)}
              </Animated.View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    height: BOTTOM_NAV_HEIGHT,
    width: '100%',
    backgroundColor: 'white',
    alignItems: 'center',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,

    // iOS shadow
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,

    // Android shadow
    elevation: 20,
  },
  topShadowLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#00000010',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  container: {
    height: '100%',
    width: '100%',
    flexDirection: 'row',
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabLabel: {
    marginTop: 5,
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: 2,
  },
  centeredIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 4,
  },
  tabLabelFocused: {
    color: '#C36B2C',
    ...getFontStyle('SemiBold'),
  },
  tabLabelDefault: {
    color: '#717680',
    ...getFontStyle('Medium'),
  },
});

export default CustomBottomBar;

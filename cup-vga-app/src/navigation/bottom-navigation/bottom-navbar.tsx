import { FC, JSX } from 'react';
import {
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamsList } from '../../types';

import HomeScreen from '../../screens/tabs/home';
import ListScreen from '../../screens/tabs/list';
import TrendingScreen from '../../screens/tabs/trending';
import FavoritesScreen from '../../screens/tabs/favorites';
import ProfileScreen from '../../screens/tabs/profile';
import CustomBottomBar from './custom-bottom-bar';

interface BottomNavBarProps {
  // need to figure out this later
  navigation: any;
}

const Stack = createNativeStackNavigator<RootStackParamsList>();

const HomeNavigator = (): JSX.Element => {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
    </Stack.Navigator>
  );
};

const ListNavigator = (): JSX.Element => {
  return (
    <Stack.Navigator
      initialRouteName="List"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="List" component={ListScreen} />
    </Stack.Navigator>
  );
};

const TrendingNavigator = (): JSX.Element => {
  return (
    <Stack.Navigator
      initialRouteName="Trending"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Trending" component={TrendingScreen} />
    </Stack.Navigator>
  );
};

const FavoritesNavigator = (): JSX.Element => {
  return (
    <Stack.Navigator
      initialRouteName="Favorites"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Favorites" component={FavoritesScreen} />
    </Stack.Navigator>
  );
};

const ProfileNavigator = (): JSX.Element => {
  return (
    <Stack.Navigator
      initialRouteName="Profile"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
  );
};

const BottomNavBar: FC<BottomNavBarProps> = (): JSX.Element => {
  const Tab = createBottomTabNavigator();

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      backBehavior="history"
      initialRouteName="HomeTab"
      // @ts-ignore
      // eslint-disable-next-line react/no-unstable-nested-components
      tabBar={(props: BottomTabBarProps) => <CustomBottomBar {...props} />}
    >
      <Tab.Screen name="HomeTab" component={HomeNavigator} />
      <Tab.Screen name="ListTab" component={ListNavigator} />
      <Tab.Screen name="TrendingTab" component={TrendingNavigator} />
      <Tab.Screen name="FavoritesTab" component={FavoritesNavigator} />
      <Tab.Screen name="ProfileTab" component={ProfileNavigator} />
    </Tab.Navigator>
  );
};

export default BottomNavBar;

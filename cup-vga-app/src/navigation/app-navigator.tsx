import { JSX } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamsList } from '../types';
import BottomNavBar from './bottom-navigation/bottom-navbar';
import CheckStateScreen from './check-state';
import LoginScreen from '../screens/auth/login';
import RegisterScreen from '../screens/auth/register';
import ResetPasswordScreen from '../screens/auth/reset-password';
import VerificationScreen from '../screens/auth/verification';
import SetPasswordScreen from '../screens/auth/set-password';
import GetStartedScreen from '../screens/onboarding/get-started';
import ChooseLanguageScreen from '../screens/onboarding/choose-language';
import WelcomeScreen from '../screens/onboarding/welcome';
import EditProfileScreen from '../screens/common/edit-profile';
import AppLanguageScreen from '../screens/common/app-language';
import SavedRestaurantsScreen from '../screens/common/saved-restaurants';
import NotificationsScreen from '../screens/common/notifications';
import ContactUsScreen from '../screens/common/contact-us';
import RestaurantSettingsScreen from '../screens/restaurant/settings';
import StoreBasicInfoScreen from '../screens/restaurant/store-basic-info';
import StoreLocationAvailabilty from '../screens/restaurant/store-location-availability';
import StoreVerificationScreen from '../screens/restaurant/store-verification';
import ApplicationUnderReviewScreen from '../screens/restaurant/application-under-review';
import RestaurantHomeScreen from '../screens/restaurant/restaurant-home';
import ActiveOffersScreen from '../screens/restaurant/active-offers';
import AddOfferScreen from '../screens/restaurant/add-offer';
import RestaurantProfileSettingsScreen from '../screens/restaurant/restaurant-profile-settings';
import OfferManagementScreen from '../screens/restaurant/offer-management';
import RestaurantDetailsScreen from '../screens/restaurant/restaurant-details';

const Stack = createNativeStackNavigator<RootStackParamsList>();

const AppNavigator = (): JSX.Element => {
  return (
    <Stack.Navigator initialRouteName="CheckState">
      <Stack.Group>
        <Stack.Screen
          options={{ headerShown: false }}
          name="CheckState"
          component={CheckStateScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="Login"
          component={LoginScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="Register"
          component={RegisterScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="ResetPassword"
          component={ResetPasswordScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="Verification"
          component={VerificationScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="SetPassword"
          component={SetPasswordScreen}
        />
        <Stack.Screen
          options={{ headerShown: false, animation: 'fade' }}
          name="GetStarted"
          component={GetStartedScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="ChooseLanguage"
          component={ChooseLanguageScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="Welcome"
          component={WelcomeScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="EditProfile"
          component={EditProfileScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="AppLanguage"
          component={AppLanguageScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="SavedRestaurants"
          component={SavedRestaurantsScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="Notifications"
          component={NotificationsScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="ContactUs"
          component={ContactUsScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="RestaurantSettings"
          component={RestaurantSettingsScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="StoreBasicInfo"
          component={StoreBasicInfoScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="StoreLocationAvailability"
          component={StoreLocationAvailabilty}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="StoreVerification"
          component={StoreVerificationScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="ApplicationUnderReview"
          component={ApplicationUnderReviewScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="RestaurantHome"
          component={RestaurantHomeScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="ActiveOffers"
          component={ActiveOffersScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="AddOffer"
          component={AddOfferScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="RestaurantProfileSettings"
          component={RestaurantProfileSettingsScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="OfferManagement"
          component={OfferManagementScreen}
        />
        <Stack.Screen
          options={{ headerShown: false }}
          name="RestaurantDetails"
          component={RestaurantDetailsScreen}
        />
        <Stack.Screen name="BottomNavigator" options={{ headerShown: false }}>
          {({ navigation }) => <BottomNavBar navigation={navigation} />}
        </Stack.Screen>
      </Stack.Group>
    </Stack.Navigator>
  );
};

export default AppNavigator;

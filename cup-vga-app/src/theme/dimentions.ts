import { Platform, Dimensions, StatusBar } from 'react-native';
import { vScale } from './scale';

export const SCREEN_WIDTH = Dimensions.get('window').width;
export const SCREEN_HEIGHT = Dimensions.get('window').height;

export const PLATFORM_IOS = Platform.OS === 'ios';
export const STATUSBAR_HEIGHT = StatusBar.currentHeight;

export const HEADER_HEIGHT = vScale(80);
export const BOTTOM_NAV_HEIGHT = vScale(70);

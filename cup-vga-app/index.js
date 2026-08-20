import { AppRegistry } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import notifee from '@notifee/react-native';
import App from './App';
import { name as appName } from './app.json';
import { ensureDefaultChannel } from './src/features/notifications/push';

messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log(
    '[push] background message received:',
    JSON.stringify({
      notification: remoteMessage?.notification,
      data: remoteMessage?.data,
    }),
  );
  await ensureDefaultChannel();
});

notifee.onBackgroundEvent(async () => {});

AppRegistry.registerComponent(appName, () => App);

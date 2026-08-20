import Toast from 'react-native-toast-message';

export const toast = {
  success: (message: string, title?: string) =>
    Toast.show({
      type: 'success',
      text1: title ?? message,
      text2: title ? message : undefined,
    }),
  error: (message: string, title?: string) =>
    Toast.show({
      type: 'error',
      text1: title ?? message,
      text2: title ? message : undefined,
    }),
  info: (message: string, title?: string) =>
    Toast.show({
      type: 'info',
      text1: title ?? message,
      text2: title ? message : undefined,
    }),
  hide: () => Toast.hide(),
};

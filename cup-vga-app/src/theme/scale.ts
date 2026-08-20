import {
  scale as s,
  verticalScale as vs,
  moderateScale as ms,
  moderateVerticalScale as mvs,
} from 'react-native-size-matters';

export const scale = (size: number) => s(size);
export const vScale = (size: number) => vs(size);
export const mScale = (size: number, factor: number = 0.5) => ms(size, factor);
export const mvScale = (size: number, factor: number = 0.5) =>
  mvs(size, factor);

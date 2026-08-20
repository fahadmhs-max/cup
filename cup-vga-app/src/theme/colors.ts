const palette = {
  primary: '#C36B2C',
  primaryLight: '#eed4c2',
  primary300: '#C36B2C47',
  grayLight: '#717680',
  grayUltraLight: '#A4A7AE',
  grayMedium: '#535862',
  gray100: '#F5F5F5',
  grayDark: '#252B37',
  gray300: '#D5D7DA',
  grayFull: '#181D27',
  white: '#FFFFFF',
  halfWhite: '#FAFAFA',
  dark: '#111827',
  lightDark: '#4B5563',
  red: '#F04438',
  green: '#08C600',
  blue: '#1A8CFF',
  pink100: '#FEE4E2',
} as const;

export const colors = {
  palette,
  error: '#D92D20',
  background: palette.white,
  lightBorderColor: '#E9EAEB',
} as const;

import { FC } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { ToastConfig, ToastConfigParams } from 'react-native-toast-message';
import { colors } from '../../theme/colors';
import { getFontStyle } from '../../theme/fonts';

type Variant = 'success' | 'error' | 'info';

const VARIANTS: Record<
  Variant,
  { accent: string; tint: string; glyph: string }
> = {
  success: { accent: colors.palette.green, tint: '#E7F8E6', glyph: '✓' },
  error: { accent: colors.palette.red, tint: colors.palette.pink100, glyph: '✕' },
  info: { accent: colors.palette.primary, tint: colors.palette.primaryLight, glyph: 'i' },
};

interface BaseToastProps extends ToastConfigParams<unknown> {
  variant: Variant;
}

const BaseToast: FC<BaseToastProps> = ({ variant, text1, text2 }) => {
  const v = VARIANTS[variant];
  return (
    <View style={[styles.card, { borderLeftColor: v.accent }]}>
      <View style={[styles.iconCircle, { backgroundColor: v.accent }]}>
        <Text style={styles.glyph}>{v.glyph}</Text>
      </View>
      <View style={styles.textWrap}>
        {!!text1 && (
          <Text style={styles.title} numberOfLines={2}>
            {text1}
          </Text>
        )}
        {!!text2 && (
          <Text style={styles.message} numberOfLines={2}>
            {text2}
          </Text>
        )}
      </View>
    </View>
  );
};

export const toastConfig: ToastConfig = {
  success: props => <BaseToast {...props} variant="success" />,
  error: props => <BaseToast {...props} variant="error" />,
  info: props => <BaseToast {...props} variant="info" />,
};

const styles = StyleSheet.create({
  card: {
    width: '92%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.palette.white,
    borderRadius: 14,
    borderLeftWidth: 4,
    paddingVertical: 12,
    paddingHorizontal: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 5,
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: {
    color: colors.palette.white,
    fontSize: 15,
    lineHeight: 18,
    ...getFontStyle('Bold'),
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 14,
    color: colors.palette.grayDark,
    ...getFontStyle('SemiBold'),
  },
  message: {
    fontSize: 12,
    color: colors.palette.grayMedium,
    ...getFontStyle('Regular'),
  },
});

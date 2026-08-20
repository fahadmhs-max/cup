import { FC } from 'react';
import { View, Text, Switch, StyleSheet, Platform } from 'react-native';
import { colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

interface StatusToggleCardProps {
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  activeColor?: string;
  disabled?: boolean;
}

const StatusToggleCard: FC<StatusToggleCardProps> = ({
  title,
  subtitle,
  value,
  onValueChange,
  activeColor = colors.palette.primary,
  disabled = false,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.textBlock}>
        <Text style={styles.title}>{title}</Text>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>

      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: '#E5E5E5', true: activeColor }}
        thumbColor={
          Platform.OS === 'android' ? colors.palette.white : undefined
        }
        ios_backgroundColor="#E5E5E5"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 15,
    paddingVertical: 20,
    borderRadius: 16,
    backgroundColor: colors.palette.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 16,
    color: colors.palette.grayDark,
    fontFamily: fonts.Urbanist.SemiBold,
  },
  subtitle: {
    fontSize: 13,
    color: colors.palette.grayDark,
    fontFamily: fonts.Urbanist.Regular,
  },
});

export default StatusToggleCard;

import { FC, ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

export interface InfoBlockRow {
  icon: ReactNode;
  primary: string;
  secondary?: string;
}

interface InfoBlockCardProps {
  rows: InfoBlockRow[];
}

const InfoBlockCard: FC<InfoBlockCardProps> = ({ rows }) => {
  return (
    <View style={styles.card}>
      {rows.map((row, index) => (
        <View key={index}>
          <View style={styles.row}>
            <View style={styles.iconBubble}>{row.icon}</View>
            <View style={styles.textCol}>
              <Text style={styles.primary}>{row.primary}</Text>
              {!!row.secondary && (
                <Text style={styles.secondary}>{row.secondary}</Text>
              )}
            </View>
          </View>
          {index < rows.length - 1 && <View style={styles.divider} />}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    backgroundColor: colors.palette.white,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 6,
  },
  iconBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.palette.halfWhite,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textCol: {
    flex: 1,
    gap: 2,
    paddingTop: 6,
  },
  primary: {
    fontSize: 14,
    color: colors.palette.grayDark,
    fontFamily: fonts.Urbanist.Medium,
    lineHeight: 20,
  },
  secondary: {
    fontSize: 14,
    color: colors.palette.grayDark,
    fontFamily: fonts.Urbanist.Medium,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: colors.lightBorderColor,
    marginVertical: 8,
  },
});

export default InfoBlockCard;

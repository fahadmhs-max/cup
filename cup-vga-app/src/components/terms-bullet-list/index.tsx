import { FC } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { fonts } from '../../theme/fonts';
import { colors } from '../../theme/colors';
import { ICONS } from '../../constants';

interface TermsBulletListProps {
  items: string[];
}

const TermsBulletList: FC<TermsBulletListProps> = ({ items }) => {
  return (
    <View style={styles.card}>
      {items.map((item, index) => (
        <View key={index} style={styles.row}>
          <ICONS.GreenTickIcon />
          <Text style={styles.text}>{item}</Text>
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
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  text: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: colors.palette.grayMedium,
    fontFamily: fonts.Urbanist.Medium,
  },
});

export default TermsBulletList;

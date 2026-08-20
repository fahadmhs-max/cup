import { FC, ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../../../theme/colors';
import { fonts } from '../../../../theme/fonts';

export interface ScheduleEntry {
  day: string;
  time: string;
}

interface ScheduleRowProps {
  icon: ReactNode;
  entries: ScheduleEntry[];
}

const ScheduleRow: FC<ScheduleRowProps> = ({ icon, entries }) => {
  return (
    <View style={styles.row}>
      {icon}
      <View style={styles.entriesCol}>
        {entries.map((entry, i) => (
          <View key={i} style={styles.entryRow}>
            <Text style={styles.day}>{entry.day}</Text>
            <Text style={styles.time}>{entry.time}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 6,
  },

  entriesCol: {
    flex: 1,
    gap: 4,
    paddingTop: 6,
  },
  entryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  day: {
    fontSize: 14,
    color: colors.palette.grayMedium,
    fontFamily: fonts.Urbanist.Medium,
  },
  time: {
    fontSize: 14,
    color: colors.palette.grayMedium,
    fontFamily: fonts.Urbanist.Medium,
  },
});

export default ScheduleRow;

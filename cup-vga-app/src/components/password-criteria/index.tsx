import React, { FC, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { getFontStyle } from '../../theme/fonts';
import { colors } from '../../theme/colors';

interface PasswordCriteriaProps {
  password: string;
}

interface ItemProps {
  label: string;
  valid: boolean;
}

const Item: FC<ItemProps> = ({ label, valid }) => (
  <View style={styles.row}>
    <View style={[styles.box, valid && styles.boxActive]}>
      <Text style={styles.tick}>✓</Text>
    </View>
    <Text style={[styles.label, valid && styles.labelActive]}>{label}</Text>
  </View>
);

const PasswordCriteria: FC<PasswordCriteriaProps> = ({ password }) => {
  const { t } = useTranslation();

  const checks = useMemo(() => {
    return {
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    };
  }, [password]);

  return (
    <View style={styles.container}>
      <Item label={t('passwordCriteria.minLength')} valid={checks.length} />
      <Item label={t('passwordCriteria.uppercase')} valid={checks.upper} />
      <Item label={t('passwordCriteria.lowercase')} valid={checks.lower} />
      <Item label={t('passwordCriteria.numbers')} valid={checks.number} />
      <Item label={t('passwordCriteria.specialChars')} valid={checks.special} />
    </View>
  );
};

export default PasswordCriteria;

const styles = StyleSheet.create({
  container: {
    gap: 10,
    marginTop: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: '#E9EAEB',
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E9EAEB',
  },
  boxActive: {
    backgroundColor: '#22C55E',
    borderColor: '#22C55E',
  },
  tick: {
    color: colors.palette.white,
    fontSize: 12,
    ...getFontStyle('Bold'),
  },
  label: {
    fontSize: 16,
    color: '#A4A7AE',
    ...getFontStyle('Regular'),
  },
  labelActive: {
    color: '#22C55E',
  },
});
